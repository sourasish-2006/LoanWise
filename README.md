# LoanWise — AI-Powered Loan Eligibility Screener

> **Educational ML Portfolio Project** — Full-stack web application demonstrating calibrated historical loan approval classification with a Next.js + TypeScript frontend and a FastAPI + Scikit-learn backend.

---

## Disclaimer

This project is an educational machine-learning demonstration based on historical loan approval labels. Its output is not a real-world loan approval, creditworthiness assessment, repayment prediction or lending recommendation.

---

## 1. Project Overview

**LoanWise** lets users enter applicant details into a responsive web dashboard, sends a validated request to a FastAPI backend, runs inference using a sigmoid-calibrated Random Forest pipeline saved with `joblib`, stores anonymized prediction metadata (outcome, probability, threshold, timestamp — **no personal applicant inputs**) in SQLite, and displays the calibrated probability alongside the historical classification threshold and recent application history.

---

## 2. Features

- **Interactive Screening Dashboard**: Responsive Next.js interface with summary metrics (total applications, historical approvals, model engine).
- **Applicant Information Form**: Structured validation for required and optional categorical/numeric fields; missing optional fields are handled by the trained imputation pipeline.
- **Calibrated Prediction Results**: Displays historical classification (`Approved` / `Rejected`), probability visualization bar, decision threshold, and educational disclaimer.
- **Application History Table**: Fetches and displays recent prediction outcomes stored in SQLite (without storing sensitive personal or financial inputs).
- **Production-Ready API**: FastAPI service with Pydantic validation, configurable CORS, structured logging (without logging applicant data), safe error responses, and `/health` readiness check.
- **Loading & Error Handling**: Clear loading indicators, API validation error messages, and backend connectivity error handling.
- **Interactive API Docs**: Built-in Swagger UI (`/docs`) and ReDoc (`/redoc`) provided by FastAPI.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS 4 |
| **Backend** | Python 3.13, FastAPI, Uvicorn, Pydantic v2, python-dotenv |
| **Machine Learning** | Scikit-learn (`CalibratedClassifierCV`, `RandomForestClassifier`, `ColumnTransformer`), Pandas, NumPy, SciPy, Joblib |
| **Database** | SQLite (via Python `sqlite3`, configurable `DATABASE_PATH`) |
| **Testing** | Pytest, HTTPX (`TestClient`) |
| **Deployment** | GitHub (source & model artifacts), Vercel (frontend), Render (backend) |

---

## 4. System Architecture

```mermaid
flowchart LR
    U["User Browser"] -->|HTTPS| FE["Next.js Frontend (Vercel)"]
    FE -->|"HTTPS REST API\n(NEXT_PUBLIC_API_URL)"| BE["FastAPI Backend (Render)"]
    BE -->|"Loads on startup"| ML["Calibrated Random Forest\nml/models/loanwise_calibrated_model.joblib\nml/models/model_config.json"]
    BE -->|"Parameterized SQL"| DB["SQLite Database\n(DATABASE_PATH)"]
```

---

## 5. Project Folder Structure

```text
LoanWise/
├── .gitignore
├── .python-version
├── README.md
├── render.yaml
├── backend/
│   ├── .env.example
│   ├── main.py
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── database/
│   │   │   └── db.py
│   │   ├── routes/
│   │   │   └── prediction.py
│   │   ├── schemas/
│   │   │   └── loan.py
│   │   └── services/
│   │       └── prediction_service.py
│   └── tests/
│       ├── conftest.py
│       └── test_api.py
├── frontend/
│   ├── .env.example
│   ├── next.config.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── eslint.config.mjs
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── ApplicationHistory.tsx
│       │   ├── LoadingSpinner.tsx
│       │   ├── LoanForm.tsx
│       │   ├── Navbar.tsx
│       │   ├── PredictionResult.tsx
│       │   └── Sidebar.tsx
│       ├── services/
│       │   └── api.ts
│       └── types/
│           └── loan.ts
└── ml/
    ├── data/raw/
    │   ├── train.csv
    │   └── test.csv
    ├── models/
    │   ├── loanwise_calibrated_model.joblib
    │   ├── loanwise_model.joblib
    │   ├── model_config.json
    │   └── preprocessor.joblib
    └── notebooks/
        └── exploratory_analysis.ipynb
```

---

## 6. Installation & Local Development

### Prerequisites

- **Python** `3.13.9` (or compatible 3.13.x matching trained model environment)
- **Node.js** `20+` and **npm**
- **Git**

### Clone the Repository

```bash
git clone https://github.com/sourasish-2006/LoanWise.git
cd LoanWise
```

### Backend Setup

1. Create and activate a virtual environment inside `backend/`:

   **Windows (PowerShell):**
   ```powershell
   cd backend
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   pip install -r requirements-dev.txt
   ```

   **macOS / Linux:**
   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements-dev.txt
   ```

2. Create a local environment file from the example:

   ```bash
   cp .env.example .env
   ```

3. Start the FastAPI server from the repository root:

   ```bash
   uvicorn main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
   ```

   - API base URL: `http://127.0.0.1:8000`
   - Health check: `http://127.0.0.1:8000/health`
   - Swagger docs: `http://127.0.0.1:8000/docs`

4. Run backend tests (uses an isolated temporary SQLite database):

   ```bash
   pytest backend/tests -v
   ```

### Frontend Setup

1. Open a new terminal and install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Create `.env.local` from `.env.example`:

   ```bash
   cp .env.example .env.local
   ```

   Ensure it contains:
   ```env
   NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

4. Verify lint and production build:

   ```bash
   npm run lint
   npm run build
   ```

---

## 7. Machine Learning Model Information

- **Dataset**: Historical loan approval dataset (`ml/data/raw/train.csv`, 614 records, 11 input features, target `Loan_Status` mapped `N -> 0`, `Y -> 1`).
- **Train/Test Split**: Stratified 80/20 split (491 train, 123 test; `random_state=42`).
- **Preprocessing Pipeline** (`ColumnTransformer`):
  - **Numerical** (`ApplicantIncome`, `CoapplicantIncome`, `LoanAmount`, `Loan_Amount_Term`): `SimpleImputer(strategy="median")` + `StandardScaler()`.
  - **Categorical** (`Gender`, `Married`, `Dependents`, `Education`, `Self_Employed`, `Property_Area`, `Credit_History`): `SimpleImputer(strategy="most_frequent")` + `OneHotEncoder(handle_unknown="ignore")`.
- **Classifier**: `RandomForestClassifier(n_estimators=300, max_depth=5, min_samples_leaf=5, class_weight="balanced", random_state=42)`.
- **Calibration**: `CalibratedClassifierCV(method="sigmoid", cv=3, ensemble=False)`.
- **Artifacts** (versioned in `ml/models/`):
  - `loanwise_calibrated_model.joblib` (~1.21 MB)
  - `model_config.json` (contains threshold `0.25000000000000006` and `not_for_real_lending: true`)
- **Held-out Test Metrics (123 samples, from `ml/notebooks/exploratory_analysis.ipynb`)**:
  - Default threshold report: Accuracy `0.84` (Historical Rejected F1 `0.71`, Historical Approved F1 `0.89`).
  - Selected F1-optimized threshold (`0.25`): Accuracy `0.85` (Historical Rejected precision `0.95` / recall `0.55`, Historical Approved precision `0.83` / recall `0.99`).

---

## 8. API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Basic API welcome and status message |
| `GET` | `/health` | Readiness check returning `200` (`model_loaded: true`) or `503` |
| `POST` | `/api/v1/predict` | Validates applicant features, runs calibrated inference, stores outcome metadata, returns prediction response |
| `GET` | `/api/v1/history` | Returns recent anonymized prediction records ordered newest first |

### Example `POST /api/v1/predict` Request (Synthetic Data)

```json
{
  "Gender": "Male",
  "Married": "Yes",
  "Dependents": "1",
  "Education": "Graduate",
  "Self_Employed": "No",
  "ApplicantIncome": 5000,
  "CoapplicantIncome": 2000,
  "LoanAmount": 150,
  "Loan_Amount_Term": 360,
  "Credit_History": 1,
  "Property_Area": "Urban"
}
```

### Example `POST /api/v1/predict` Response

```json
{
  "application_id": 1,
  "prediction": "Approved",
  "approval_probability": 0.7793,
  "threshold": 0.25000000000000006,
  "message": "Historical approval classification generated successfully.",
  "disclaimer": "Educational model only. This is not a real credit decision or a prediction of loan default."
}
```

---

## 9. Environment Variables

### Frontend (`frontend/.env.local` / Vercel)

| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the FastAPI backend (no trailing slash) | `https://loanwise-backend.onrender.com` |

### Backend (`backend/.env` / Render)

| Variable | Description | Default |
| --- | --- | --- |
| `CORS_ORIGINS` | Comma-separated list of allowed frontend origins (no wildcard `*`) | `http://localhost:3000,http://127.0.0.1:3000` |
| `DATABASE_PATH` | Path to the SQLite database file | `backend/data/loanwise.db` |
| `MODEL_DIR` | Optional override path containing `.joblib` model and `model_config.json` | `<project_root>/ml/models` |
| `LOG_LEVEL` | Python logging level | `INFO` |
| `PYTHON_VERSION` | Python runtime version on Render (`render.yaml`) | `3.13.9` |

---

## 10. Deployment Guide

### Backend on Render

This repository includes a `render.yaml` Blueprint.

- **Build Command**: `pip install --upgrade pip && pip install -r backend/requirements.txt`
- **Start Command**: `uvicorn main:app --app-dir backend --host 0.0.0.0 --port $PORT`
- **Health Check Path**: `/health`
- **Environment Variable**: Set `CORS_ORIGINS` to your deployed Vercel frontend URL (e.g. `https://your-app.vercel.app`).

> **SQLite Persistence Note**: Render's free plan uses an **ephemeral filesystem**, so SQLite records reset when the service restarts or redeploys. For persistent storage, attach a Render Persistent Disk on a paid Starter plan (set `DATABASE_PATH=/var/data/loanwise.db`) or migrate to a managed PostgreSQL database.

### Frontend on Vercel

- Import `https://github.com/sourasish-2006/LoanWise`.
- Set **Root Directory** to `frontend`.
- Framework Preset: **Next.js**.
- Set Environment Variable `NEXT_PUBLIC_API_URL` to your deployed Render backend URL.
- Deploy and verify HTTPS communication between frontend and backend.

---

## 11. Repository & Live Deployment URLs

- **GitHub Repository**: [https://github.com/sourasish-2006/LoanWise](https://github.com/sourasish-2006/LoanWise)
- **Vercel Frontend URL**: [https://loan-wise-seven.vercel.app](https://loan-wise-seven.vercel.app)
- **Render Backend URL**: [https://loanwise-4ev8.onrender.com](https://loanwise-4ev8.onrender.com)
- **Health Check Endpoint**: [https://loanwise-4ev8.onrender.com/health](https://loanwise-4ev8.onrender.com/health)
- **Swagger API Docs**: [https://loanwise-4ev8.onrender.com/docs](https://loanwise-4ev8.onrender.com/docs)

---

## 12. Screenshots

*Add dashboard, prediction result, and application history screenshots here once deployed.*

---

## 13. Security & Privacy Notes

- No API keys, credentials, or `.env` files are committed to GitHub.
- SQLite stores only prediction metadata (`id`, `prediction`, `approval_probability`, `threshold`, `created_at`) — **raw applicant personal/financial fields are not stored or logged**.
- Database queries use parameterized SQL statements.
- Request payloads are strictly validated with Pydantic schemas.
- Unhandled exceptions return generic JSON error messages without exposing stack traces.
- CORS is restricted to explicitly configured origins via `CORS_ORIGINS` (wildcards are stripped).
- Note: No software system is completely risk-free; treat this application strictly as an educational portfolio demonstration.

---

## 14. Limitations

- Trained on a small historical dataset (614 rows); results do not generalize to modern lending environments.
- Decision threshold (`0.25`) prioritizes historical approval recall (`0.99`) at the expense of lower rejection recall (`0.55`).
- Free-tier Render hosting uses an ephemeral filesystem (history does not persist across restarts/redeploys) and may cold-start after inactivity.
- No user authentication or rate limiting is enabled (intentional for an open educational demo).

---

## 15. Future Improvements

- Migrate prediction history storage from SQLite to managed PostgreSQL for permanent cloud persistence.
- Add model explainability (e.g., SHAP / feature contribution summary) on the prediction card.
- Add CI workflow (GitHub Actions) running `pytest`, `eslint`, and `next build` on every pull request.
- Export standalone Python scripts in `ml/src/` for reproducible training and evaluation outside Jupyter.
- Add API rate limiting and dark/light theme toggle.
