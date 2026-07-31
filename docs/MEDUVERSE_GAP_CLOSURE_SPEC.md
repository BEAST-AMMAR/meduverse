# Meduverse — Gap Closure & Industry-Level Upgrade Spec

> **Purpose:** This document defines the *real, working* implementation for every feature that currently only *looks* finished (the "hidden gaps"). Unlike the earlier audit doc (bug fixes), this is a **build spec** — it describes target architecture, data models, API contracts, and acceptance criteria so an AI coding agent (Google Antigravity, etc.) can implement each feature end-to-end, not just patch it.
>
> **Assumption:** The security/architecture fixes in `MEDUVERSE_AUDIT_AND_FIXES.md` (especially C1, C2, H2 — mock-auth lockdown, role validation, `require_role` dependency) are done first. Several items below (Admin dashboard, role enforcement) depend on that foundation existing.
>
> **Not covered here:** 3D anatomy model sourcing/generation — that's being scoped separately as its own asset pipeline discussion.

---

## Gap 1 — Drug Interaction Lab: from static file to real backend engine

**Current state:** Frontend reads `drugData.js` directly. Backend's `GET /api/drugs/interactions` always returns `"Safe"` regardless of input. Two disconnected, unsynced implementations.

**Target architecture:**

### Data model (Firestore)
Add three new collections, seeded from restructured data files:
```
drug_interactions/{interactionId}
  drugA: string          # normalized lowercase, e.g. "warfarin"
  drugB: string
  severity: "Minor" | "Moderate" | "Major" | "Contraindicated"
  mechanism: string
  effects: string
  precautions: string
  contraindications: string

food_drug_interactions/{id}
  drug: string
  food: string
  effect: string
  recommendation: string

pregnancy_warnings/{id}
  drug: string
  category: "A" | "B" | "C" | "D" | "X"
  warning: string
```
Store both `drugA`/`drugB` normalized (lowercase, trimmed) and generate a composite lookup key `${min(drugA,drugB)}__${max(drugA,drugB)}` as the document ID so a single `db.collection("drug_interactions").document(key).get()` is a direct lookup with no table scan.

### Backend
- Rewrite `GET /api/drugs/interactions`:
  ```python
  @router.get("/interactions")
  def check_interaction(drugA: str, drugB: str):
      key = "__".join(sorted([drugA.strip().lower(), drugB.strip().lower()]))
      doc = db.collection("drug_interactions").document(key).get()
      if not doc.exists:
          return {"drugA": drugA, "drugB": drugB, "severity": "None", "mechanism": "No documented interaction found.", ...}
      return doc.to_dict()
  ```
- Add `GET /api/drugs/food-interactions?drug=` and `GET /api/drugs/pregnancy-warnings?drug=` following the same pattern.
- Update `seed.js` to import a restructured `drugInteractions.js`/`foodDrugInteractions.js`/`pregnancyWarnings.js` and write the composite-key documents described above.

### Frontend
- `DrugInteractionLab.jsx`: remove direct imports of `drugInteractions`/`foodDrugInteractions`/`pregnancyWarnings` from `drugData.js`. Keep `drugDatabase` import only for the autocomplete drug list (or move that to a `GET /api/drugs` call too, cached client-side for the session).
- On drug A + B selection, call the three endpoints (interaction, food, pregnancy) in parallel (`Promise.all`), with a loading skeleton and an explicit "no data" state distinct from "loading."

**Acceptance criteria:**
- Selecting two drugs with a real interaction returns the correct, seeded data from Firestore — not a hardcoded "Safe."
- Selecting two unrelated drugs returns an explicit "no documented interaction" state, not a false "Safe" implying it was checked and cleared when it may simply be unseeded data.
- No frontend file imports interaction data directly; all interaction data flows through the API.

---

## Gap 2 — AI Tutor: from canned responses to real conversational AI

**Current state:** `AITutor.jsx` reads static `tutorResponses.js`. Backend's keyword-matching `ask_tutor()` is real but unused. Only the quiz generator actually calls Gemini.

**Target architecture:**

### Backend
- Replace keyword-matching in `ask_tutor` with a real Gemini call, scoped tightly to medical education:
  ```python
  @router.post("/ask")
  def ask_tutor(request: ChatMessageRequest, current_user: dict = Depends(get_current_user)):
      system_prompt = (
          "You are Meduverse's AI Tutor, an expert medical educator for MBBS/USMLE-level students. "
          "Only answer questions about anatomy, physiology, pathology, pharmacology, and clinical medicine. "
          "If asked about anything outside medical education, politely decline and redirect. "
          "Keep answers concise (under 200 words) and educational, citing the relevant mechanism, not just the fact."
      )
      # call Gemini with system_prompt + request.message + last N turns of history
  ```
- Persist conversation history per user in `chat_sessions/{uid}/messages` (capped to last ~20 turns sent as context, older messages truncated from the prompt but kept in Firestore for history display).
- **Guardrails:**
  - Input length cap (already recommended in M1 of the audit doc — enforce here specifically for chat messages).
  - Rate limit: e.g. 30 messages/user/hour via a simple Firestore counter + timestamp check, or `slowapi` if moving to Redis-backed limiting later.
  - Wrap the Gemini call in the same try/except-with-fallback pattern already used in `generate_quiz` — if Gemini fails, fall back to the existing keyword-based responses rather than erroring out, and mark the response `"source": "fallback"` (see Gap 7 for why this matters).

### Frontend
- `AITutor.jsx`: replace static `tutorResponses` lookup with `POST /api/tutor/ask`, show a typing indicator while awaiting response, render chat history from `GET /api/tutor/history` on mount.
- Keep `quickActions` (suggested prompts) — they're good UX — but clicking one should send the real message to the API, not look up a canned string.

**Acceptance criteria:**
- Asking a free-form medical question (not matching any old keyword list) gets a real, relevant AI-generated answer.
- Off-topic questions get politely declined, not answered.
- Chat history persists across page reloads for a logged-in user.
- If Gemini is unavailable, the user sees a clearly labeled fallback response, not a broken UI.

---

## Gap 3 — Leaderboard: from hardcoded names to real ranked data

**Current state:** Three fake names (`Alex Thompson`, `Priya Sharma`, `James Park`) hardcoded in `achievements.py`, merged with the real current user.

**Target architecture:**

### Backend
- Remove all hardcoded entries.
- Query real users ordered by XP:
  ```python
  @router.get("/leaderboard")
  def get_leaderboard(current_user: dict = Depends(get_current_user)):
      top_users = db.collection("users").order_by("xp", direction=firestore.Query.DESCENDING).limit(50).stream()
      ...
  ```
  This requires a single-field index on `xp` (Firestore auto-creates single-field indexes by default — confirm in Firestore console).
- **Current user's rank when outside top 50:** doing a full count query per request is expensive at scale. Two acceptable approaches:
  1. *Simple (fine up to a few thousand users):* on-demand count query `where("xp", ">", current_user_xp).count().get()` to compute rank.
  2. *Scalable:* maintain a denormalized `leaderboard_rank` field on each user doc, recomputed by a scheduled Cloud Function (e.g. every 15 min) that re-ranks all users — avoids per-request cost entirely. Recommended once user count grows past low thousands.
- Handle the empty/small-dataset case explicitly: if fewer than, say, 5 users exist, return them all with a `"seeded": false` flag so the frontend can show "Be among the first on the leaderboard!" instead of a sparse, awkward-looking ranked list.

### Frontend
- No structural change needed beyond consuming the real response — remove any frontend logic that assumed the 3 mock entries would always be present.

**Acceptance criteria:**
- Leaderboard reflects actual registered users and their real XP, full stop — no fabricated names anywhere in the response.
- Current user's rank is accurate (not "Approximate for now" as the current code comments admit).

---

## Gap 4 — Admin & Educator Dashboards: from static mockups to real functionality

**Current state:** Both pages render charts/stats with zero API calls — entirely decorative.

**Target architecture — define real scope for each role first:**

### Admin capabilities (backend: `backend/app/routers/admin.py`, all routes behind `require_role("Admin")`)
- `GET /api/admin/stats/overview` — aggregate counts: total users, active users (last 7 days), total cases attempted, total quizzes taken, average diagnosis accuracy platform-wide.
- `GET /api/admin/users?query=&role=&page=` — paginated user list/search for support/moderation.
- `PUT /api/admin/users/{uid}/role` — the **only** legitimate way a role can be elevated (see Gap 5) — logs an audit entry of who changed what, when.
- `GET /api/admin/content/cases` / `.../quizzes` — CRUD over patient cases and quiz question banks (currently only editable by hand-editing seed data files — give admins a real content-management surface).

### Educator capabilities (`backend/app/routers/educator.py`, behind `require_role("Faculty")` or a new explicit `"Educator"` role)
- `GET /api/educator/cohort/{cohortId}/progress` — aggregate progress across a group of assigned students (requires introducing a lightweight `cohorts` collection linking students to an educator).
- `POST /api/educator/assignments` — assign a specific case/quiz with a due date to a cohort.
- `GET /api/educator/students/{uid}/detail` — drill into one student's weak areas/history (already-existing `progress` data, just needs an educator-scoped read endpoint with proper authorization — an educator should only see students in their own cohort, not arbitrary UIDs).

### Aggregation strategy
Firestore isn't built for ad-hoc server-side aggregation (`AVG`, `COUNT` across large collections get expensive). Two options, pick based on expected scale:
- **Low/medium scale:** compute aggregates on-demand in the backend route with Firestore's built-in `.count()` aggregation queries (cheap, available in modern Admin SDK) for simple counts, and cap detailed averages to reasonable sample sizes/pagination.
- **Growing scale:** introduce a scheduled Cloud Function that recomputes a `platform_stats` singleton doc periodically, and have `/api/admin/stats/overview` just read that doc (near-instant, no query cost on every dashboard load).

### Frontend
- `AdminDashboard.jsx` / `EducatorDashboard.jsx`: replace all static/mock arrays with real `useEffect` + `api.get(...)` calls, loading states, and empty states (e.g., an educator with no assigned cohort yet should see a clear "Create your first cohort" prompt, not empty charts pretending to be real data).

**Acceptance criteria:**
- Every number/chart on both dashboards is backed by a real query against real data — nothing hardcoded.
- Admin role changes go through an auditable endpoint, not direct Firestore field edits.
- An educator only ever sees data for students in their own cohort (verified via an authorization test, not just UI hiding).

---

## Gap 5 — Role-Based Access Control: from cosmetic to authoritative

**Current state:** `role` is a plain Firestore field set by the user's own registration request and trusted nowhere except frontend routing.

**Target architecture:**

- **Source of truth moves to Firebase Custom Claims**, not a Firestore document field a client can indirectly influence. Custom claims are embedded in the verified ID token itself and can only be set server-side via the Admin SDK (`auth.set_custom_user_claims(uid, {"role": "Student"})`).
- On registration (`/auth/sync`), everyone is assigned the claim `role: "Student"` unconditionally, regardless of what the client requests. The client-submitted `role` field (e.g. "Faculty" self-declaration) is stored separately as `requested_role` in Firestore — informational only, shown to admins for manual review, **never auto-trusted**.
- Elevating a user to `Faculty`, `Educator`, or `Admin` happens **only** via the new `PUT /api/admin/users/{uid}/role` endpoint (Gap 4), itself behind `require_role("Admin")`, which calls `set_custom_user_claims` and forces the target user's token to refresh.
- `get_current_user()` in `main.py` reads `role` from the **decoded token claims** (`decoded_token.get("role", "Student")`), not from a Firestore lookup — this is what makes the role tamper-proof, since custom claims are cryptographically part of the verified JWT.
- `require_role(*roles)` dependency (from the audit doc's H2) checks this token-derived role.
- Frontend `RoleRedirect` continues to work as UX-only routing, but now reflects a value that's actually trustworthy since it originates from the verified token, not a self-editable document.

**Acceptance criteria:**
- No client request body can ever result in a role change taking effect.
- A new registration always starts as `"Student"` regardless of what's submitted.
- Role changes require an existing Admin account and are logged.
- Every role-gated backend endpoint verifies via the token claim, independently of frontend UI state.

---

## Gap 6 — Patient Simulator Scoring: from gameable counters to real clinical rubric

**Current state:** History score = message count × 10. Investigation score = tests ordered × 20 (rewards over-testing). Diagnosis = exact string match only.

**Target architecture:**

### Data model — extend each patient case document
```
patient_cases/{id}
  ...existing fields...
  key_history_topics: [
    { topic: "medications", keywords: ["medicine","meds","prescribed","taking"], weight: 15 },
    { topic: "allergies", keywords: ["allergic","allergy","reaction"], weight: 10 },
    ...
  ]
  relevant_tests: ["ECG", "Troponin I"]          # tests that meaningfully support this diagnosis
  irrelevant_tests: ["Colonoscopy", "MRI Brain"]  # tests present in availableTests but clinically unjustified here
  acceptable_diagnoses: ["Acute Inferior STEMI", "Inferior STEMI", "STEMI - Inferior Wall"]
  critical_missed_penalty: 20   # points deducted if a *relevant* test was never ordered before diagnosing
```

### Backend — rewrite scoring in `submit_diagnosis`
1. **History score:** track which `key_history_topics` were actually covered by matching the *patient's question set* against each topic's keywords (reuse the existing synonym-matching logic already in `send_message`, but tally coverage instead of raw message count). `history_score = sum(weight for topic in covered_topics)`, capped at 100.
2. **Investigation score:** `relevant_ordered = ordered_tests ∩ relevant_tests`; `irrelevant_ordered = ordered_tests ∩ irrelevant_tests`.
   ```
   investigation_score = min(100, len(relevant_ordered) * (100 / len(relevant_tests))) - (len(irrelevant_ordered) * 10)
   investigation_score = max(0, investigation_score)
   ```
   This rewards ordering the *right* tests and penalizes shotgunning irrelevant ones.
3. **Diagnosis matching:** accept if the submitted text matches (case-insensitive, trimmed) any entry in `acceptable_diagnoses`, OR scores above a similarity threshold (e.g. `rapidfuzz.fuzz.token_sort_ratio(submitted, any_acceptable) > 85`) to tolerate minor wording differences without accepting wrong answers.
4. **Completion guard:** reject `POST /diagnose` if `attempt.status == "completed"` — return the already-computed score instead of recomputing/re-granting XP (closes the XP-farming hole).
5. Return per-topic feedback in the response (`"missed_topics": ["allergies"], "unnecessary_tests_ordered": ["Colonoscopy"]`) so students learn *why* they lost points — this is a genuine pedagogical upgrade, not just a bug fix.

### Frontend
- `PatientSimulator.jsx`: render the new feedback breakdown after diagnosis submission (what was covered, what was missed, which tests were unnecessary) instead of just a flat score.

**Acceptance criteria:**
- Spamming chat messages no longer increases the history score.
- Ordering every available test no longer maximizes the investigation score; ordering irrelevant tests measurably lowers it.
- Minor wording differences in a correct diagnosis are accepted; wrong diagnoses are still rejected.
- Re-submitting a diagnosis on a completed attempt does not grant additional XP.

---

## Gap 7 — Quiz Generation: transparency and reliability

**Current state:** Silent fallback to a small static bank when Gemini fails, with no indication to the student.

**Target architecture:**

### Backend
- Add `"source": "ai" | "offline_bank"` to every `generate_quiz` response.
- Retry Gemini once with backoff before falling back (transient errors shouldn't immediately drop to the static bank).
- Optionally cache recent AI-generated question sets per `(system_name, difficulty)` for a short TTL (e.g. 10 minutes) to reduce redundant Gemini cost for concurrent students studying the same topic, while still regenerating periodically so content doesn't feel stale.
- Expand the offline fallback bank meaningfully (more than 2-3 questions per difficulty tier) so it's a legitimate fallback experience, not a degraded one.

### Frontend
- `AnatomyExplorer.jsx` (and any other quiz-consuming page): show a small badge/toast when `source === "offline_bank"` — e.g. "AI generation unavailable — showing practice question bank" — so students aren't misled into thinking every session is uniquely AI-generated when it isn't.

**Acceptance criteria:**
- Students can always tell whether they're seeing AI-generated or fallback content.
- Transient Gemini failures are retried before falling back, reducing how often the fallback triggers unnecessarily.

---

## Industry-Level Hardening (beyond closing the 7 gaps)

These aren't "hidden gaps" per se, but are what separates a working demo from a production-grade platform. Worth tackling as a follow-up phase:

- [ ] **Secrets management:** move off a local `serviceAccountKey.json` file entirely — use Google Secret Manager (or platform-equivalent) for the backend, and proper environment-based config injection for deployment.
- [ ] **Firestore Security Rules:** even though all current access goes through the backend (Admin SDK bypasses rules), add explicit `firestore.rules` with default-deny, so a future accidental direct-client Firestore SDK usage can't read/write data unauthenticated.
- [ ] **Rate limiting:** apply `slowapi` (or equivalent) globally, not just on the AI Tutor — especially on `generate_quiz` (Gemini cost control) and auth endpoints (brute-force protection).
- [ ] **Structured logging & error tracking:** replace `print()`/`traceback.print_exc()` with real structured logging (`structlog`/`logging`) plus an error tracker (Sentry) so production issues are visible and searchable, not lost in stdout.
- [ ] **CI/CD pipeline:** GitHub Actions (or equivalent) running `pytest`, `npm run lint`, `npm run build` on every PR — nothing merges if it doesn't build/pass tests.
- [ ] **Containerization:** `Dockerfile` for the backend and a production build/serve setup for the frontend, so deployment isn't dependent on a developer's local Windows machine (`start_servers.bat` is not a deployment strategy).
- [ ] **API documentation:** FastAPI's auto-generated OpenAPI docs (`/docs`) are free — but tighten response models (`response_model=` on every route) so the docs are accurate and typed, not just "whatever dict happens to be returned."
- [ ] **Test coverage targets:** unit tests for all scoring/business logic (per audit doc L4), integration tests for auth flows and role enforcement, and at least smoke E2E tests (Playwright) for the core user journeys (register → take quiz → attempt case → view progress).
- [ ] **Monitoring:** basic uptime/health checks (`GET /health` already trivial to add), and dashboards for API latency/error rate once deployed.
- [ ] **Load testing:** before any real launch, run basic load tests against the Gemini-backed endpoints specifically — LLM calls are the slowest, most expensive, most failure-prone part of this stack and need explicit capacity planning.

---

## Suggested build order

1. Finish the security/auth audit fixes first (prerequisite for Gap 4 and Gap 5).
2. **Gap 5** (role system → custom claims) — everything else about admin/educator features depends on this being real.
3. **Gap 4** (Admin/Educator dashboards) — now that roles are trustworthy, build the real endpoints.
4. **Gap 1** (Drug Interaction Lab) and **Gap 3** (Leaderboard) — self-contained, can be done in parallel, good "quick real wins."
5. **Gap 6** (Simulator scoring rework) — flag for human/subject-matter review before merging, since it changes case data structure and gameplay balance; needs case data (`key_history_topics`, `relevant_tests`, `acceptable_diagnoses`) authored for every existing patient case.
6. **Gap 2** (AI Tutor) and **Gap 7** (quiz transparency) — both touch the Gemini integration, natural to batch together.
7. Industry-hardening checklist as an ongoing/final phase, ideally with CI/CD (item 4 of that list) set up *early* so all the above work is continuously verified as it lands.

---

*This spec assumes the security fixes in `MEDUVERSE_AUDIT_AND_FIXES.md` are applied first or in parallel. 3D anatomy model generation is intentionally out of scope here and will be addressed as a separate spec.*
