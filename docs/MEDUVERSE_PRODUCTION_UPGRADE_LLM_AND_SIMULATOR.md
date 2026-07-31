# Meduverse — Production Upgrade Spec: LLM Abstraction & Agentic Patient Simulator

> **Purpose:** This is the third and most architecturally significant spec. It assumes `MEDUVERSE_AUDIT_AND_FIXES.md` (security/bug fixes) and `MEDUVERSE_GAP_CLOSURE_SPEC.md` (feature completion) are already implemented. This document covers two things that require real system redesign, not patches:
>
> 1. **LLM Provider Abstraction Layer** — removing the single-point-of-failure dependency on Gemini alone.
> 2. **AI-Agentic Patient Simulator** — replacing the fully static, hardcoded case bank with a dynamic, AI-driven patient role-play system that generates a new patient (disease, history, vitals, symptoms) on every run and responds to free-text questions like a real conversation, not a keyword lookup.
>
> It closes with a **Production Readiness Checklist** consolidating everything (from all three docs) into one final go-live gate.

---

## PART 1 — LLM Provider Abstraction Layer

### Problem
`backend/app/routers/tutor.py` calls `google.generativeai` directly, inline, inside the route handler. This means:
- **Single point of failure:** if Gemini has an outage, hits a quota limit, or the API key is revoked, every AI-dependent feature (quiz generation, and the tutor/patient-simulator once built out) breaks simultaneously with no fallback except the small static bank.
- **No cost control:** every call uses the same model regardless of how "high-stakes" the content is — there's no way to route cheaper/free models to low-stakes tasks and reserve stronger models for graded content.
- **No observability:** there's no logging of which provider/model actually served a request, how long it took, or whether it failed and silently fell back — makes debugging and cost analysis impossible.
- **Business logic and provider SDK code are mixed together** — makes it hard to test, hard to swap providers, hard to reason about.

### Solution — a provider-agnostic LLM service layer

**New module structure:**
```
backend/app/services/llm/
  __init__.py
  base.py            # LLMProvider abstract interface + LLMResponse dataclass
  gemini_provider.py
  openrouter_provider.py
  ollama_provider.py      # local LLM support
  router.py          # LLMRouter — orchestrates fallback chains per use-case
  config.py          # provider chain configuration
```

**`base.py` — the interface every provider implements:**
```python
from abc import ABC, abstractmethod
from dataclasses import dataclass

@dataclass
class LLMResponse:
    text: str
    provider: str        # "gemini" | "openrouter" | "ollama"
    model: str            # e.g. "gemini-2.0-flash", "openai/gpt-4o-mini"
    latency_ms: int
    success: bool
    error: str | None = None

class LLMProvider(ABC):
    @abstractmethod
    async def generate(
        self, prompt: str, system_prompt: str = "",
        temperature: float = 0.7, response_format: str = "text",
        max_tokens: int = 2048, timeout_s: int = 15,
    ) -> LLMResponse:
        ...
```

**`openrouter_provider.py`** — OpenRouter exposes an OpenAI-compatible `/chat/completions` endpoint, so this is a thin wrapper (use `httpx` async client, base URL `https://openrouter.ai/api/v1`, `Authorization: Bearer <OPENROUTER_API_KEY>`, `model` field configurable per call e.g. `"model": "openai/gpt-4o-mini"` or a free-tier model). **Check OpenRouter's current model list/pricing at implementation time** — free/low-cost model availability changes; don't hardcode a specific "free" model name into the spec, make it a config value.

**`ollama_provider.py`** — for local LLM support (e.g. Llama 3, Mistral, Phi running via Ollama on `http://localhost:11434`). Useful for: local dev without burning API credits, low-stakes/non-graded content, and as a privacy-preserving option since no student data leaves the server. **Do not use as the primary provider for graded content** (quiz answers, diagnosis grading) — smaller open models are more prone to subtle factual errors in clinical content, which is a real safety concern in a medical-education product. Fine as a fallback tier or for non-critical features (chat rephrasing, hints, flavor text).

**`router.py` — the orchestration layer:**
```python
class LLMRouter:
    def __init__(self, chain: list[LLMProvider], use_case: str):
        self.chain = chain
        self.use_case = use_case

    async def generate(self, **kwargs) -> LLMResponse:
        for provider in self.chain:
            try:
                response = await provider.generate(**kwargs)
                if response.success:
                    log_llm_call(self.use_case, response)  # structured log / Firestore usage doc
                    return response
            except (TimeoutError, Exception) as e:
                log_llm_failure(self.use_case, provider, e)
                continue  # try next provider in chain
        # All providers failed — caller decides fallback (e.g. static bank)
        return LLMResponse(text="", provider="none", model="none", latency_ms=0, success=False, error="all_providers_failed")
```

**`config.py` — per-use-case provider chains, driven by environment variables:**
```python
# Example env-driven config (backend/.env)
# LLM_CHAIN_QUIZ=gemini,openrouter:openai/gpt-4o-mini
# LLM_CHAIN_TUTOR=gemini,openrouter:anthropic/claude-3-haiku
# LLM_CHAIN_PATIENT_SIM=gemini,openrouter:openai/gpt-4o-mini
# LLM_CHAIN_GRADING=gemini,openrouter:openai/gpt-4o-mini    # never falls to local — grading needs accuracy
# LLM_CHAIN_LOW_STAKES=ollama:llama3,gemini                 # e.g. rephrasing, non-critical flavor text
```
Parse these into ordered `LLMRouter` instances at startup, one per use-case, injected into routes via FastAPI dependency injection (`Depends(get_quiz_llm_router)` etc.) rather than instantiated ad hoc in each route.

**Reliability additions:**
- **Timeout per call** (e.g. 15s) so a hung provider doesn't block the whole chain.
- **Circuit breaker:** track recent failure count per provider; if a provider has failed N times in the last M minutes, skip it for a cooldown window instead of retrying it on every single request (avoids adding latency from a known-down provider to every user's request).
- **Usage logging:** every call (success or failure) logged with `use_case`, `provider`, `model`, `latency_ms`, approximate token count if available, to either structured logs or a `llm_usage_logs` Firestore collection — this is what makes cost analysis and reliability monitoring possible later.
- **Response tagging:** every AI-generated response returned to the frontend includes which provider actually served it (`"source": "gemini" | "openrouter" | "offline_fallback"`) — directly reuses the transparency pattern from the earlier gap-closure spec (Gap 7), now generalized across all AI features, not just quizzes.

### Migration steps
1. Build the `services/llm/` module and unit-test each provider adapter independently (mock the HTTP calls).
2. Refactor `generate_quiz` in `tutor.py` to call `Depends(get_quiz_llm_router)` instead of `genai` directly. Keep the existing offline question bank as the final fallback when `response.success is False`.
3. Apply the same pattern to the AI Tutor `/ask` endpoint (from the gap-closure spec) and the new Patient Simulator (Part 2 below) — all three AI features now share one abstraction.
4. Add `OPENROUTER_API_KEY` to environment config/secrets management; document `OLLAMA_BASE_URL` for local dev.

### Acceptance criteria
- Killing/removing the Gemini API key does not fully break quiz generation, tutor chat, or patient simulation — they fall through to the next provider in the configured chain.
- Every AI response in the UI is honestly labeled with its source when it isn't the primary provider.
- Provider failures are logged and visible (not silent).
- No route handler imports a provider SDK (`google.generativeai`, raw `httpx` to OpenRouter, etc.) directly — all go through `LLMRouter`.

---

## PART 2 — AI-Agentic Patient Simulator (full redesign)

### Problem
The current Patient Simulator is **entirely hardcoded and static**:
- `patient_cases` (Firestore/`patientCases.js`) contains a **fixed, finite set** of pre-written cases — same patient, same demographics, same vitals, same symptoms, every single time a student "starts Case #3."
- `send_message()` in `simulator.py` does **keyword/synonym matching against a static `chatResponses` dictionary** on the case document — it is not a conversation. Ask anything not matching a pre-written key and you get a generic "I'm not sure how to answer that, doctor."
- `order_test()` looks up a **fixed `testResults` dictionary** — ordering any test not pre-defined for that case returns "Test not available or invalid," even if it would be a clinically reasonable thing to order.
- Diagnosis is checked via **exact string match** against one hardcoded `correctDiagnosis` (already flagged in the gap-closure spec, but a static, finite case bank means students will simply **memorize the small set of cases and their answers** across repeated attempts — this defeats the entire educational purpose of a diagnostic reasoning simulator).

**What you asked for, restated as requirements:**
- A *new* patient — different disease, different demographics, different symptom presentation, different history, different vitals — **every time a simulation is started**, not from a fixed list.
- The patient should be an **AI agent playing a role**, answering **free-text questions** the way a real patient would (in character, revealing information only when asked, with appropriate affect), not matched against a static dictionary.
- This needs to work as a genuine **question-and-answer clinical interview**, usable by a medical student or doctor-in-training practicing history-taking.

### Solution — Generative, agentic patient simulation

#### Design decision: hybrid "template-guided generation," not fully free-form generation

Two possible approaches, and why the hybrid is the right call:

| Approach | Description | Risk |
|---|---|---|
| **Fully generative** | AI invents the entire case from scratch every time, no constraints | Higher risk of medically implausible combinations, difficulty ensuring curriculum coverage, harder to guarantee a real "correct diagnosis" exists cleanly |
| **Static-only** (current) | Fixed case bank | No variety, memorizable, doesn't scale content authoring |
| **Template-guided generation (recommended)** | A vetted library of **disease templates** (e.g. "Acute Coronary Syndrome," "Community-Acquired Pneumonia," "DKA," "Appendicitis") defines the underlying pathology, required clinical hallmarks, and difficulty tier. The AI then **instantiates a unique patient instance** from that template every run — varying age, sex, comorbidities, exact symptom wording/severity, exact vital sign values, timeline, and irrelevant/distractor findings — while the core diagnosis and clinical reasoning path stay medically sound because a human authored the template. | Best balance: real variety every run + curriculum control + safety |

Build **fully generative mode as a later/optional enhancement** once template-guided mode is proven — don't start with unconstrained generation for a first production release of a medical-content feature.

#### Data model

**New collection: `case_templates`** (author these — a mix of hand-written by SMEs and AI-assisted drafts reviewed by a human):
```
case_templates/{templateId}
  specialty: "Cardiology" | "Pulmonology" | "Endocrinology" | ...
  disease_category: "Acute Coronary Syndrome"
  difficulty: "easy" | "medium" | "hard" | "expert"
  core_pathology_description: string        # ground truth for the AI generator's system prompt
  required_clinical_hallmarks: string[]      # findings that MUST appear for the diagnosis to be gettable
  acceptable_diagnoses: string[]             # canonical name + accepted synonyms
  plausible_differentials: string[]          # for the AI to weave in as red herrings
  variability_params: {
     age_range: [35, 75],
     sex_options: ["Male", "Female"],
     comorbidity_pool: ["Hypertension","Type 2 Diabetes","Smoking history","Obesity", ...],
     severity_levels: ["mild","moderate","severe"]
  }
  teaching_points: string[]                  # shown after case completion regardless of AI variance
```

**Changed collection: `case_attempts`** — now stores the full generated instance server-side only:
```
case_attempts/{attemptId}
  userId: string
  templateId: string
  mode: "template_guided" | "static_fallback"
  generated_case: {                # NEVER sent to the client — server-only "answer key"
    diagnosis: string,
    acceptable_diagnoses: string[],
    demographics: { age, sex },
    chief_complaint: string,
    hpi: string,                    # history of present illness, full narrative for the LLM's own reference
    pmh: string[],                  # past medical history
    medications: string[],
    allergies: string[],
    social_history: string,
    vitals: { bp, hr, rr, temp, spo2 },
    physical_exam_findings: string[],
    test_bank: { [testName]: resultString },   # pre-generated results for every clinically plausible test
    teaching_points: string[]
  }
  public_presentation: {           # what the client IS allowed to see at case start
    demographics, chief_complaint, initial_vitals
  }
  messages: [{ sender: "user"|"patient", text: string }]
  ordered_tests: string[]
  status: "active" | "completed" | "abandoned"
  diagnosis_submitted: string | null
  grading_result: { method: "fast_match" | "ai_graded", verdict: "correct"|"partial"|"incorrect", explanation: string } | null
  scores: {...}
  created_at
```

#### Backend flow

**1. `GET /api/simulator/templates?specialty=&difficulty=`**
Returns the list of available templates (specialty/disease category/difficulty only — never the hallmark/diagnosis fields) so the student can pick a category to practice, or select "Random" for a surprise case.

**2. `POST /api/simulator/cases/start`** — body: `{ templateId?: string, difficulty?: string }` (if `templateId` omitted, pick a random template matching the difficulty).
- Load the template.
- Call the LLM (via `LLM_CHAIN_PATIENT_SIM` router from Part 1) with a structured **case-instantiation prompt**:
  ```
  System: You are a clinical case generator for medical education. Given a disease template,
  generate ONE unique, medically plausible patient instance. Vary demographics, exact symptom
  wording, vital sign values, and included distractor/irrelevant findings, while preserving all
  required_clinical_hallmarks so the diagnosis remains gettable. Output ONLY valid JSON matching
  this schema: {schema}. Do not include any diagnosis-revealing language in fields that will be
  shown to the student.

  Template: {template.core_pathology_description}
  Required hallmarks: {template.required_clinical_hallmarks}
  Variability parameters: {template.variability_params}
  ```
- **Validate** the response against a strict Pydantic schema. If validation fails, retry once (different temperature/seed); if it fails again, fall back to a random case from the legacy static bank (`mode: "static_fallback"`) — **do not surface an error to the student**, degrade gracefully.
- **Plausibility sanity checks** before accepting: vitals within physiologically survivable bounds, age-appropriate conditions, required hallmarks actually present in the generated `hpi`/`physical_exam_findings`. Reject/regenerate if checks fail.
- Persist the full `generated_case` server-side (never returned to client), return only `public_presentation` + the new `attemptId`.

**3. `POST /api/simulator/attempts/{id}/message`** — body: `{ message: string }`
- Replace the keyword-matching entirely. Call the LLM with:
  ```
  System: You are role-playing as the patient in this clinical scenario. Stay strictly in
  character — first person, appropriate tone for your condition/severity, age-appropriate
  language. Only reveal information when the student's question would reasonably surface it —
  do not volunteer the full history unprompted. Never mention you are an AI, never reveal the
  diagnosis, never break character. If asked something outside a patient's plausible knowledge
  (e.g. lab interpretation), respond as a patient would ("I don't know, doctor, you tell me").

  [Full generated_case as ground truth]
  [Conversation history so far]
  New question from the doctor: {message}
  ```
- Append both the user's message and the AI's in-character reply to `messages[]`, persist, return the reply.
- **Rate-limit** this endpoint (reuse the rate limiting introduced for AI Tutor in the gap-closure spec) — this is the highest-frequency LLM call in the whole app.

**4. `POST /api/simulator/attempts/{id}/test`** — body: `{ test_name: string }`
- Look up `test_name` in `generated_case.test_bank` first (no LLM call, instant, free — this is the common case since the case generator pre-populates a reasonably complete test bank).
- If not found (student ordered something unusual/creative), make **one** LLM call to generate a plausible, case-consistent result on the fly (clearly framed to the model as "this test is not clinically indicated for this case — generate a normal/unremarkable result consistent with that"), then cache it into `test_bank` for the rest of that attempt so repeated queries are consistent and free.
- Track `ordered_tests[]` as before, now split (per the gap-closure spec's Gap 6) into relevant/irrelevant based on whether it was in the template's `required_clinical_hallmarks`-supporting test set.

**5. `POST /api/simulator/attempts/{id}/diagnose`** — body: `{ diagnosis: string }`
- **Fast path (no LLM call, instant):** case-insensitive exact/substring match against `acceptable_diagnoses`, or fuzzy match above a similarity threshold (e.g. `rapidfuzz` token ratio > 85) → auto-graded correct.
- **AI-assisted path (ambiguous only):** if the fast path doesn't confidently match, send the submission + the true diagnosis + acceptable synonyms to the LLM (`LLM_CHAIN_GRADING` — never the local/free tier, accuracy matters here) with a structured grading prompt asking for `{verdict: correct|partial|incorrect, explanation: string}`. This handles real clinical synonyms/reasonable-but-differently-worded answers intelligently instead of just failing them.
- Combine with the reworked relevance-based history/investigation scoring from the gap-closure spec's Gap 6.
- Reveal `teaching_points` from the template in the response regardless of correctness — this is the actual learning payoff of the exercise.
- Mark `status: "completed"`; block re-submission on completed attempts (closes the XP-farming issue already flagged).

#### Frontend changes (`PatientSimulator.jsx`)
- Replace the fixed case-list selector with a **template/specialty/difficulty picker** (+ a "Surprise me" random option).
- Show a "Generating your patient..." loading state on `start_case` (this now takes a few seconds — it's a real LLM call, not an instant DB read; set expectations with a nice loading animation, not a blank screen).
- Chat UI stays largely the same shape, but now genuinely supports free-text questions with real, varied, in-character responses.
- On diagnosis submission, render the new structured feedback: verdict, explanation, what history/tests were relevant vs. missed, and the revealed teaching points.
- Add a subtle "AI-generated case" vs. "Practice bank case" indicator (reusing the source-transparency pattern) for the rare fallback scenario.

#### Safety & quality guardrails specific to this feature
- **Never expose `generated_case` (the hidden answer key) to the client** at any point in the response payload — audit every response shape carefully, this is the single most important rule for this feature (a `pop()`-style field-stripping bug here is a direct answer-leak, same class of bug already fixed once in `get_cases()` for the static system — don't reintroduce it in the new generative path).
- **Content moderation pass** on generated patient dialogue before display (basic toxicity/inappropriate-content filter) since this is AI-generated content reaching students at scale.
- **No real-person references:** system prompt explicitly forbids using real names/real institutions in generated content.
- **Human-in-the-loop template authoring:** templates themselves (the medical ground truth) should be written or reviewed by an actual medical educator/SME before going live — the AI's job is to *vary the presentation*, not invent the underlying medicine from nothing. This is what keeps the "AI-generated" content trustworthy for a graded educational tool.
- **Logging:** log every generated case (server-side, for later SME audit/spot-checking) — you need a way to review whether the AI is generating medically sound variations over time, especially early on.

### Acceptance criteria
- Starting a simulation with the same template twice produces two different patients (different demographics/vitals/exact symptom wording), while the underlying diagnosis category remains appropriate to the selected template/difficulty.
- Asking a free-text question not matching any pre-written keyword gets a coherent, in-character, clinically appropriate answer.
- Ordering a test not in the pre-generated bank still returns a sensible result instead of "Test not available."
- The hidden case/answer key is never present in any client-facing API response, at any endpoint, at any point in the flow (verify this with an explicit test, not just code review).
- If all LLM providers fail, the student still gets a working (static fallback) case rather than a broken page.
- Diagnosis grading accepts reasonable clinical synonyms, not just exact string matches.

---

## PART 3 — Production Readiness Checklist (consolidated, final gate before go-live)

This pulls together outstanding items across all three specs into one final checklist. Treat this as the go/no-go gate before calling the project "production."

### Security
- [ ] Mock-auth mode cannot activate outside explicit local dev (`APP_ENV=development`) — Audit doc C1
- [ ] Role is sourced from Firebase custom claims, never a client-editable field — Gap-closure Gap 5
- [ ] `require_role()` enforced server-side on every privileged route — Audit doc H2, Gap-closure Gap 4/5
- [ ] Generic error responses in production; full errors only in server-side structured logs — Audit doc C3
- [ ] No secrets (`serviceAccountKey.json`, API keys) committed to the repo or embedded in client bundles — Audit doc C4
- [ ] Firestore Security Rules present (default-deny) as defense-in-depth even though access is server-mediated
- [ ] Input validation (length limits, `EmailStr`, enums) on all Pydantic schemas — Audit doc M1
- [ ] Hidden simulator case data never leaks to the client at any endpoint — Part 2 above

### Reliability
- [ ] LLM provider abstraction with fallback chains live for quiz generation, tutor, and patient simulator — Part 1 above
- [ ] Rate limiting on all AI-backed endpoints — Gap-closure Gap 2, Part 2 above
- [ ] Firestore transactions used for all read-modify-write score/XP updates — Audit doc H4
- [ ] Simulator diagnosis endpoint blocks re-scoring completed attempts — Audit doc H3, Part 2 above

### Correctness / Feature completeness
- [ ] Drug Interaction Lab backed by real seeded interaction data via the API — Gap-closure Gap 1
- [ ] AI Tutor uses real conversational AI, not static responses — Gap-closure Gap 2
- [ ] Leaderboard shows only real users — Gap-closure Gap 3
- [ ] Admin/Educator dashboards backed by real aggregate queries — Gap-closure Gap 4
- [ ] Patient Simulator generates a new case per run and supports free-text Q&A — Part 2 above
- [ ] Every AI-generated response is labeled with its actual source (provider or fallback) — Part 1 above

### Operational maturity
- [ ] CI pipeline running lint + tests + build on every PR
- [ ] Unit tests for scoring logic (diagnosis grading fast-path, XP calc, quiz percentage) and for each LLM provider adapter (mocked)
- [ ] Structured logging + error tracking (e.g. Sentry) in place of `print()`
- [ ] Containerized backend + frontend build (Dockerfile), no dependency on a developer's local machine to run/deploy
- [ ] `llm_usage_logs` (or equivalent) available for cost/latency review
- [ ] Health check endpoint (`GET /health`) and basic uptime monitoring
- [ ] Repo hygiene: no committed debug logs, README documents setup for both the Python and Node parts of the backend

---

## Suggested build order for this spec

1. **LLM Provider Abstraction Layer (Part 1)** first — the Patient Simulator redesign depends on it (patient dialogue, case generation, and grading are all high-frequency LLM calls that need the reliability/fallback machinery in place before they carry real usage).
2. **Case templates authored** (Part 2, data model) — this is content work, not code, and can happen in parallel with the LLM layer build — get a medical SME or careful research pass to write 10-15 solid templates across specialties/difficulties before writing the generation code against them.
3. **Case generation + start_case flow** (Part 2) — build and test against 2-3 templates first, verify variety and plausibility, before scaling to the full template library.
4. **Conversational patient agent (`/message`)** — the highest-frequency, highest-visibility part; get this right and rate-limited before opening to real usage.
5. **Test ordering + diagnosis grading** — layer on top once the conversation flow is solid.
6. **Frontend rework** of `PatientSimulator.jsx` to match the new flow.
7. **Production Readiness Checklist (Part 3)** as the final gate — don't consider this "production" until every box is checked.

---

*This spec builds directly on `MEDUVERSE_AUDIT_AND_FIXES.md` and `MEDUVERSE_GAP_CLOSURE_SPEC.md`. Implement in that order: security/bug fixes → feature gap closure → this document. 3D anatomy model generation remains a separate, not-yet-written spec.*
