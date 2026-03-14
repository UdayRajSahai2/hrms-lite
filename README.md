# HRMS Lite

A lightweight Human Resource Management System for managing employee records and daily attendance.

## Overview

HRMS Lite is a full-stack web application that allows admins to:
- **Manage employees**: Add, view, and delete employees with Employee ID, Full Name, Email, and Department
- **Track attendance**: Mark daily attendance (Present/Absent) and view records with date filters
- **View dashboard**: Summary of employee count, attendance records, and present days per employee
- **Authentication**: Register and Login with email/password

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS
- **Backend**: FastAPI, Python 3.11+
- **Database**: SQLite (local) / PostgreSQL (production via `DATABASE_URL`)
- **Deployment**: Vercel (Frontend), Render (Backend)

## Project Structure

```
├── backend/           # FastAPI backend
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── routers/       # auth, employees, attendance
│   └── requirements.txt
├── frontend/          # React frontend
│   └── src/
│       ├── api.js
│       ├── context/
│       ├── components/
│       ├── pages/
│       └── styles/
└── README.md
```

## Running Locally

### Prerequisites

- Node.js 18+
- Python 3.11 or 3.12
- pip

### Environment variables

All config lives in `.env`. Copy `.env.example` to `.env` in both `backend/` and `frontend/`:

- **backend/.env**: `DATABASE_URL`, `JWT_SECRET` (required)
- **frontend/.env**: `VITE_API_URL` (use `/api` for local dev)

### Backend

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend runs at http://localhost:8000. API docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173. It proxies `/api` requests to the backend.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/employees | List all employees |
| POST | /api/employees | Create employee |
| GET | /api/employees/{id} | Get employee |
| DELETE | /api/employees/{id} | Delete employee |
| GET | /api/attendance | List attendance (optional: employeeId, fromDate, toDate) |
| POST | /api/attendance/{employeeId} | Mark attendance |
| GET | /api/attendance/summary | Get present days per employee |
| POST | /api/auth/register | Register (body: `{ email, password, full_name }`) |
| POST | /api/auth/login | Login (body: `{ email, password }`) |

## Deployment

### Backend (Render)

1. Create a Web Service on Render
2. Connect your GitHub repo, set root directory to `backend`
3. Build: `pip install -r requirements.txt`
4. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add env vars: `DATABASE_URL`, `JWT_SECRET`

### Frontend (Vercel)

1. Import project on Vercel
2. Set root directory to `frontend`
3. Add env var: `VITE_API_URL` (your backend URL + `/api`)
4. Deploy

## Assumptions & Limitations

- Dashboard requires login; users register with email/password
- Employee ID and Email must be unique
- One attendance record per employee per date
- Leave management, payroll, and advanced HR features are out of scope

## License

MIT
