# CivicEye

**CivicEye – A Smart AI-Based System for Reporting and Managing Civic Issues** is a full-stack platform where citizens can report civic problems (potholes, garbage, broken streetlights, drainage issues) using **photo + location**, and track status updates as authorities resolve them.

## Tech stack

- **Frontend**: React + Vite + Tailwind CSS + React Query + Google Maps
- **Backend**: Node.js + Express + MongoDB + JWT auth + image uploads (Cloudinary optional)
- **AI microservice**: FastAPI (basic image validation/classification + confidence score)

## Project structure

- `apps/web`: React frontend
- `apps/api`: Express backend
- `services/ai`: FastAPI AI validator

## Local setup (Windows / PowerShell)

### 1) Start MongoDB

Option A (Docker):

```bash
docker compose up -d
```

Option B (Local MongoDB):

- Ensure MongoDB is running at `mongodb://127.0.0.1:27017`

### 2) Backend API

```bash
cd apps/api
copy .env.example .env
npm install
npm run dev
```

API health: `http://localhost:4000/health`

### 3) AI service (FastAPI)

```bash
cd services/ai
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

AI health: `http://127.0.0.1:8000/health`

### 4) Frontend

```bash
cd apps/web
copy .env.example .env
npm install
npm run dev
```

Open the app at the URL shown by Vite (usually `http://localhost:5173`).

## Notes / Defaults

- **OTP simulation**: the API returns a `devOtp` when `OTP_DEV_EXPOSE=true` in `apps/api/.env`.
- **Admin accounts**: set `ADMIN_EMAILS` in `apps/api/.env` (comma-separated). Sign up using one of those emails to become admin.
- **Images**:
  - If **Cloudinary** env vars are set, images are uploaded to Cloudinary.
  - Otherwise, images are saved locally in `apps/api/uploads` and served from `/uploads/*`.
- **Duplicate detection**: within `DUPLICATE_RADIUS_M` meters and last `DUPLICATE_WINDOW_DAYS` days.

