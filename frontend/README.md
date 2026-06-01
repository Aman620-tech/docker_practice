# 💰 Expense Tracker

A full-stack personal finance application to manage transactions, categorize spending, and visualize financial habits — fully containerized with Docker.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture Decisions](#architecture-decisions)
- [Database Schema](#database-schema)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Running with Docker](#running-with-docker)
- [Running Locally (Without Docker)](#running-locally-without-docker)
- [API Endpoints](#api-endpoints)
- [Test Credentials](#test-credentials)
- [Environment Variables](#environment-variables)
- [Features](#features)

---

## Overview

Expense Tracker allows users to:

- Register and log in securely with JWT authentication
- Add, edit, and delete income and expense transactions
- Categorize transactions using default or custom categories
- View a dashboard with monthly summary cards and spending charts
- Filter and paginate through transaction history

---

## Tech Stack

| Layer          | Technology                              |
|----------------|-----------------------------------------|
| Frontend       | React 19, TypeScript, Redux Toolkit, Tailwind CSS v4, Recharts |
| Backend        | Node.js, Express.js, Sequelize ORM      |
| Database       | PostgreSQL 16                           |
| Auth           | JWT + bcryptjs                          |
| Infrastructure | Docker, Docker Compose, Nginx           |

---

## Architecture Decisions

### Backend — Layered Architecture

```
Routes → Controller → Service → Repository → Database
```

- **Routes** — define endpoints and validation rules (express-validator)
- **Controller** — handles request/response, delegates to service
- **Service** — business logic (ownership checks, data shaping)
- **Repository** — all database queries (Sequelize ORM + raw SQL for aggregations)

This separation ensures each layer has a single responsibility and is independently testable.

### Why raw SQL for analytics?

The analytics endpoints use `sequelize.query()` with raw SQL `JOIN` + `GROUP BY` + `EXTRACT` — aggregation happens inside PostgreSQL, not in Node.js. This is intentional: it's more efficient at scale and demonstrates real SQL knowledge.

### Frontend — Feature-based Redux structure

```
features/
  auth/         → authSlice (login, register, logout)
  transactions/ → transactionSlice (CRUD, pagination)
  categories/   → categorySlice (fetch, create, delete)
  analytics/    → analyticsSlice (summary, charts, trend)
```

Each slice owns its own async thunks, state, and selectors — no prop drilling, clean global state.

### Docker — Multi-stage builds

- **Backend**: `node:20-alpine` — deps stage + production stage, non-root user
- **Frontend**: `node:20-alpine` build stage → `nginx:alpine` serve stage (~25MB final image)
- **Nginx**: serves React static files and proxies `/api/*` → backend (no CORS issues)

---

## Database Schema

```
┌─────────────┐       ┌─────────────────┐       ┌──────────────────────┐
│    users    │       │   categories    │       │     transactions     │
├─────────────┤       ├─────────────────┤       ├──────────────────────┤
│ id (PK)     │──┐    │ id (PK)         │──┐    │ id (PK)              │
│ name        │  │    │ user_id (FK)    │◄─┘    │ user_id (FK)    ─────┼──► users.id
│ email       │  └───►│ name            │        │ category_id (FK)─────┼──► categories.id
│ password_hash│      │ type            │        │ type                 │
│ created_at  │       │ color           │        │ amount (DECIMAL)     │
│ updated_at  │       │ created_at      │        │ description          │
└─────────────┘       └─────────────────┘        │ transaction_date     │
                                                  │ created_at           │
                                                  │ updated_at           │
                                                  └──────────────────────┘
```

### Key design decisions

- `categories.user_id` is **nullable** — `NULL` means global/seeded category (Food, Rent, Salary etc.), non-null means user-created custom category
- `amount` uses `NUMERIC(10,2)` — never float for money
- `transaction_date` uses `DATEONLY` — no timezone issues
- `ON DELETE CASCADE` on user → transactions and user → categories
- `ON DELETE RESTRICT` on category → transactions (can't delete a category that has transactions)

### Indexes

```sql
idx_transactions_user_id       ON transactions(user_id)
idx_transactions_date          ON transactions(transaction_date)
idx_transactions_user_date     ON transactions(user_id, transaction_date)  -- composite
idx_transactions_category_id   ON transactions(category_id)
idx_categories_user_id         ON categories(user_id)
```

### Default Seeded Categories

| Name          | Type    | Color   |
|---------------|---------|---------|
| Salary        | income  | #22c55e |
| Freelance     | income  | #10b981 |
| Investment    | income  | #06b6d4 |
| Other Income  | income  | #84cc16 |
| Food          | expense | #f97316 |
| Rent          | expense | #ef4444 |
| Transport     | expense | #f59e0b |
| Healthcare    | expense | #ec4899 |
| Shopping      | expense | #8b5cf6 |
| Utilities     | expense | #64748b |
| Education     | expense | #0ea5e9 |
| Entertainment | expense | #a855f7 |

---

## Project Structure

```
expense-tracker/
├── .env                          # Root environment variables
├── docker-compose.yml
├── db/
│   └── init.sql                  # Schema + seed (auto-runs on first DB start)
├── backend/
│   ├── Dockerfile
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                # Express setup, middleware, route mounting
│       ├── config/
│       │   ├── db.js             # Sequelize instance + connection pool
│       │   └── env.js            # Env validation on startup
│       ├── middleware/
│       │   ├── auth.js           # JWT verification
│       │   ├── errorHandler.js   # Centralized error handling
│       │   └── validate.js       # express-validator formatter
│       ├── models/
│       │   └── index.js          # All Sequelize associations
│       ├── modules/
│       │   ├── auth/             # register, login, JWT
│       │   ├── categories/       # CRUD for categories
│       │   ├── transactions/     # CRUD + pagination + filtering
│       │   └── analytics/        # Raw SQL aggregation queries
│       └── utils/
│           ├── logger.js         # Winston logger
│           └── response.js       # Standard API response wrapper
└── frontend/
    ├── Dockerfile
    ├── nginx.conf                 # Serve static + proxy /api → backend
    ├── package.json
    └── src/
        ├── api/                  # Axios instance + all API call functions
        ├── app/                  # Redux store
        ├── features/             # Redux slices (auth, transactions, categories, analytics)
        ├── components/           # Reusable UI components + charts + layout
        ├── pages/                # Dashboard, Transactions, Login, Register
        └── routes/               # AppRouter + ProtectedRoute
```

---

## Getting Started

### Prerequisites

Only **Docker Desktop** is required.

- [Install Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Verify: `docker --version` and `docker-compose --version`

---

## Running with Docker

### 1. Clone the repository

```bash
git clone https://github.com/your-username/expense-tracker.git
cd expense-tracker
```

### 2. Verify the `.env` file exists at root

```bash
cat .env
```

If missing, create it:

```env
POSTGRES_DB=expense_tracker
POSTGRES_USER=expense_user
POSTGRES_PASSWORD=expense_pass_123
POSTGRES_HOST=db
POSTGRES_PORT=5432

JWT_SECRET=super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
BACKEND_PORT=5000
NODE_ENV=development

VITE_API_URL=/api
```

### 3. Start the application

```bash
docker-compose up --build
```

> First run takes 2–3 minutes to pull images and build. Subsequent runs are faster.

### 4. Open in browser

```
http://localhost:3000
```

### 5. Stop the application

```bash
# Stop (keeps DB data)
docker-compose down

# Stop + delete all data (full reset)
docker-compose down -v
```

---

### Docker Services

| Service  | Container         | Port       | Description                    |
|----------|-------------------|------------|--------------------------------|
| db       | expense_db        | 5432       | PostgreSQL 16                  |
| backend  | expense_backend   | 5000       | Node.js / Express API          |
| frontend | expense_frontend  | 3000 → 80  | React app served via Nginx     |

### Startup order

```
db starts
  ↓ healthcheck passes (pg_isready)
backend starts → connects to db
  ↓
frontend starts → Nginx serves React, proxies /api → backend
```

---

## Running Locally (Without Docker)

### PostgreSQL

Make sure PostgreSQL is running locally on port `5432` and run `db/init.sql` to create tables and seed data.

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env — set POSTGRES_HOST=localhost
node src/app.js
# API runs on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

Update `frontend/src/api/axios.js`:

```js
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});
```

---

## API Endpoints

### Auth

| Method | Endpoint             | Auth | Description        |
|--------|----------------------|------|--------------------|
| POST   | /api/auth/register   | No   | Register new user  |
| POST   | /api/auth/login      | No   | Login, returns JWT |
| GET    | /api/auth/me         | Yes  | Get current user   |

### Categories

| Method | Endpoint            | Auth | Description                        |
|--------|---------------------|------|------------------------------------|
| GET    | /api/categories     | Yes  | Get all (global + user's own)      |
| POST   | /api/categories     | Yes  | Create custom category             |
| DELETE | /api/categories/:id | Yes  | Delete user's own category         |

### Transactions

| Method | Endpoint               | Auth | Description                        |
|--------|------------------------|------|------------------------------------|
| GET    | /api/transactions      | Yes  | List with pagination + filters     |
| GET    | /api/transactions/:id  | Yes  | Get single transaction             |
| POST   | /api/transactions      | Yes  | Create transaction                 |
| PUT    | /api/transactions/:id  | Yes  | Update transaction                 |
| DELETE | /api/transactions/:id  | Yes  | Delete transaction                 |

**Query params for GET /api/transactions:**

```
?page=1&limit=10&type=expense&categoryId=3&startDate=2024-01-01&endDate=2024-01-31
```

### Analytics

| Method | Endpoint                    | Auth | Description                        |
|--------|-----------------------------|------|------------------------------------|
| GET    | /api/analytics/summary      | Yes  | Current month income/expense/balance |
| GET    | /api/analytics/by-category  | Yes  | SQL GROUP BY category (month/year) |
| GET    | /api/analytics/trend        | Yes  | Last 6 months bar chart data       |
| GET    | /api/analytics/recent       | Yes  | Recent 5 transactions with JOIN    |

---

## Test Credentials

Register a new account on the app, or use these after seeding:

```
Email:    test@example.com
Password: test123
```

> Or simply register a new account on the Register page — it logs you in automatically.

---

## Environment Variables

### Root `.env`

| Variable          | Description                        | Default                    |
|-------------------|------------------------------------|----------------------------|
| POSTGRES_DB       | Database name                      | expense_tracker            |
| POSTGRES_USER     | Database user                      | expense_user               |
| POSTGRES_PASSWORD | Database password                  | expense_pass_123           |
| POSTGRES_HOST     | DB host (use `db` for Docker)      | db                         |
| POSTGRES_PORT     | DB port                            | 5432                       |
| JWT_SECRET        | Secret for signing JWTs            | change_in_production       |
| JWT_EXPIRES_IN    | JWT expiry duration                | 7d                         |
| BACKEND_PORT      | Backend server port                | 5000                       |
| NODE_ENV          | Environment                        | development                |

---

## Features

- ✅ JWT authentication (register, login, protected routes)
- ✅ Password hashing with bcryptjs (10 salt rounds)
- ✅ Full CRUD for transactions (income + expense)
- ✅ Global seeded categories + custom user categories
- ✅ Dashboard with monthly summary cards (balance, income, expense)
- ✅ Expense breakdown pie chart by category (Recharts)
- ✅ 6-month income vs expense bar chart (Recharts)
- ✅ Recent transactions list on dashboard
- ✅ Transactions page with pagination (page-based)
- ✅ Filtering by type, category, date range
- ✅ SQL aggregation via raw JOIN + GROUP BY (no JS math)
- ✅ Centralized error handling middleware
- ✅ Rate limiting (100 req/15min global, 10 req/15min on auth)
- ✅ Helmet for secure HTTP headers
- ✅ Multi-stage Docker builds (small image sizes)
- ✅ DB healthcheck — backend waits for Postgres to be ready
- ✅ Auto schema + seed on first Docker startup