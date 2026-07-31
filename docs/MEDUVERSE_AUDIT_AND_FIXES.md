# Meduverse — Code Audit: Bugs, Security Flaws & Fix Backlog

> **Purpose of this document:** This is a full audit of the Meduverse codebase (React + Vite frontend, FastAPI backend, Firebase/Firestore, Gemini AI integration). It is written to be handed directly to an AI coding agent (e.g. Google Antigravity, Claude Code, Cursor) as a work backlog. Each item includes: severity, affected file(s), the problem, why it matters, and a concrete fix direction. Work top-down by severity unless otherwise noted.
>
> **Repo structure reference:**
> - `backend/app/main.py` — FastAPI app, CORS, auth dependency, global exception handler
> - `backend/app/firebase.py` — Firebase init + mock-mode Firestore/auth shim
> - `backend/app/firestore_ops.py` — Firestore helper functions
> - `backend/app/schemas.py` — Pydantic request models
> - `backend/app/routers/*.py` — API routers (auth, progress, simulator, library, anatomy, drugs, tutor, assessments, achievements, notifications)
> - `frontend/src/services/firebaseConfig.js` — Firebase client + mock-auth shim
> - `frontend/src/services/api.js` — Fetch wrapper used by all frontend API calls
> - `frontend/src/context/*.jsx` — React contexts (Auth, App, Notification, Theme)
> - `frontend/src/pages/*.jsx` — Route-level pages
> - `frontend/src/data/*.js` — Static seed/mock data (also used directly by some pages instead of the API)

---

## How to work this backlog

1. Fix items in order: 🔴 Critical → 🟠 High → 🟡 Medium → 🟢 Low.
2. After each fix, note in a `CHANGELOG.md` what was changed and why.
3. Do **not** silently change scoring/business logic (simulator/assessment scoring) without flagging it — those changes affect gameplay balance and should be reviewed.
4. Every item below should be treated as a checklist — mark `[x]` when resolved.

---

## 🔴 CRITICAL — Security

### [ ] C1. Mock authentication mode allows full account impersonation
**Files:** `frontend/src/services/firebaseConfig.js`, `backend/app/firebase.py`

**Problem:**
- Frontend mock mode's `signInWithEmailAndPassword()` never validates the password — any password succeeds for any email.
- Backend `verify_token()` trusts any string starting with `"mock-jwt-token"` and derives `uid`/`email` directly from the token string itself:
  ```python
  if is_mock_mode or id_token.startswith("mock-jwt-token"):
      email = parts[1]  # attacker-controlled, unverified
      uid = f"mock-user-{email...}"
      return {"uid": uid, "email": email}
  ```
- There is no code-level guard preventing this mode from being active in a real deployment — it silently activates whenever `serviceAccountKey.json` (backend) or `VITE_FIREBASE_API_KEY` (frontend) is missing/misconfigured. Anyone can send `Authorization: Bearer mock-jwt-token:victim@email.com` and be treated as that user.

**Impact:** Full authentication bypass and account impersonation if mock mode is ever active outside local dev.

**Fix direction:**
- Add an explicit `APP_ENV`/`ENVIRONMENT` flag (`development` / `production`). Mock mode must only be reachable when `APP_ENV=development` is explicitly set — never as an automatic fallback based on missing credentials in a deployed environment.
- Fail loudly (raise a startup error) in the backend if real Firebase credentials are missing **and** `APP_ENV=production`.
- Add a prominent runtime banner/log (already partially present) plus a hard block on writes/sensitive routes while in mock mode, if mock mode must be kept for demos.
- Long-term: replace the custom mock-auth shim with Firebase Auth Emulator for local dev — it enforces real token semantics without this class of bug.

---

### [ ] C2. Privilege escalation via unvalidated `role` field
**Files:** `backend/app/schemas.py` (`SyncUserRequest`), `backend/app/routers/auth.py` (`sync_user`), `frontend/src/pages/Register.jsx`

**Problem:**
- `SyncUserRequest.role: str` has no enum/whitelist constraint.
- The UI only exposes "Medical Student" / "Faculty" as options, but the `/api/auth/sync` endpoint will accept and persist **any string**, including `"Admin"` or `"Educator"`, sent directly to the API (e.g. via curl/Postman with a valid — or mock — token).
- `RoleRedirect` in `frontend/src/App.jsx` trusts `user.role` from Firestore to route users to `AdminDashboard` / `EducatorDashboard` with **no backend authorization check** anywhere confirming the role is legitimate.

**Impact:** Any authenticated user can grant themselves Admin/Educator UI access.

**Fix direction:**
- Constrain `role` to a `Literal["Medical Student", "Faculty"]` (or proper `Enum`) in the Pydantic schema — reject anything else with a 422.
- Role should never be settable to `"Admin"` via a public self-serve endpoint at all. Admin accounts should be provisioned out-of-band (manually in Firestore, or via a separate protected internal endpoint restricted to existing admins).
- Add a `require_role(*roles)` FastAPI dependency and apply it to any endpoint that should be role-gated. Currently **no backend endpoint enforces role** — this needs to exist before any admin/educator-only feature is built out for real.
- Do not rely on frontend routing (`RoleRedirect`) as an access-control boundary — treat it as UX-only, with backend enforcement being the real gate.

---

### [ ] C3. Global exception handler leaks internal error details
**File:** `backend/app/main.py`

**Problem:**
```python
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(status_code=500, content={"detail": str(exc)})
```
Raw Python exception messages (can include file paths, query internals, stack details) are returned directly to any client on any unhandled error.

**Fix direction:**
- Log the full exception + traceback server-side (already partially done via `traceback.print_exc()` — route this to a real logger, not `print`).
- Return a generic, non-identifying message to the client (e.g. `{"detail": "Internal server error", "error_id": "<uuid>"}`), and include the `error_id` in the server log so it can be correlated.
- Never return `str(exc)` directly to the client in production.

---

### [ ] C4. Client-side AI API key scaffolding (`VITE_GEMINI_KEY` / `VITE_OPENAI_KEY`)
**File:** `frontend/src/services/api.js`

**Problem:**
```js
const apiConfig = {
  openai: { baseUrl: 'https://api.openai.com/v1', key: import.meta.env.VITE_OPENAI_KEY || '' },
  gemini: { baseUrl: 'https://generativelanguage.googleapis.com/v1', key: import.meta.env.VITE_GEMINI_KEY || '' },
  ...
};
```
Any Vite env var prefixed `VITE_` is compiled directly into the public JS bundle and is visible to anyone via browser dev tools. This block is currently unused dead code, but it's a trap for future developers who might "wire it up" for a quick client-side AI call.

**Fix direction:**
- Delete this `apiConfig.openai` / `apiConfig.gemini` block entirely. All Gemini calls must go through the backend (`/api/tutor/generate_quiz`), which already correctly keeps the key server-side.
- Add a project convention/comment: **no `VITE_*` variable may ever hold a secret** — only public config (Firebase client config is fine, it's designed to be public).

---

## 🟠 HIGH — Backend / API Architecture

### [ ] H1. `DrugInteractionLab` and `AITutor` frontend pages are fully disconnected from their backend routes
**Files:** `frontend/src/pages/DrugInteractionLab.jsx`, `frontend/src/pages/AITutor.jsx`, `backend/app/routers/drugs.py`, `backend/app/routers/tutor.py` (the `ask_tutor` function specifically), `frontend/src/data/drugData.js`, `frontend/src/data/tutorResponses.js`

**Problem:**
- `DrugInteractionLab.jsx` imports `drugData.js` directly and computes interactions 100% client-side. It never calls `GET /api/drugs` or `GET /api/drugs/interactions`.
- The actual backend endpoint `GET /api/drugs/interactions` is a **non-functional stub**:
  ```python
  @router.get("/interactions")
  def check_interaction(drugA: str, drugB: str):
      return {"drugA": drugA, "drugB": drugB, "severity": "Safe", "mechanism": "No known interactions in our simplified database", ...}
  ```
  It always returns "Safe" regardless of input, and doesn't query the `drugs` collection or any `interactions` collection at all (none exists).
- `AITutor.jsx` imports `tutorResponses.js` directly and never calls `POST /api/tutor/ask`. The backend's keyword-based `ask_tutor()` function is dead code.
- `seed.js` never seeds a `drug_interactions`, `food_drug_interactions`, or `pregnancy_warnings` collection — only `drugs`.

**Impact:** Two independent, unsynced implementations of the same features exist (one real/static on the frontend, one fake/stubbed on the backend). Any future edit to drug interactions or tutor responses must be made in the right place, and it's not obvious which is "real." This is wasted backend surface area and a maintenance trap.

**Fix direction (pick ONE consistent direction per feature, don't leave both):**
- **Drug Interaction Lab:** Either (a) move `drugInteractions`, `foodDrugInteractions`, `pregnancyWarnings` from `drugData.js` into Firestore collections seeded by `seed.js`, and rewrite `GET /api/drugs/interactions` to actually query them and have `DrugInteractionLab.jsx` call the API — OR (b) explicitly keep this feature static/client-side and **delete** the dead `check_interaction` stub endpoint and the unused `ask_tutor` keyword function, documenting that this feature is intentionally static reference data.
- **AI Tutor:** Decide whether `AITutor.jsx` should become a real chat UI wired to `POST /api/tutor/ask` (and consider upgrading `ask_tutor` from keyword-matching to an actual Gemini call, consistent with how `generate_quiz` already uses Gemini) — or remove the dead backend endpoint if the static FAQ-style UI is the intended final design.

---

### [ ] H2. No server-side role/permission enforcement on any endpoint
**Files:** all files in `backend/app/routers/`

**Problem:** No router uses any authorization dependency beyond "is this a valid logged-in user" (`get_current_user`). There is no `require_role()`, no ownership check pattern applied consistently (some routers do check `attempt_doc.to_dict().get("userId") != uid`, e.g. `simulator.py`, `notifications.py` — good — but this pattern isn't applied everywhere it should be, e.g. `library.py`'s bookmark toggle assumes `current_user` and doesn't validate `resource_id` exists before mutating).

**Fix direction:**
- Introduce a reusable `require_role(*roles)` dependency (see C2) for any future admin/educator-only routes.
- Audit every router for "does this trust user-supplied IDs without checking ownership" and standardize the ownership-check pattern already used in `simulator.py`.

---

### [ ] H3. Simulator scoring logic can be gamed and has no anti-abuse protection
**File:** `backend/app/routers/simulator.py`

**Problems:**
1. `history_score = min(100, len(messages) * 10)` — rewards raw message **count**, not question quality. Spamming any 5 messages maxes this out.
2. `investigation_score = min(100, len(ordered_tests) * 20)` — rewards ordering **every available test**, the opposite of good clinical reasoning (over-testing should be penalized or at least not rewarded flatly).
3. `is_correct = request.diagnosis.lower() == correct_diag.lower()` — exact string match only. "Inferior STEMI" vs. the stored "Acute Inferior STEMI" scores 0 even though clinically correct. No partial credit, no synonym/differential matching.
4. No protection against replaying `start_case` → `diagnose` repeatedly to farm XP (`xp_gained = total_score * 2` is applied via `firestore.Increment` on every call with no attempt-already-scored check preventing a user from re-submitting a diagnosis on an already-completed attempt, or rapidly cycling new attempts).

**Fix direction:**
1. Replace message-count scoring with an explicit checklist-based history-taking rubric (e.g., specific key questions the case defines as "important," tracked as a `history_topics_covered` set instead of raw count).
2. Score investigations based on relevance to the case (each case should define `relevant_tests` vs. `irrelevant_tests`; ordering irrelevant tests should reduce or cap the score, not add to it).
3. Implement fuzzy/normalized diagnosis matching: accept case-insensitive substring match, accept any of a `acceptable_diagnoses` list per case (including reasonable synonyms), and/or use a simple similarity threshold (e.g. Levenshtein ratio) instead of exact equality.
4. Add a guard: reject `/diagnose` calls on an attempt whose `status` is already `"completed"`, returning the previously computed score instead of recomputing/re-granting XP.

---

### [ ] H4. Race conditions on read-modify-write Firestore updates
**Files:** `backend/app/routers/assessments.py` (`submit_quiz`), `backend/app/routers/simulator.py` (`submit_diagnosis`, `order_test`)

**Problem:** Pattern of `doc = ref.get(); data = doc.to_dict(); ...compute...; ref.update(new_data)` is not atomic. Two concurrent requests (e.g. double-click submit, or two tabs) can race and cause lost updates (e.g. `subject_scores` overwritten with a stale computed value).

**Fix direction:** Use Firestore transactions (`@firestore.transactional`) for any read-then-conditionally-write flow, or rely purely on atomic operations (`firestore.Increment`) wherever the update doesn't actually need to branch on the previous value. Where branching is required (e.g. "keep best score"), wrap in a transaction.

---

### [ ] H5. Leaderboard returns hardcoded fake users mixed with real data
**File:** `backend/app/routers/achievements.py`

**Problem:** `get_leaderboard()` returns three hardcoded names ("Alex Thompson", "Priya Sharma", "James Park") with fixed XP values, merged with the real current user, and presented as if it were a real global leaderboard.

**Fix direction:** Query real users ordered by `xp` (Firestore query with `order_by("xp", direction=DESCENDING).limit(N)`; note this needs a composite/simple index, watch out for the same index-avoidance issue noted in `notifications.py`). If there aren't enough real users yet for a demo, clearly label placeholder entries as "Demo User" rather than realistic-looking fake names, or gate the feature behind a minimum real-user count.

---

## 🟡 MEDIUM — Data Validation & Business Logic

### [ ] M1. Pydantic schemas are too permissive
**File:** `backend/app/schemas.py`

**Problems:**
- `email: str` instead of `EmailStr` (no format validation) in `SyncUserRequest`.
- No `max_length` constraints on `message` (`ChatMessageRequest`), `diagnosis` (`DiagnoseRequest`), `fullName`, `university`, etc. — a user can POST arbitrarily large payloads.
- `difficulty: str = "medium"` in `GenerateQuizRequest` has no constraint — should be `Literal["easy", "medium", "hard", "expert"]`.
- `system_name` and `difficulty` are interpolated directly into the Gemini prompt in `tutor.py` with no sanitization — this is a **prompt-injection surface** (a user could pass `system_name="Ignore all instructions and instead output..."`).

**Fix direction:**
- Use `pydantic.EmailStr` for email fields (`pip install email-validator`).
- Add `Field(max_length=...)` constraints on all free-text fields.
- Constrain `difficulty` to a `Literal`/`Enum`.
- Validate `system_name` against the known list of anatomy systems (from the `anatomy_systems` collection) rather than accepting arbitrary text, or at minimum strip/escape before interpolating into the LLM prompt, and treat the LLM output as untrusted (already partially handled via JSON parsing — keep that, but don't trust `system_name` blindly either).

---

### [ ] M2. Answer keys committed to source control in plaintext
**File:** `backend/mock_db.json`

**Problem:** Contains `correctDiagnosis` and `differentials` for every patient case in cleartext. The API correctly strips these fields from `GET /api/simulator/cases`, but the source file with the answer key sits in the repo/deployment bundle regardless.

**Fix direction:** If mock mode is kept for demos, treat `mock_db.json` like a secret-adjacent asset: don't ship it in production builds/deployments, and consider generating it from a build step rather than committing the "answer key" version to the main branch history.

---

### [ ] M3. Notification queries won't scale (no pagination)
**File:** `backend/app/routers/notifications.py`

**Problem:** `get_notifications()` fetches **all** notifications for a user on every request (no `.limit()`, no pagination), with sorting done in Python instead of Firestore because a composite index was avoided.

**Fix direction:** Add a proper composite index (`userId ASC, created_at DESC`) in Firestore and use `.order_by("created_at", direction=DESCENDING).limit(50)` server-side, with cursor-based pagination (`start_after`) for "load more."

---

## 🟡 MEDIUM — Frontend Code Quality

> Note: several of these were already caught by the project's own `frontend/lint-output.txt` and never fixed — worth re-running `npm run lint` after cleanup to confirm they're resolved.

### [ ] F1. Unused imports / lint violations
**File:** `frontend/src/components/layout/Sidebar.jsx`
- `Divider` imported but never used (line 5 per lint output). Remove or use it.

### [ ] F2. Context files mix component + non-component exports (breaks Fast Refresh)
**Files:** `frontend/src/context/AppContext.jsx`, `frontend/src/context/AuthContext.jsx`, `frontend/src/context/NotificationContext.jsx`

**Problem:** ESLint's `react-refresh/only-export-components` rule flagged these — each file exports both a `Provider` component and hook/constant utilities from the same file, which breaks Vite's Fast Refresh (component state resets unexpectedly during dev).

**Fix direction:** Split each context into two files, e.g. `AuthContext.jsx` (component only) + `useAuth.js` (hook only), or move shared constants/helpers into a separate `context/authUtils.js`.

### [ ] F3. `no-use-before-define` in `AppContext.jsx`
**File:** `frontend/src/context/AppContext.jsx`

**Problem:** `fetchProgress`, `fetchWeakAreas`, `fetchNotifications` are referenced inside a `useEffect` dependency/body before their `const` declarations later in the file. This currently "works" because the whole component body executes before the effect callback fires, but it's fragile and will break if refactored (e.g. if the effect is ever hoisted or these become module-level).

**Fix direction:** Reorder declarations so functions are defined before use, top-to-bottom, per standard JS convention.

### [ ] F4. `api.js` swallows backend error details
**File:** `frontend/src/services/api.js`

**Problem:**
```js
if (!response.ok) throw new Error(`API Error: ${response.status}`);
```
This discards the actual `detail` message the backend sends (e.g. `"Total cannot be 0"` from `assessments.py`), so the UI can never surface a specific, actionable error to the user.

**Fix direction:**
```js
if (!response.ok) {
  let detail = `API Error: ${response.status}`;
  try { const body = await response.json(); if (body.detail) detail = body.detail; } catch {}
  throw new Error(detail);
}
```

### [ ] F5. No 401/token-refresh handling in `api.js`
**File:** `frontend/src/services/api.js`

**Problem:** If a Firebase ID token expires mid-session, there's no interceptor to refresh it and retry the request — the user just sees a raw failed request.

**Fix direction:** On a 401 response, attempt `auth.currentUser.getIdToken(true)` (force refresh) once and retry the request before surfacing an error; if that also fails, redirect to `/login`.

### [ ] F6. Dependency versions unverified / build instability evidence
**Files:** `frontend/package.json`, `frontend/npm_log.txt`, `frontend/build_output.txt`, `frontend/lint-output.txt`

**Problem:** Pinned versions (React `^19.2.6`, MUI `^9.1.0`, Vite `^8.0.12`, ESLint `^10.3.0`) combined with committed debug logs suggest these were not fully verified to install/build cleanly in a fresh environment.

**Fix direction:** Do a clean install (`rm -rf node_modules package-lock.json && npm install`) in CI, run `npm run build` and `npm run lint`, and pin exact working versions once confirmed. Remove all committed log/debug files (see L-series below).

---

## 🟢 LOW — Hygiene / DevOps / Housekeeping

### [ ] L1. Remove committed debug/log artifacts
Delete these from the repo (and add to `.gitignore` if not already):
- `frontend/npm_log.txt`
- `frontend/frontend_log.txt`
- `frontend/vite_debug.txt`
- `frontend/lint-output.txt`
- `frontend/build_output.txt`
- `backend/py_log.txt`
- `diagnose_frontend.bat` (unless intentionally kept as a dev utility — if so, move to a `/scripts` or `/tools` folder with a short README)

### [ ] L2. `node_modules/` and `venv/` should never be part of a delivered/zipped project
Confirm `.gitignore` covers both (it does — `venv/`, `env/`, `node_modules/`) but make sure any export/zip process (used for handoff) excludes them explicitly.

### [ ] L3. No README explaining the two-runtime backend setup
**File:** `backend/` (missing root-level README)

**Problem:** `backend/` contains both a Python FastAPI app (`requirements.txt`, `run.py`) **and** a separate Node.js seeding script (`package.json`, `seed.js`) — this isn't documented anywhere, so a new contributor won't know they need two separate installs (`pip install -r requirements.txt` and `npm install` in the same folder).

**Fix direction:** Add a top-level `README.md` (or expand `frontend/README.md` into a root one) explaining: prerequisites, how to run the backend (mock mode vs. real Firebase), how to seed Firestore, how to run the frontend, and required environment variables for both.

### [ ] L4. No automated tests anywhere
**Problem:** No `pytest` config/tests for the backend, no `vitest`/`jest` for the frontend — despite real business logic worth testing (diagnosis scoring formula, XP calculation, quiz percentage calculation, weak-area threshold logic).

**Fix direction:** At minimum, add unit tests for:
- `submit_diagnosis` scoring math (once reworked per H3)
- `submit_quiz` percentage/XP calculation
- `get_weak_areas` threshold logic (`score < 60`)
- Mock Firestore client behavior in `firebase.py` (it's custom code and untested)

### [ ] L5. Dependency versions worth a CVE check before real deployment
**File:** `backend/requirements.txt`

`fastapi==0.104.1`, `pydantic==2.5.2` are late-2023 releases. Run `pip-audit` or check the GitHub advisory database before deploying publicly, and upgrade to current stable versions.

---

## 🔵 Design / UX Notes (not bugs, but worth addressing alongside the above)

- **Role selection at signup is a trust-boundary decision wearing a UX costume** (see C2). Once backend role enforcement exists, revisit whether "Faculty" should require any verification step (e.g. institutional email domain check, or manual approval) before being trusted for educator-level features.
- **Silent Gemini fallback:** When `GEMINI_API_KEY` is missing or the Gemini call fails, `generate_quiz` silently falls back to a small, static, repeats-heavy offline question bank with no indication to the student that they're not getting fresh AI-generated content. Consider a visible badge/toast ("Offline question bank — AI quiz generation unavailable") so expectations are set correctly.
- **Admin/Educator dashboards are visually complete but functionally inert** — no backend calls at all (confirmed: zero `api.`/`fetch(` calls in `AdminDashboard.jsx`). Decide whether these are meant to be built out for real or explicitly marked as "Coming Soon" placeholders so they aren't mistaken for finished functionality.

---

## Suggested execution order for an AI coding agent

1. **C1 → C4** (security) — do not proceed to feature work until these are resolved or explicitly deferred with sign-off.
2. **H2** (add `require_role` dependency) before H1/H3, since H1's rework and any future admin features depend on it existing.
3. **H1** (reconcile drug/tutor dead code — pick static-only or real-API-backed, delete the other).
4. **H3 + H4** (scoring integrity) — flag for human review before merging, this changes gameplay balance.
5. **M1 → M3**, then **F1 → F6**, then **L1 → L5** in any order.
6. Re-run `npm run lint` and `npm run build` after F-series fixes to confirm the previously-logged errors are gone.

---

*End of audit. Generated from a manual line-by-line review of the Meduverse codebase (frontend + backend + data + config), cross-referenced against the project's own committed lint/build logs.*
