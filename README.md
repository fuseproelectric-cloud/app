# Field Service — Electrical Inspection SaaS

A full-stack **Field Service Management (FSM)** platform for electrical inspection companies. Manages the full lifecycle from work order creation to client-ready inspection reports.

## Overview

The platform serves three user roles:

| Role | Description |
|------|-------------|
| **Admin / Dispatcher** | Creates work orders, assigns inspectors, monitors dashboard |
| **Inspector** | Mobile PWA — conducts inspections offline, captures photos, marks pass/fail/repair |
| **Client** | Views shareable PDF inspection report via secure token link |

Key features:
- Work order management with scheduling and priority
- Dynamic house configuration builder (floors, rooms, electrical panels, HVAC)
- Inspection checklists auto-generated from house config (NEC code references)
- Photo + voice note capture per check item
- Automated scoring (pass %, fail count, repair count)
- PDF report generation (Puppeteer)
- Repair cost estimate builder
- **Offline-capable PWA** (IndexedDB via Dexie, background sync)
- Email notifications (Resend)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, standalone output) |
| API | tRPC v11 |
| Database | PostgreSQL 16 + Prisma ORM |
| Auth | NextAuth v5 (Auth.js) |
| Storage | MinIO (S3-compatible) |
| Cache | Redis 7 |
| PDF | Puppeteer |
| Email | Resend |
| UI | Tailwind CSS v4 + shadcn/ui + Radix UI |
| State | Zustand + TanStack React Query |
| Offline | Dexie (IndexedDB) + Service Worker |
| Container | Docker + Docker Compose |
| Reverse proxy | Nginx + Certbot (Let's Encrypt) |

---

## Project Structure

```
field-service/
├── app/                        # Next.js application
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   ├── migrations/         # Migration history
│   │   └── seed.ts             # Initial seed data
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/         # Login page
│   │   │   ├── (dispatcher)/   # Dispatcher portal (dashboard, work orders, settings)
│   │   │   ├── (inspector)/    # Inspector PWA (jobs, inspections, zones)
│   │   │   ├── (client)/       # Client report viewer (token-based)
│   │   │   └── api/            # tRPC handler, NextAuth, PDF, upload routes
│   │   ├── components/
│   │   │   ├── dispatcher/     # Work order cards, forms, assignment UI
│   │   │   ├── inspector/      # Check items, photo capture, offline indicator
│   │   │   └── ui/             # shadcn/ui base components
│   │   ├── server/
│   │   │   ├── trpc/           # tRPC routers (workOrder, inspection, zone, etc.)
│   │   │   └── services/       # PDF, email, house builder, scoring
│   │   ├── hooks/              # useCamera, useOffline, useSync
│   │   ├── lib/
│   │   │   ├── auth.ts         # NextAuth config
│   │   │   ├── offline/        # IndexedDB + sync queue
│   │   │   └── storage.ts      # MinIO client
│   │   └── stores/             # Zustand inspection store
│   ├── Dockerfile
│   └── package.json
├── nginx/
│   └── nginx.conf              # Reverse proxy + SSL config
├── scripts/
│   ├── setup-vps.sh            # VPS bootstrap (Docker, Certbot)
│   └── deploy.sh               # Deploy + migrate + optional seed
├── docker-compose.yml          # Full stack (app, postgres, minio, redis, nginx)
├── .env.example                # Root environment template
└── README.md
```

---

## Getting Started

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local development)
- npm

### 1. Clone & configure environment

```bash
git clone https://github.com/USERNAME/field-service.git
cd field-service

# Root environment (Docker services)
cp .env.example .env

# App environment (Next.js)
cp app/.env.example app/.env
```

Edit both `.env` files with your values (see [Environment Variables](#environment-variables)).

### 2. Run with Docker (production)

```bash
docker-compose up -d
```

On first deploy, run migrations and seed:

```bash
docker-compose exec app npx prisma migrate deploy
docker-compose exec app npx ts-node prisma/seed.ts
```

### 3. Local development

```bash
cd app
npm install
npm run db:generate    # generate Prisma client
npm run db:migrate     # run migrations
npm run db:seed        # optional seed
npm run dev            # start dev server at http://localhost:3000
```

---

## Environment Variables

### Root `.env` (Docker Compose)

| Variable | Description |
|----------|-------------|
| `DB_PASSWORD` | PostgreSQL password |
| `MINIO_ACCESS_KEY` | MinIO access key |
| `MINIO_SECRET_KEY` | MinIO secret key |
| `APP_URL` | Public application URL (e.g. `https://your-domain.com`) |
| `NEXTAUTH_SECRET` | Auth secret — generate with `openssl rand -base64 32` |
| `RESEND_API_KEY` | Resend email API key |
| `NODE_ENV` | `production` |

### App `app/.env`

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Full PostgreSQL connection string |
| `MINIO_ENDPOINT` | MinIO host (e.g. `localhost` or container name) |
| `MINIO_PORT` | MinIO port (default `9000`) |
| `MINIO_ACCESS_KEY` | MinIO access key |
| `MINIO_SECRET_KEY` | MinIO secret key |
| `REDIS_URL` | Redis connection URL |
| `AUTH_SECRET` | Same value as `NEXTAUTH_SECRET` |
| `NEXTAUTH_SECRET` | Auth secret |
| `NEXTAUTH_URL` | Public app URL |
| `APP_URL` | Public app URL |
| `AUTH_TRUST_HOST` | Set `true` behind a reverse proxy |
| `RESEND_API_KEY` | Resend API key |
| `NODE_ENV` | `production` |

Generate secrets:

```bash
openssl rand -base64 32
```

---

## Run Commands

```bash
# Development
npm run dev

# Build
npm run build

# Production start
npm run start

# Database
npm run db:generate     # generate Prisma client
npm run db:migrate      # create/apply migrations (dev)
npm run db:push         # push schema without migration (prototyping)
npm run db:seed         # seed initial data
```

---

## Default Credentials (after seed)

> Change these immediately in production.

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@example.com` | `Admin1234!` |
| Dispatcher | `dispatch@example.com` | `Dispatch1234!` |
| Inspector | `inspector@example.com` | `Inspector1234!` |

---

## Deployment

### VPS (first time)

```bash
# 1. Bootstrap VPS (installs Docker, Certbot)
bash scripts/setup-vps.sh

# 2. Copy project to server, configure .env files

# 3. Deploy (builds, starts all services, runs migrations)
bash scripts/deploy.sh

# With initial seed:
bash scripts/deploy.sh --seed
```

---

## License

MIT
