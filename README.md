# SCAM AUTOPSY

**Every scam leaves clues. We uncover them.**

SCAM AUTOPSY is an AI-powered digital forensics and scam intelligence platform. Instead of returning a generic "this looks risky" warning, it acts as a digital crime scene investigator: extracting verbatim suspicious evidence, identifying psychological manipulation tactics, reconstructing the likely attack sequence via the **Scam Anatomy Map**, inferring attacker objectives, and providing actionable protective guidance.

---

## 1. Problem Statement

Ordinary internet users—especially students, online shoppers, elderly users, and small businesses—struggle to distinguish sophisticated phishing, fake internship offers, fraudulent courier notices, and advance-fee scams from legitimate communications. Existing tools often emit opaque warnings without explaining the deceptive strategy, leaving users vulnerable to urgency and social engineering.

## 2. Product Differentiator

Most scam detectors ask: *"Is this a scam?"*  
SCAM AUTOPSY answers: *"How is this scam trying to manipulate me, what evidence supports that assessment, and what should I do next?"*

- **Scam Anatomy Map**: Dynamically reconstructs the likely step-by-step progression of the attack from the submitted content and links each stage to evidence cues.
- **Evidence Traceability**: Verifies that extracted suspicious phrases exist verbatim in the submitted text rather than displaying fabricated quotes.
- **Explainable Hybrid Scoring**: Combines transparent deterministic heuristic checks (financial demands, OTP/credential requests, impersonation cues, urgency, static URL anomalies) with contextual Gemini AI analysis.
- **Strict Flat Forensic UI**: High-contrast dark-navy investigation interface (`Space Grotesk`, `Inter`, `JetBrains Mono`) designed for immediate clarity without login barriers.

## 3. Features

### Core (P0)
- **Overview Dashboard**: Clear product positioning, supported inputs, workflow breakdown, and safety notice.
- **Investigation Workspace**: Text and email submission with strict client and server validation (10 to 10,000 characters), duplicate-submit protection, staged loading status, and recoverable error handling.
- **Forensic Results View**:
  - Composite risk score (`0–100`), risk classification (`LOW`, `SUSPICIOUS`, `HIGH`, `INCONCLUSIVE`), model confidence, scam category, and summary.
  - Verbatim suspicious evidence cards with severity ratings.
  - Psychological manipulation detector (`Urgency`, `Fear`, `Authority impersonation`, `Greed or unrealistic rewards`, `Emotional manipulation`, `Trust exploitation`, `Secrecy or isolation`).
  - Dynamic **Scam Anatomy Map** timeline.
  - Attacker's likely objective, induced action, targeted assets, and potential harm.
  - 3 to 5 actionable protective recommendations and transparent uncertainty notes.
- **Prompt-Injection & Failure Safeguards**: Untrusted content delimiter isolation, schema validation with single-retry JSON repair, rate limiting, and backend-only API key storage.

### Differentiating (P1)
- **Static URL Structural Inspection**: Inspects scheme, IP hostnames, excessive subdomains, punycode (`xn--`), brand lookalikes, URL shorteners, and suspicious parameters without ever visiting or fetching the URL.
- **Screenshot Analysis**: PNG/JPG/JPEG upload (up to 5 MB) analysed through Gemini multimodal capabilities with text transcription.
- **Sample Cases**: Four preloaded real-world fraud scenarios submitted through the live backend pipeline.
- **Local Investigation History**: Browser `localStorage` persistence with single-item and bulk deletion (no account required).
- **Export & Sharing**: Copy structured findings to clipboard or download a client-side PDF forensic dossier.

## 4. Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, jsPDF
- **Backend**: Python, FastAPI, Pydantic v2, Uvicorn, Google GenAI SDK (`google-genai`)
- **AI Model**: Configurable Gemini model via `GEMINI_MODEL` (default: `gemini-2.5-flash`)
- **Deployment**: Vercel (frontend) + Render (backend)

## 5. Architecture

```text
React + Vite Frontend
   │
   ▼  HTTPS / JSON (CORS-restricted, Rate-Limited)
FastAPI Backend (/api/v1)
   ├── Request Validation (Pydantic schemas)
   ├── Static URL Structural Inspector (zero network fetches)
   ├── Deterministic Heuristic Analyzer (weighted indicator flags)
   ├── Gemini Forensic AI Service (structured JSON + repair retry + prompt-injection isolation)
   └── Risk Aggregator & Traceability Verifier
          │
          ▼
   Validated ForensicReport JSON
```

## 6. Installation & Running Locally

### Prerequisites
- Python 3.11+
- Node.js 20+
- A Google Gemini API key

### Backend Setup

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` and set `GEMINI_API_KEY` to your Gemini API key.

Start the backend:

```bash
uvicorn app.main:app --reload --port 8000
```

Run backend tests:

```bash
pytest -v
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

## 7. Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key (backend-only) |
| `GEMINI_MODEL` | Yes | `gemini-2.5-flash` | Configurable Gemini model ID |
| `FRONTEND_ORIGIN` | Yes | `http://localhost:5173` | Comma-separated allowed CORS origins |
| `APP_ENV` | No | `development` | `development` or `production` |
| `API_RATE_LIMIT` | No | `30` | Max `/analyze*` requests per minute per IP |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | Yes | `http://localhost:8000` | Base URL of the FastAPI backend |

## 8. API Endpoints

Base path: `/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service health and Gemini configuration status |
| `POST` | `/analyze` | Forensic analysis of suspicious text or email content |
| `POST` | `/analyze/url` | Static structural URL inspection + AI analysis |
| `POST` | `/analyze/image` | Multipart screenshot upload (PNG/JPG/JPEG, max 5 MB) |
| `GET` | `/samples` | List 4 preloaded demonstration scam scenarios |
| `GET` | `/samples/demo-fallback` | Explicitly labelled cached fallback report for offline demos |

All errors return a consistent JSON structure:

```json
{
  "success": false,
  "error": {
    "code": "AI_SERVICE_UNAVAILABLE",
    "message": "Investigation service is temporarily unavailable.",
    "retryable": true
  }
}
```

## 9. Deployment
<!-- Uploading "Screenshot 2026-12-06 190648.png"... -->
### Backend (Render)
1. Push repository to GitHub (`scam-autopsy`).
2. Create a new Web Service on Render (or use `render.yaml`).
3. Set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `FRONTEND_ORIGIN` (your Vercel HTTPS URL).
4. Verify `GET https://<your-render-url>/api/v1/health`.

### Frontend (Vercel)
1. Import the repository in Vercel with Root Directory set to `frontend`.
2. Set `VITE_API_BASE_URL` to your deployed Render HTTPS URL.
3. `frontend/vercel.json` includes SPA route rewrites so refreshes on `/investigate` or `/samples` resolve cleanly.

## 10. Limitations & Responsible-Use Disclaimer

SCAM AUTOPSY is an AI-assisted educational and digital triage tool, **not** a certified cybersecurity, legal, or law-enforcement system.
- It cannot independently verify sender identity, domain ownership, or corporate affiliation.
- A `LOW` risk score does not guarantee a message or website is safe.
- Reconstructed stages in the Scam Anatomy Map represent plausible patterns based on submitted indicators, not confirmed past events.
- Never share OTPs, passwords, or financial credentials, and always verify sensitive requests through official, independently obtained channels.
