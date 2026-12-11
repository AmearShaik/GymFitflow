# FitFlow Enterprise Backend (Phase 1 Foundation)

Multi-Tenant Gym Management SaaS & Fitness Ecosystem Backend built with **NestJS**, **TypeScript**, **PostgreSQL**, **Prisma ORM**, **Redis**, and **Docker**.

## Phase 1 Implemented Capabilities

- **Modular NestJS Foundation**: Global `api/v1` prefix, `helmet`, `compression`, `cookie-parser`, CORS, `@nestjs/throttler` rate limiting, and graceful shutdown hooks.
- **Configuration & Validation**: Strict startup env validation (`src/config/env.validation.ts`) + global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`).
- **Centralized Logging**: Structured request logging via `nestjs-pino` with `x-request-id` correlation and automatic secret redaction (`authorization`, `cookie`, `password`, `refreshToken`, `otp`).
- **Standardized API Envelopes & Exception Handling**:
  - Success: `{ success: true, message, data, meta }`
  - Error: `{ success: false, message, error: { code, details } }` (maps Prisma `P2002`/`P2025` cleanly without leaking SQL or stack traces).
- **OpenAPI / Swagger**: Interactive API docs at `/api/v1/docs` and JSON schema at `/api/v1/docs-json`.
- **Health Checks**:
  - `GET /api/v1/health/live` — Liveness probe.
  - `GET /api/v1/health/ready` — Readiness probe verifying PostgreSQL (`SELECT 1`) and Redis (`PING`).
- **Phase 1 Database Schema & Seed**:
  - `saas_plans`, `tenants`, `tenant_settings`, `tenant_subscriptions`, `branches`, `branch_settings`
  - `users`, `user_sessions`, `otp_verifications`, `roles`, `permissions`, `role_permissions`, `user_role_assignments`, `audit_logs`
  - Argon2id password hashing in `prisma/seed.ts`

## Local Setup & Execution

```powershell
# 1. Start PostgreSQL and Redis via Docker Compose
cd backend
docker compose up -d postgres redis

# 2. Apply Prisma migrations and seed development data
npx prisma migrate deploy
npx prisma db seed

# 3. Start the API in watch mode
npm run start:dev
```

Swagger Docs: `http://localhost:4000/api/v1/docs`  
Health Check: `http://localhost:4000/api/v1/health/live`
