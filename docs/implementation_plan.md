# MeduVerse Gap Closure Implementation Plan

This document outlines the end-to-end plan to close the remaining "hidden gaps" and upgrade MeduVerse to an industry-level platform as outlined in the `MEDUVERSE_GAP_CLOSURE_SPEC.md`.

## Open Questions
- **Admin/Educator Roles:** Should I create a mock setup for Firebase Custom Claims in `MockFirestoreClient` so that it seamlessly supports mock development, or should the custom claims be strictly for the production Firebase environment? (I plan to implement a mock claims shim in `verify_token`).
- **Sim Scoring Data:** Are you okay with me mutating the static `patientCases.js` file to include the required new diagnostic fields (e.g., `key_history_topics`, `relevant_tests`) for the 5 existing cases so the new scoring logic has data to work with?

## Proposed Changes

### Gap 5: Role-Based Access Control (Custom Claims)
Moving the source of truth from an editable document field to cryptographically verified JWT Custom Claims.
- **Backend (`app/auth.py`, `app/main.py`)**: 
  - Update user registration to ignore user-provided roles and always default to "Student". The submitted role will be saved as `requested_role`.
  - Provide a mock-claims injection in `firebase.py` when running in offline mock mode so local development still functions.
  - Make `get_current_user` parse the role from the token claim rather than Firestore.
- **Frontend (`AuthContext.jsx`)**: 
  - Parse the JWT to read the user's role and populate the `user.role` field securely.

### Gap 4: Admin & Educator Dashboards
- **Backend (`app/routers/admin.py`, `app/routers/educator.py`)**: 
  - Create `admin.py` with `GET /api/admin/stats/overview`, `GET /api/admin/users`, and `PUT /api/admin/users/{uid}/role`.
  - Create `educator.py` with cohort and assignment management endpoints.
- **Frontend (`AdminDashboard.jsx`, `EducatorDashboard.jsx`)**: 
  - Strip out decorative/mock data.
  - Implement `useEffect` fetches with loading/empty states.

### Gap 1: Drug Interaction Lab
- **Backend (`seed.js`, `app/routers/drugs.py`)**: 
  - Restructure `seed.js` to create composite document keys (e.g. `amlodipine__atorvastatin`) in Firestore.
  - Rewrite `GET /interactions` to perform an exact key lookup in Firestore instead of hardcoded responses. Add endpoints for food and pregnancy interactions.
- **Frontend (`DrugInteractionLab.jsx`)**: 
  - Replace static imports with `Promise.all` API calls to the three endpoints, implementing proper loading and "No Interaction Found" states.

### Gap 6: Patient Simulator Scoring
- **Data (`frontend/src/data/patientCases.js`)**: 
  - Augment all 5 cases with `key_history_topics`, `relevant_tests`, `irrelevant_tests`, and `acceptable_diagnoses`.
- **Backend (`app/routers/simulator.py`)**: 
  - Tally history scores based on topic coverage via keyword matching against the patient's synonyms.
  - Tally investigation scores by rewarding `relevant_tests` and penalizing `irrelevant_tests`.
  - Implement fuzzy string matching (`rapidfuzz` or similar heuristic) for the diagnosis.
  - Send detailed feedback breakdowns (e.g., missed topics, unnecessary tests) back to the client.
- **Frontend (`PatientSimulator.jsx`)**: 
  - Update the Report UI to display the new detailed breakdown instead of just numerical scores.

### Gap 2: AI Tutor
- **Backend (`app/routers/tutor.py`)**: 
  - Connect the `POST /ask` endpoint directly to the Gemini API. 
  - Store chat history in a `chat_sessions` Firestore subcollection to persist context.
- **Frontend (`AITutor.jsx`)**: 
  - Fetch existing history on mount. 
  - Replace static `tutorResponses` with API calls and implement a typing indicator.

### Gap 7: Quiz Generation Transparency
- **Backend (`app/routers/tutor.py`)**: 
  - Ensure `generate_quiz` returns a `"source": "ai" | "offline_bank"` flag. 
  - Implement a 1-retry fallback mechanism to reduce transient Gemini failures.
- **Frontend (`AnatomyExplorer.jsx` / `AssessmentCenter.jsx`)**: 
  - Show a UI toast/badge when the fallback bank is used.

### Gap 3: Leaderboard (Completing previous work)
- **Backend (`app/routers/achievements.py`)**: 
  - Add logic to return a `"seeded": false` flag if the leaderboard contains fewer than 5 users, so the frontend can handle the empty state gracefully.

## Verification Plan
1. **Automated Testing**: Extend `backend/tests/test_main.py` to assert that users are created as "Student" by default.
2. **Manual Verification**: 
   - Check the Admin Dashboard to verify real user counts and role elevations.
   - Attempt a patient case and intentionally select irrelevant tests to verify the score penalty logic.
   - Query the Drug Interaction Lab with "Warfarin" and "Aspirin" and verify the "Severe" flag is returned from the API.
