# Sakshi Gupta — Personal Portfolio & Gated Resume Platform

A full-stack, editorial personal brand portfolio for **Sakshi Gupta** (`B.Tech CSE (Data Science)` — G.L. Bajaj Institute of Technology and Management) featuring a private resume request-and-approval system, transactional Resend emails, S3-compatible private object storage, PostgreSQL persistence with Alembic migrations, and a protected admin console.

---

## Architecture Overview

```text
portfolio/
├── frontend/                  # React + TypeScript + Tailwind CSS + Framer Motion (Vite)
│   ├── src/
│   │   ├── assets/            # Portrait asset (sakshi-portrait.jpg)
│   │   ├── components/        # Navbar, Footer, ResumeRequestModal, ProjectModal, ProjectVisual
│   │   ├── data/              # Structured portfolio data
│   │   ├── hooks/             # Scroll-spy hook
│   │   ├── pages/             # HomePage, ResumeAccessPage, AdminLoginPage, AdminDashboardPage
│   │   ├── sections/          # Hero, About, Skills, Experience, Projects, Achievements, Certifications, Coding Profiles, Contact
│   │   ├── services/          # Typed API client
│   │   ├── styles/            # Tailwind + editorial typography styles
│   │   └── types/             # TypeScript interfaces
│   ├── vercel.json            # SPA routing rewrites for Vercel
│   └── package.json
├── backend/                   # Python + FastAPI + SQLAlchemy + Alembic
│   ├── app/
│   │   ├── api/               # Public routes, Admin routes, Auth & IP dependencies
│   │   ├── core/              # Settings, Argon2id + JWT + HMAC security, sliding-window rate limiter
│   │   ├── database/          # SQLAlchemy engine & sessions (PostgreSQL + SQLite dev fallback)
│   │   ├── models/            # AdminUser, ResumeRequest, ResumeAccessToken, ContactMessage
│   │   ├── schemas/           # Pydantic validation schemas
│   │   └── services/          # Resend email service, Private S3/Vault storage, Resume approval workflow
│   ├── alembic/               # Database migrations
│   ├── private_storage/       # Non-public local resume vault (gitignored PDF; never served statically)
│   ├── tests/                 # Pytest security and API integration suite
│   ├── seed_admin.py          # Secure CLI script to create/update the admin account
│   └── requirements.txt
├── .env.example
├── render.yaml
└── README.md
```

---

## Security & Resume Privacy Model

1. **No Public Resume File**: The resume PDF is never placed in `frontend/public/` or any static folder.
2. **Instant Gated Access + Immediate Notification**: Visitors submit a validated request (`POST /api/resume-requests`) which records their details, immediately issues a time-limited token, emails the access link to the visitor, and sends a `"Someone Accessed Your Resume – Sakshi Gupta"` notification to `sakshigupta.emailcontact@gmail.com`.
3. **Hashed Token Storage**: The backend generates a 48-byte CSPRNG URL-safe token (`secrets.token_urlsafe(48)`) and stores only its **SHA-256 hash** with an expiration timestamp (`72h` default) in `resume_access_tokens`.
4. **Short-Lived Signed URLs**: When a visitor opens `/resume-access?token=...`, the backend verifies token hash, expiration, revocation, and `APPROVED` status, then issues **5-minute (`300s`) signed URLs** (`S3` v4 presigned URLs in production, or HMAC-SHA256 database-verified stream URLs in local vault mode).
5. **Immediate Revocation**: Revoking or rejecting a request from `/admin` immediately invalidates all active tokens and short-lived URLs.
6. **Admin Protection & Anti-Spam**: Admin passwords are hashed with **Argon2id**, sessions use signed JWTs (Bearer + `HttpOnly` cookie), public endpoints enforce sliding-window IP rate limits, duplicate submission protection, honeypot fields, and strict email validation.

---

## Local Development Setup

### 1. Backend Setup

```powershell
cd portfolio\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Copy `portfolio/.env.example` to `portfolio/backend/.env` and customize at minimum:
- `DATABASE_URL` (PostgreSQL connection string, or keep the default SQLite URL for local evaluation)
- `JWT_SECRET_KEY` (generate a random 48+ char secret)
- `ADMIN_EMAIL` & `ADMIN_INITIAL_PASSWORD`

Run migrations and seed your admin account:

```powershell
alembic upgrade head
python seed_admin.py
```

Place your private resume PDF at `portfolio/backend/private_storage/sakshi_gupta_resume.pdf` (or upload it from the **Private Resume Vault** tab inside `/admin` after logging in).

Start the FastAPI server:

```powershell
uvicorn app.main:app --reload --port 8000
```

Run backend tests:

```powershell
pytest -v
```

### 2. Frontend Setup

```powershell
cd portfolio\frontend
npm install
npm run dev
```

Visit `http://localhost:5173`. Vite proxies `/api/*` requests directly to `http://127.0.0.1:8000` during local development.

- Public Portfolio: `http://localhost:5173/`
- Admin Login: `http://localhost:5173/admin/login`
- Admin Dashboard: `http://localhost:5173/admin`

---

## Configuring External Services

### Transactional Email (Resend API)
1. Create an account at [resend.com](https://resend.com) and verify your sending domain (e.g. `mail.yourdomain.com`).
2. Create an API key and set in backend environment variables:
   - `RESEND_API_KEY=re_...`
   - `RESEND_FROM_EMAIL=Sakshi Gupta Portfolio <portfolio@yourdomain.com>`
   - `OWNER_NOTIFICATION_EMAIL=sakshigupta.emailcontact@gmail.com`

### Private Object Storage (S3-Compatible)
Works with **AWS S3**, **Cloudflare R2**, **Supabase Storage (S3 endpoint)**, or **MinIO**:
1. Create a **private** bucket (block all public access).
2. Upload your resume PDF or upload it via `/admin` -> **Private Resume Vault** once deployed.
3. Set in backend environment variables:
   - `S3_BUCKET_NAME=your-private-bucket`
   - `S3_REGION=ap-south-1` (or `auto` for Cloudflare R2)
   - `S3_ENDPOINT_URL=` (leave empty for AWS S3; set for R2/Supabase/MinIO)
   - `S3_ACCESS_KEY_ID=...`
   - `S3_SECRET_ACCESS_KEY=...`
   - `S3_RESUME_OBJECT_KEY=private/sakshi_gupta_resume.pdf`

---

## Production Deployment

### Backend & PostgreSQL (Render)
1. Push `portfolio/` to GitHub and create a Blueprint on Render using `portfolio/render.yaml`, **or** create a Render PostgreSQL database + Web Service rooted at `portfolio/backend`.
2. Build Command: `pip install -r requirements.txt && alembic upgrade head`
3. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Configure all production environment variables (`DATABASE_URL`, `JWT_SECRET_KEY`, `FRONTEND_URL`, `ALLOWED_ORIGINS`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `S3_*`).
5. Run `python seed_admin.py` once via Render Shell (with `ADMIN_INITIAL_PASSWORD` set temporarily) to initialize your hashed admin account.

### Frontend (Vercel)
1. Import the repository in Vercel and set **Root Directory** to `portfolio/frontend`.
2. Set **Environment Variable**:
   - `VITE_API_BASE_URL=https://your-render-backend.onrender.com`
3. Deploy — `vercel.json` handles client-side routing for `/admin`, `/admin/login`, and `/resume-access`.
4. Copy your final Vercel URL into the backend's `FRONTEND_URL` and `ALLOWED_ORIGINS` variables so CORS and approval email links point to your live domain.
