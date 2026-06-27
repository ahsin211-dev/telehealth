# Telehealth Platform

A production-ready telehealth operating system with patient onboarding, provider workflows, pharmacy fulfillment, payments, subscriptions, admin operations, compliance, and integration-ready architecture for physician networks and pharmacy APIs.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Next.js Frontend                          │
│  Patient App │ Provider Portal │ Admin Dashboard │ Marketing    │
└──────────────────────────┬──────────────────────────────────────┘
                           │ REST API
┌──────────────────────────▼──────────────────────────────────────┐
│                     NestJS API (TypeScript)                        │
│  Auth │ Patients │ Intake │ Eligibility │ Consents │ Providers  │
│  Consultations │ Prescriptions │ Orders │ Payments │ Webhooks   │
└──────┬──────────────┬──────────────┬──────────────┬───────────────┘
       │              │              │              │
  PostgreSQL       Redis/BullMQ    S3/MinIO    Integration Adapters
  (PHI data)       (jobs/queues)   (files)     (Provider/Pharmacy/Payment)
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React, TypeScript, Tailwind CSS |
| Backend | NestJS, Node.js, TypeScript |
| Database | PostgreSQL + TypeORM |
| Cache/Queues | Redis + BullMQ |
| Auth | JWT + refresh tokens, RBAC |
| Payments | Stripe, Authorize.net, NMI, Frame-ready adapters |
| Storage | S3-compatible (MinIO for local dev) |
| Deployment | Docker, GitHub Actions CI/CD |

## Monorepo Structure

```
telehealth-platform/
├── apps/
│   ├── api/          # NestJS backend
│   └── web/          # Next.js frontend
├── packages/
│   └── shared/       # Shared types, enums, Zod schemas
├── docker-compose.yml
└── .github/workflows/ci.yml
```

## Quick Start

### Prerequisites

- Node.js 20+
- Docker & Docker Compose (for local infrastructure)

### 1. Start infrastructure

```bash
docker compose up -d postgres redis minio
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

### 4. Start development servers

```bash
# Terminal 1 - API
npm run dev -w @telehealth/api

# Terminal 2 - Web
npm run dev -w @telehealth/web
```

- **Patient/Marketing**: http://localhost:3000
- **API**: http://localhost:3001
- **Swagger Docs**: http://localhost:3001/api/docs

### 5. Seed database

```bash
npm run db:seed
```

Default admin credentials: `admin@telehealth.local` / `Admin123!`

## Healthcare Workflow

1. Patient registers and completes onboarding
2. Patient submits medical intake form
3. Patient completes eligibility questionnaire
4. Patient signs required consent forms (immutable records)
5. System creates patient chart and routes to provider network
6. Provider reviews intake and conducts consultation
7. Provider approves/rejects prescription
8. Prescription submitted to pharmacy adapter
9. Pharmacy sends fulfillment status via webhooks
10. Patient receives order/shipping updates
11. Subscription/payment events update account state
12. Admin monitors full lifecycle from dashboard

## Security & Compliance

- **RBAC**: Patients access own records; providers access assigned patients only; admin role-limited
- **Audit logging**: Every PHI access is logged with user, action, resource, IP, timestamp
- **Immutable consents**: Signed consent records cannot be modified
- **Status history**: Order and prescription status changes tracked
- **Encryption**: AES-256-GCM for sensitive data at rest
- **Webhook security**: Signature verification and idempotency keys
- **No PHI in logs**: Sensitive fields redacted from log output
- **Rate limiting**: 100 requests/minute per IP
- **Request validation**: class-validator DTOs + Zod schemas

## Integration Adapters

### Provider Networks
MDI Health, OpenLoop, Wheel, SteadyMD, Healthie, Beluga Health

```typescript
interface ProviderNetworkAdapter {
  createPatient()
  submitIntake()
  assignProvider()
  createConsultation()
  submitClinicalDocumentation()
  getConsultationStatus()
  handleProviderWebhook()
  syncProviderStatus()
}
```

### Pharmacies
Empower, Hallandale, APS, Red Rock, Truepill, Capsule, Alto

```typescript
interface PharmacyAdapter {
  submitPrescription()
  getOrderStatus()
  cancelOrder()
  syncInventory()
  handlePharmacyWebhook()
  getShippingStatus()
}
```

### Payments
Stripe, Authorize.net, NMI, Easy Pay Direct, Frame

```typescript
interface PaymentAdapter {
  createSubscription()
  processPayment()
  refundPayment()
  handleWebhook()
  verifyWebhookSignature()
}
```

## API Modules

| Module | Endpoints | Description |
|--------|-----------|-------------|
| `/auth` | register, login, refresh, logout | JWT authentication |
| `/patients` | CRUD, onboarding status | Patient management |
| `/intake` | forms, submit | Medical intake |
| `/eligibility` | questionnaire, submit | Eligibility screening |
| `/consents` | forms, sign | Consent management |
| `/providers` | assignments, queue | Provider workflow |
| `/consultations` | create, review, approve | Clinical consultations |
| `/prescriptions` | create, approve, submit | Prescription lifecycle |
| `/orders` | status, tracking | Pharmacy orders |
| `/payments` | process, refund | Payment processing |
| `/subscriptions` | create, cancel | Recurring billing |
| `/messages` | send, threads | Secure messaging |
| `/webhooks` | provider, pharmacy, payment | Webhook receivers |
| `/admin` | dashboard, management | Admin operations |
| `/reports` | analytics | Reporting |
| `/audit` | logs | Compliance audit trail |

## Testing

```bash
# Run all tests
npm run test -w @telehealth/api

# Test coverage
npm run test:cov -w @telehealth/api
```

Tests cover: auth, RBAC permissions, payment processing, webhook idempotency.

## Docker Deployment

```bash
# Full stack
docker compose up --build

# API only
docker build -f apps/api/Dockerfile -t telehealth-api .
docker run -p 3001:3001 --env-file .env telehealth-api
```

## CI/CD

GitHub Actions workflow runs on push/PR:
1. Install dependencies
2. Build shared package
3. Lint and build API
4. Run API tests (with Postgres + Redis services)
5. Build web frontend
6. Docker image builds on push to main

## Environment Variables

See `.env.example` for all configuration options including:
- Database, Redis, JWT secrets
- S3 storage credentials
- Stripe API keys
- Encryption key

## License

Proprietary - All rights reserved.
