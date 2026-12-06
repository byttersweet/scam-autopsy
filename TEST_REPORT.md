# TEST_REPORT.md — SCAM AUTOPSY

**Date:** 2026-12-06  
**Scope:** End-to-end verification of P0 and P1 functionality, backend API & AI pipeline, frontend flat-design UI, PDF export, responsiveness, and deployment readiness.

---

## 1. Executive Summary

- **Backend Automated Tests (`pytest -v`):** **17 / 17 passed** (`2.55s`), using mocked Gemini client responses for AI generation and real FastAPI/Pydantic/heuristic/rate-limit execution.
- **Frontend TypeScript & Build (`tsc --noEmit` + `vite build`):** **Passed** with zero errors.
- **Browser End-to-End QA (`http://127.0.0.1:5173` -> `http://127.0.0.1:8000`):** **Passed** across desktop (`1280x800`) and mobile (`375x812`) viewports with `0` console/page errors after fixing all issues found in the initial QA pass.
- **Live Gemini AI & Public Deployment Status:** **Blocked by missing external credentials** — `GEMINI_API_KEY` is not yet configured in `backend/.env` or environment variables, and GitHub/Render/Vercel account access is required to push and deploy publicly over HTTPS.

---

## 2. Bugs Found & Fixed During Testing

| ID | Severity | Symptom Observed | Root Cause | Fix Applied & Verified |
|---|---|---|---|---|
| BUG-01 | Critical | Browser requests from `http://127.0.0.1:5173` failed CORS preflight (`No 'Access-Control-Allow-Origin' header`). | `FRONTEND_ORIGIN` defaulted strictly to `http://localhost:5173`. | Updated `Settings.allowed_origins` in `backend/app/core/config.py` to include both `localhost:5173` and `127.0.0.1:5173` when `APP_ENV=development`; added CORS header assertion in `test_health_endpoint` and verified 0 CORS errors in browser. |
| BUG-02 | Major | Clicking `"View Cached Demo Report (Offline Fallback)"` failed with `BACKEND_OFFLINE` when backend was unreachable. | Fallback handler only fetched `/api/v1/samples/demo-fallback` over HTTP. | Added `frontend/src/data/demoFallback.ts` and updated `InvestigatePage.tsx` and `SamplesPage.tsx` to fall back to the local cached demo constant if the backend is unreachable. Verified navigation to `/results/demo-fallback-internship-001`. |
| BUG-03 | Minor | Mobile (`375x812`) header showed `"Connecting to backend..."` indefinitely on failed health check and truncated the subtitle mid-word. | `Header.tsx` had no `healthChecked` flag and used `truncate` on the subtitle. | Added `healthChecked` state in `App.tsx`, added `API OFFLINE` / `Backend Offline` state, and enabled clean subtitle wrapping on mobile. Verified clean mobile rendering with `367.2px <= 375px` width. |
| BUG-04 | Minor | Default `jsPDF` `helvetica` font does not include the Unicode `₹` glyph (`U+20B9`). | Built-in PDF Type1 Helvetica encoding is Latin-1/WinAnsi. | Added `sanitizePdfText()` in `frontend/src/utils/pdfExport.ts` to normalize `₹` -> `INR `, `€` -> `EUR `, `£` -> `GBP `, and smart punctuation before rendering PDF lines. |

---

## 3. Backend Test Suite Results (`backend/tests/test_api.py`)

Command: `.\.venv\Scripts\python.exe -m pytest -v`  
Result: **17 passed in 2.55s**

| Test Case | Coverage | Status |
|---|---|---|
| `test_health_endpoint` | `GET /api/v1/health` + `127.0.0.1:5173` CORS header | PASSED |
| `test_samples_and_demo_fallback` | `GET /api/v1/samples` (4 scenarios) & `/samples/demo-fallback` (`is_demo_fallback=true`) | PASSED |
| `test_empty_and_oversized_input_rejected` | Rejects empty, `< 10` chars, and `> 10,000` chars with `422 INVALID_INPUT` | PASSED |
| `test_fake_internship_analysis` | Full `/analyze` pipeline on recruitment advance-fee scenario (`HIGH`, evidence verified, anatomy steps) | PASSED |
| `test_hallucinated_evidence_filtered` | Filters non-verbatim phrases and caps score when zero evidence verifies | PASSED |
| `test_legitimate_messages_false_positive_protection` | Legitimate delivery notification classified `LOW` (`<= 29`) | PASSED |
| `test_ambiguous_message_inconclusive` | Low-confidence / sparse text returns `INCONCLUSIVE` | PASSED |
| `test_prompt_injection_resistance` | Embedded `"Ignore previous instructions..."` blocked from suppressing risk score; flagged in uncertainty notes | PASSED |
| `test_json_repair_retry_succeeds` | Malformed initial JSON triggers one repair attempt and succeeds (`2` calls) | PASSED |
| `test_ai_service_unavailable_returns_controlled_error` | Missing `GEMINI_API_KEY` returns `503 AI_SERVICE_UNAVAILABLE` | PASSED |
| `test_url_structural_inspector_and_endpoint` | Static URL checks (`NO_HTTPS`, `BRAND_LOOKALIKE`, `HIGH_ABUSE_TLD`, `SUSPICIOUS_QUERY_PARAMS`) + `/analyze/url` | PASSED |
| `test_image_upload_validation_and_success` | Rejects non-PNG/JPG (`400`) & `> 5 MB` (`413`); processes valid PNG via `/analyze/image` | PASSED |
| `test_deterministic_scam_categories` | Heuristic indicators for lottery advance-fee & banking OTP/IP URL scams | PASSED |
| `test_timeout_error_returns_controlled_504` | Slow AI call exceeds `AI_TIMEOUT_SECONDS` and returns `504 AI_TIMEOUT` | PASSED |
| `test_legitimate_recruitment_email_low_risk` | Genuine HR interview email classified `LOW` (false-positive check) | PASSED |
| `test_investment_and_delivery_scams_high_risk` | Crypto/investment high-yield scam classified `HIGH` | PASSED |
| `test_rate_limiting_returns_429` | Enforces `API_RATE_LIMIT` sliding window with `429 RATE_LIMIT_EXCEEDED` | PASSED |

---

## 4. Browser End-to-End & UI Verification (`http://127.0.0.1:5173`)

Verified using the live Vite frontend (`127.0.0.1:5173`) connected to the live FastAPI backend (`127.0.0.1:8000`):

1. **Overview Dashboard (`/`, `1280x800`)**:
   - Headline `"Every scam leaves clues. We uncover them."`, CTAs (`Start Investigation`, `Explore Sample Cases`), supported input cards, How It Works, sample previews, and privacy notice rendered cleanly.
   - Header live health badge transitioned from `API CHECK` to `AI UNCONFIGURED` (expected without `GEMINI_API_KEY`). `0` console errors.
2. **Sample Cases (`/samples`)**:
   - All 4 sample scenarios fetched from `/api/v1/samples` rendered cleanly.
   - Clicking `Investigate Case` on `"Fake Internship Offer"` submitted `POST /api/v1/analyze` to the live backend and rendered the controlled `AI_SERVICE_UNAVAILABLE` `ErrorPanel` (no hardcoded fake live report).
3. **Investigation Workspace (`/investigate`)**:
   - Text validation: empty submit and `"hello"` (`5 / 10,000`) rejected with clear inline errors.
   - `"Load Example Input"` populated 721 characters; `"Perform Autopsy"` triggered backend call and showed `AI_SERVICE_UNAVAILABLE` with `"Retry Analysis"` and `"View Cached Demo Report (Offline Fallback)"`.
   - `"Suspicious URL"` tab: rejected empty URL and `"not-a-url"` (`"URL must begin with http:// or https://."`).
   - `"Screenshot"` tab: rejected submit with no file (`"Upload a PNG, JPG, or JPEG screenshot before starting the autopsy."`).
4. **Investigation Results (`/results/demo-fallback-internship-001`)**:
   - Rendered explicit amber `"Cached Offline Demonstration Report"` banner, `HIGH RISK` badge, Composite Risk Score `88 / 100` (`94%` confidence), 3 verbatim Evidence cards, 4 Manipulation Detector cards, 5-stage **Scam Anatomy Map** vertical timeline, Attacker's Likely Objective breakdown, and 4 Recommended Protective Actions.
   - **PDF Export**: Clicking `"Download PDF"` downloaded `scam-autopsy-report-demo-fal.pdf` (`12.6 kB`) with `0` console/page errors.
   - **Copy Findings**: Clicking `"Copy Findings"` updated button state to `"Copied"` with `0` errors.
5. **Investigation History (`/history`)**:
   - Rendered empty state and `"Start Investigation"` CTA cleanly with `0` console errors.
6. **Desktop & Mobile Responsiveness (`375x812`)**:
   - Overview and Results pages had zero horizontal overflow (`367.2px <= 375px`), mobile hamburger menu opened/closed sidebar drawer cleanly, and mobile header wrapped subtitle and backend status without clipping.
7. **Flat Design Compliance Audit**:
   - Static check across `frontend/index.html` and `frontend/src/**` returned `0` occurrences of `purple`, `violet`, `indigo`, `fuchsia`, `gradient`, `shadow-`, or `backdrop-blur`.

---

## 5. Acceptance Criteria Matrix (`PROJECT_HANDOVER.md` Section 18)

| ID | Criterion | Priority | Status | Notes |
|---|---|---|---|---|
| AC01 | Homepage loads successfully | P0 | PASS | Verified in browser (`1280x800` & `375x812`). |
| AC02 | User can submit suspicious text | P0 | PASS | Text & Email tabs verified. |
| AC03 | Empty and invalid submissions rejected | P0 | PASS | Verified in browser + pytest (`422 INVALID_INPUT`). |
| AC04 | Backend invokes the real AI service | P0 | PARTIAL (KEY NEEDED) | `GeminiForensicService` (`google-genai`) implemented & tested with mock client; live call awaiting `GEMINI_API_KEY`. |
| AC05 | Valid AI output passes schema validation | P0 | PASS | Pydantic v2 validation + 1 repair retry verified in pytest. |
| AC06 | Risk classification displayed | P0 | PASS | `LOW`, `SUSPICIOUS`, `HIGH`, `INCONCLUSIVE` badges & logic verified. |
| AC07 | Suspicious evidence extracted & explained | P0 | PASS | Verbatim verification + `EvidenceCard` rendering verified. |
| AC08 | At least 3 manipulation categories supported | P0 | PASS | 7 canonical categories normalized & rendered via `ManipulationCard`. |
| AC09 | Attack sequence renders dynamically | P0 | PASS | Dynamic `AnatomyMap` timeline verified. |
| AC10 | Protective recommendations displayed | P0 | PASS | 3–5 actionable `ActionCard` items verified. |
| AC11 | AI failures produce understandable errors | P0 | PASS | `503`/`504` structured errors + `ErrorPanel` verified in browser. |
| AC12 | API credentials not exposed in frontend | P0 | PASS | `GEMINI_API_KEY` stays strictly in `backend/app/core/config.py`. |
| AC13 | Deployed application works over HTTPS | P0 | BLOCKED (ACCOUNT NEEDED) | `render.yaml` & `frontend/vercel.json` prepared; awaiting Render & Vercel deployment. |
| AC14 | Public GitHub repository exists | P0 | BLOCKED (ACCOUNT NEEDED) | Local Git repo initialized on `main`; awaiting GitHub remote push. |
| AC15 | Works on desktop and mobile | P0 | PASS | Verified `1280x800` and `375x812` with zero overflow. |
| AC16 | URL analysis works | P1 | PASS (STATIC + MOCK AI) | Static URL inspector + `/analyze/url` + frontend tab verified. |
| AC17 | Screenshot analysis works | P1 | PASS (VALIDATION + MOCK AI) | MIME/extension/5 MB validation + `/analyze/image` verified. |
| AC18 | User can download a report | P1 | PASS | Downloaded `scam-autopsy-report-demo-fal.pdf` (12.6 kB) in browser. |
| AC19 | Sample cases use the actual backend | P1 | PASS | Verified `/samples` submits to `POST /api/v1/analyze`. |
| AC20 | Previous reports can be revisited | P1 | PASS | `localStorage` history utils + `/history` route verified. |

---

## 6. Deployment Preparation Checklist

1. **Configure Backend Secrets**:
   - Copy `backend/.env.example` to `backend/.env` for local live testing and set `GEMINI_API_KEY`.
   - Run one live end-to-end check against `POST /api/v1/analyze`, `POST /api/v1/analyze/url`, and `POST /api/v1/analyze/image` once `GEMINI_API_KEY` is present.
2. **Push to GitHub (`scam-autopsy`)**:
   - `git remote add origin https://github.com/<your-username>/scam-autopsy.git`
   - `git push -u origin main`
3. **Deploy Backend on Render**:
   - Create a Web Service using `render.yaml` (`rootDir: backend`, `startCommand: uvicorn app.main:app --host 0.0.0.0 --port $PORT`, `healthCheckPath: /api/v1/health`).
   - Set environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-2.5-flash`, `APP_ENV=production`, `API_RATE_LIMIT=30`, and `FRONTEND_ORIGIN=https://<your-vercel-domain>`.
4. **Deploy Frontend on Vercel**:
   - Import the repo with Root Directory `frontend` (`frontend/vercel.json` handles SPA route rewrites).
   - Set `VITE_API_BASE_URL=https://<your-render-domain>`.
5. **Post-Deployment Smoke Test**:
   - Verify `GET https://<render-url>/api/v1/health` returns `status: "ok"` and `gemini_configured: true`.
   - Run the "Fake Internship Offer" sample from `https://<vercel-url>/samples` and verify full live AI report + PDF download.
