# SkillBridge Attendance Management Prototype

This project is an end-to-end prototype for the fictional SkillBridge programme with five roles:
- `STUDENT`
- `TRAINER`
- `INSTITUTION`
- `PROGRAMME_MANAGER`
- `MONITORING_OFFICER`

## 1) Live URLs
- Frontend URL (public): `TODO_ADD_FRONTEND_URL`
- Backend URL (public): `TODO_ADD_BACKEND_URL`
- API Base URL used by frontend: `TODO_ADD_API_BASE_URL`

Local URLs:
- Frontend: `http://localhost:5173`
- Backend/API: `http://localhost:5000`

## 2) Test Accounts (All 5 Roles)
Use these for reviewer login and verification:

1. Student
- Email: `student.demo@skillbridge.local`
- Password: `Demo@12345`
- Role: `STUDENT`

2. Trainer
- Email: `trainer.demo@skillbridge.local`
- Password: `Demo@12345`
- Role: `TRAINER`

3. Institution
- Email: `institution.demo@skillbridge.local`
- Password: `Demo@12345`
- Role: `INSTITUTION`

4. Programme Manager
- Email: `pm.demo@skillbridge.local`
- Password: `Demo@12345`
- Role: `PROGRAMME_MANAGER`

5. Monitoring Officer
- Email: `mo.demo@skillbridge.local`
- Password: `Demo@12345`
- Role: `MONITORING_OFFICER`

## 3) Setup Instructions (Local)

### Prerequisites
- Node.js 18+
- Clerk project (publishable key + secret key)
- PostgreSQL database (Neon or compatible)

### Backend
1. Go to backend folder:
```bash
cd backend
```
2. Create `backend/.env`:
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB_NAME"
CLERK_SECRET_KEY="sk_test_..."
CLERK_WEBHOOK_SECRET="whsec_..."
FRONTEND_URL="http://localhost:5173"
PORT=5000
```
3. Install and generate Prisma client:
```bash
npm install
npm run prisma:generate
```
4. Run migrations:
```bash
npm run prisma:migrate -- --name init
```
5. Start backend:
```bash
npm run dev
```

### Frontend
1. Go to frontend folder:
```bash
cd frontend
```
2. Create `frontend/.env`:
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_BASE_URL=http://localhost:5000
```
3. Install and run:
```bash
npm install
npm run dev
```

## 4) Schema Decisions
- `users` table stores `clerk_user_id` for mapping Clerk-authenticated users to internal records.
- `role` is an enum (`STUDENT`, `TRAINER`, `INSTITUTION`, `PROGRAMME_MANAGER`, `MONITORING_OFFICER`) for strict backend RBAC.
- `batch_trainers` and `batch_students` are explicit join tables for many-to-many and enrollment mappings.
- `sessions` link directly to both `batch` and `trainer` to enforce ownership.
- `attendance` has unique `(session_id, student_id)` to prevent duplicate attendance rows.
- `batch_invites` stores token type (one-time/reusable), usage count, expiry, and active state.

## 5) Stack Choices
- Frontend: React + Vite + React Router + Clerk React
  - Chosen for fast setup, simple role-based routing, and Clerk integration.
- Backend: Node.js + Express
  - Chosen for straightforward REST endpoint development and middleware-based RBAC.
- Database: PostgreSQL (Neon-compatible) + Prisma ORM
  - Chosen for relational modeling of roles, batches, sessions, and attendance.
- Authentication: Clerk
  - Chosen for reliable hosted auth, session tokens, and metadata-based role onboarding.

## 6) Working, Partial, and Skipped

Fully working:
- Auth and onboarding for all 5 roles
- Server-side RBAC checks with `403` on unauthorized role access
- Required Task 2 endpoints:
  - `POST /batches`
  - `POST /batches/:id/invite`
  - `POST /batches/:id/join`
  - `POST /sessions`
  - `POST /attendance/mark`
  - `GET /sessions/:id/attendance`
  - `GET /batches/:id/summary`
  - `GET /institutions/:id/summary`
  - `GET /programme/summary`
- Role-specific frontend views using real backend data

Partially done:
- Public deployment wiring and final production environment variable validation
- Final verification with hosted test accounts on public URLs

Skipped / not included:
- Automated test suite (manual verification done)
- UI polish and advanced UX enhancements

## 7) One Thing I Would Do Differently With More Time
- Add integration tests for each role flow and permission boundary (especially invite lifecycle, session ownership checks, and summary access rules) to make deployment verification faster and safer.

## Current Completion Snapshot
- Task 1 (Auth + Role-Based Access): 100%
- Task 2 (Data Model + API): 100%
- Task 3 (Role-Specific Frontend): 100%
- Task 4 (Deployment): In progress
- Task 5 (README): 100%
