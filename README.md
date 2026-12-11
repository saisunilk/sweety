# Sweety – Blood Glucose Tracker

A full-stack web application for tracking daily blood glucose levels and viewing reports over time. Built with React, TypeScript, Node.js, Express 5, Prisma ORM 7, and Neon PostgreSQL.

## Features

- Secure user registration and login with JWT and bcrypt.
- Log blood glucose readings across four daily slots: `MORNING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, and `AFTER_DINNER`.
- Add, view, update, and delete readings.
- User-specific data with duplicate-slot prevention and glucose value validation (40–600 mg/dL).
- Paginated reading history, with newest records first.
- Daily, Month-to-Date, and Previous-Month reports.
- View highest, lowest, average, and total readings with trend charts.

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS, Axios, React Router
- **Backend:** Node.js, Express 5, TypeScript
- **Database:** Neon PostgreSQL, Prisma ORM 7
- **Authentication:** JWT, bcrypt
- **Validation:** Zod

## Project Structure

```text
sweety/
├── server/    # Express 5, TypeScript and Prisma backend
└── client/    # React, TypeScript and Tailwind frontend
```

## Getting Started

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
```

Configure `DATABASE_URL`, `DIRECT_URL`, `CLIENT_URL`, and `JWT_SECRET` in `.env`.

Run database setup and start the server:

```bash
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npm run dev
```

### 2. Frontend

Open another terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open **http://localhost:5173** to access the application.

## Live demo

https://client-phi-eight-85.vercel.app