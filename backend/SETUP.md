# Backend + Clerk Setup

## 1) Configure Clerk Dashboard
1. Open your Clerk dashboard.
2. Go to `User & Authentication` -> `Email, Phone, Username`.
3. Enable `Email address` as an identifier.
4. Enable `Password` sign-in.
5. Save changes.

## 2) Add environment variables (project root `.env`)
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB_NAME"
DATABASE_URL_UNPOOLED="postgresql://USER:PASSWORD@HOST:5432/DB_NAME"
CLERK_SECRET_KEY="sk_test_..."
PORT=4000
```

## 3) Install backend deps and generate Prisma client
From `backend`:
```bash
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
```

## 4) Run API
From `backend`:
```bash
npm run dev
```

## 5) Role in Clerk public metadata
Use authenticated calls:
- `GET /me` -> reads `publicMetadata.role`
- `POST /me/role` with body `{ "role": "user" }` or `{ "role": "admin" }` -> updates `publicMetadata.role`
