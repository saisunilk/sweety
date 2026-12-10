# Sweety – Blood Glucose Tracker Backend

Backend REST API for **Sweety**, a personal blood glucose tracking application. Built with Node.js, TypeScript, Express 5, Prisma 7, and Neon PostgreSQL, with JWT authentication and Zod validation.

## Tech Stack

- **Backend:** Node.js, Express 5, TypeScript
- **Database:** PostgreSQL (Neon), Prisma ORM 7
- **Validation:** Zod
- **Authentication & Security:** JWT, bcrypt, Helmet, CORS

## Project Structure

```text
server/
├── generated/prisma/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/          # Database and environment setup
│   ├── middleware/      # Authentication, validation and error handling
│   ├── routes/          # Auth, readings and reports routes
│   ├── services/        # Business logic
│   ├── utils/           # Shared utilities
│   ├── validators/      # Zod validation schemas
│   ├── app.ts
│   └── server.ts
├── .env.example
├── package.json
├── prisma7.config.ts
└── tsconfig.json
```

## Getting Started

**1. Install dependencies**

```bash
npm install
```

**2. Configure environment variables**

Create a `.env` file using `.env.example` and add your Neon database URLs, `CLIENT_URL`, and `JWT_SECRET` (minimum 32 characters).

**3. Generate Prisma Client and run migrations**

```bash
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
```

**4. Start the development server**

```bash
npm run dev
```

**5. Production build**

```bash
npm run build
npm start
```

## Blood Glucose Reading Slots

Each day supports four reading slots:

- `MORNING` – Fasting
- `AFTER_BREAKFAST`
- `AFTER_LUNCH`
- `AFTER_DINNER`

## API Endpoints

All reading and report endpoints require JWT authentication:

```http
Authorization: Bearer <jwt_token>
```

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server status |
| GET | `/health` | Alternative health check |

### Authentication – `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Register a new user |
| POST | `/login` | Login and receive a JWT token |

Passwords are securely hashed using bcrypt and are never included in API responses.

### Blood Glucose Readings – `/api/readings`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Add a new reading |
| GET | `/` | Get paginated readings |
| GET | `/:id` | Get a specific reading |
| PATCH | `/:id` | Update a reading |
| DELETE | `/:id` | Delete a reading |

**Validation rules:**
- Date must be a valid `YYYY-MM-DD` date and cannot be in the future.
- Each user can have only one reading per slot per day.
- Reading values must be integers between 40 and 600 mg/dL.
- Pagination supports up to 100 records per page.

### Reports – `/api/reports`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/daily` | Get a daily report |
| GET | `/month-to-date` | Get readings within a date range |
| GET | `/monthly` | Get a month-wise report summary |
| GET | `/monthly/:year/:month` | Get all daily reports for a selected month |

Reports include relevant readings and statistics such as highest, lowest, average, and total readings.

Monthly reports are sorted chronologically, with the latest month first. Selecting a month provides its daily reports, sorted by date.

## Key Features

- JWT-based user authentication and protected routes.
- Secure password hashing with bcrypt.
- Input validation using reusable Zod schemas.
- User-specific blood glucose records.
- CRUD operations for readings.
- Duplicate reading prevention.
- Daily, date-range, and monthly reports.
- Pagination for reading history.
- Centralized error handling.
- Secure API configuration using Helmet and CORS.