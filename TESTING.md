# Running Tests (Windows PowerShell)

This guide shows how to run backend (pytest) and frontend (Vitest + Playwright) tests on Windows.

## Prerequisites

- Python 3.10–3.12
- Node.js 18+ and npm
- PowerShell (commands below use PowerShell)

Optional but recommended:
- A project virtual environment at repo root: `.venv`

---

## Backend (pytest)

1) Activate your virtualenv (if not already):

```powershell
# from repo root
.\.venv\Scripts\Activate.ps1
```

2) Install backend runtime deps and test tools:

```powershell
pip install -r backend\requirements.txt
pip install pytest pytest-cov
```

3) Run tests:

```powershell
# quick run
python -m pytest -q backend

# with coverage
python -m pytest --cov=app --cov-report=term-missing backend
```

Notes:
- If `--cov` is unrecognized, ensure `pytest-cov` is installed (step 2).
- `backend/pytest.ini` already sets `pythonpath = app`.

---

## Frontend unit tests (Vitest)

```powershell
cd frontend
npm ci
npm run test        # one-off
npm run test:watch  # watch mode
```

Vitest picks up `tests/**/*.test.ts` and runs in `node` environment by default (see `vitest.config.ts`).

---

## Frontend E2E tests (Playwright)

Install deps and browsers once:

```powershell
cd frontend
npm ci
npm run playwright:install
```

You have two ways to run E2E:

### A) Quick start: run against deployed site (no local backend)

```powershell
cd frontend
npm run test:e2e:remote
```

What this does:
- Targets the deployed site (configured in the script) and runs a safe subset of UI tests.
- Tests that require a seeded user or environment-specific messages are skipped to avoid false negatives.

### B) Full local E2E (requires local backend + DB)

1) Ensure your local backend API is running on http://127.0.0.1:8000 and CORS allows http://localhost:5173.
	 - `.env` (repo root) should include:
		 - `BACKEND_CORS_ORIGINS="http://localhost:5173,..."`
		 - `PLAYWRIGHT_BASE_URL=http://localhost:5173`
		 - `FIRST_SUPERUSER` and `FIRST_SUPERUSER_PASSWORD` for a user that exists in your DB

2) Start backend (new terminal from repo root):

```powershell
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000
```

3) Run E2E (Vite dev server will be auto-started by Playwright when targeting localhost):

```powershell
cd frontend
npm run test:e2e           # headless
npm run test:e2e:headed    # headed (debug)
```

Notes:
- Auth flows require that `FIRST_SUPERUSER` actually exists in your local DB. If not, create it (or point to an environment where it exists).
- If you see timeouts on `/login`, ensure the backend is reachable at `http://127.0.0.1:8000` and the frontend is allowed by CORS.
- The Playwright config ignores Vitest `*.test.ts` files, so unit and E2E environments don’t conflict.

---

## All-in-one script

From repo root, use the helper:

```powershell
# backend then frontend E2E (local path)
.\scripts\test-all.ps1

# backend only
.\scripts\test-all.ps1 -SkipFrontend

# explicitly run E2E against the deployed site (skips local backend)
.\scripts\test-all.ps1 -UseRemote
```

What it does:
- Runs backend pytest first (fails fast on errors).
- For E2E: tries to run locally by starting the API on 127.0.0.1:8000 and auto-starting Vite.
- Seeds the `FIRST_SUPERUSER` using the backend's `app.initial_data`.
- If the local database isn’t reachable (e.g., Postgres not running or migrations missing), it automatically falls back to running E2E against the deployed environment so you still get signal without local DB setup.

Tip: To run fully locally, ensure:
- Postgres is running and accessible at `POSTGRES_SERVER`/`POSTGRES_PORT` from `.env`.
- Migrations have been applied (or tables created).
- `FIRST_SUPERUSER` and `FIRST_SUPERUSER_PASSWORD` are set in `.env`.