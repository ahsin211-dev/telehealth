# Telehealth Platform

A production-ready telehealth operating system supporting patient onboarding, provider workflows, pharmacy fulfillment, payments, subscriptions, admin operations, compliance, and future integrations with physician networks and pharmacy APIs.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Next.js Frontend                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐  │
│  │ Patient  │  │ Provider │  │  Admin   │  │   Marketing  │  │
│  │  Portal  │  │  Portal  │  │Dashboard │  │    Website   │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └──────────────┘  │
└───────┼──────────────┼─────────────┼────────────────────────────┘
        │              │             │
        └──────────────┼─────────────┘
                       │ REST API (JWT + RBAC)
┌──────────────────────┼──────────────────────────────────────────┐
│                 NestJS Backend API                                 │
│  ┌─────────┐ ┌──────────┐ ┌───────────┐ ┌─────────────────────┐ │
│  │  Auth   │ │ Patients │ │ Providers │ │ Consultations/Rx    │ │
│  └─────────┘ └──────────┘ └───────────┘ └─────────────────────┘ │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │              Integration Adapter Layer                       │  │
│  │  Provider Networks │ Pharmacies │ Payment Processors        │  │
│  └─────────────────────────────────────────────────────────────┘  │
│  ┌──────────┐ ┌──────────┐ ┌───────────┐ ┌──────────────────┐  │
│  │  Audit   │ │ Webhooks │ │ BullMQ    │ │  Notifications   │  │
│  └──────────┘ └──────────┘ └───────────┘ └──────────────────┘  │
└──────────────────────┬────────────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
   PostgreSQL        Redis         S3/MinIO
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React, TypeScript, Tailwind CSS |
| Backend | NestJS, Node.js, TypeScript |
| Database | PostgreSQL with TypeORM |
| Cache/Queues | Redis + BullMQ |
| Auth | JWT + refresh tokens, RBAC |
| Payments | Stripe / Authorize.net / NMI (adapter pattern) |
| Storage | S3-compatible encrypted storage |
| Deployment | Docker + GitHub Actions CI/CD |

## Monorepo Structure

```
telehealth-platform/
├── apps/
│   ├── api/          # NestJS backend
│   └── web/          # Next.js frontend
├── packages/
│   └── shared/       # Shared types, validation schemas
├── docker-compose.yml
├── Dockerfile
└── .github/workflows/ci.yml
```

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker & Docker Compose (for full stack)

### Development Setup

```bash
# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Start infrastructure (PostgreSQL, Redis, MinIO, MailHog)
docker compose up postgres redis minio mailhog -d

# Build shared package
pnpm --filter @telehealth/shared build

# Seed database with demo data
pnpm db:seed

# Start development servers
pnpm dev
```

- **Patient Portal**: http://localhost:3000/patient/login
- **Provider Portal**: http://localhost:3000/provider/login
- **Admin Dashboard**: http://localhost:3000/admin/login
- **API**: http://localhost:3001/api/v1

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@telehealth.local | Admin123!@# |
| Provider | provider@telehealth.local | Provider123!@# |
| Patient | patient@telehealth.local | Patient123!@# |

### Docker (Full Stack)

```bash
docker compose up --build
```

## Patient Workflow

1. Patient registers and logs in
2. Completes onboarding (address, emergency contact)
3. Fills medical intake form
4. Completes eligibility questionnaire
5. Signs required consent forms
6. System creates patient chart and routes to provider network
7. Provider reviews intake and conducts consultation
8. Provider approves/rejects prescription
9. Prescription submitted to pharmacy
10. Patient receives order/shipping updates
11. Subscription/payment events update account state

## API Modules

| Endpoint | Description |
|----------|-------------|
| `/api/v1/auth` | Registration, login, token refresh |
| `/api/v1/patients` | Patient profile, onboarding, dashboard |
| `/api/v1/intake` | Medical intake forms |
| `/api/v1/eligibility` | Eligibility questionnaires |
| `/api/v1/consents` | Consent management |
| `/api/v1/providers` | Provider portal operations |
| `/api/v1/consultations` | Consultation workflow |
| `/api/v1/prescriptions` | Prescription lifecycle |
| `/api/v1/appointments` | Scheduling |
| `/api/v1/payments` | Payments and subscriptions |
| `/api/v1/messages` | Secure messaging |
| `/api/v1/webhooks` | Integration webhooks |
| `/api/v1/admin` | Admin operations |
| `/api/v1/reports` | Analytics and compliance |

## Security & Compliance

- **RBAC**: Role-based access (patient, provider, admin, support)
- **PHI Protection**: Patients access only their records; providers only assigned patients
- **Audit Logging**: Every PHI access is logged with user, resource, timestamp, IP
- **Encryption**: AES-256-GCM for sensitive fields at rest
- **Consent Immutability**: Signed consents are hashed and cannot be modified
- **Status History**: All status changes tracked with timestamps
- **Webhook Idempotency**: Duplicate webhook events are rejected
- **Rate Limiting**: 100 requests/minute per IP
- **No PHI in Logs**: Sensitive metadata is redacted
- **PCI-Safe Payments**: Tokenized payment design, no card data stored

## Integration Adapters

### Provider Networks
MDI Health, OpenLoop, Wheel, SteadyMD, Healthie, Beluga Health

### Pharmacies
Empower, Hallandale, APS, Red Rock, Truepill, Capsule, Alto

### Payment Processors
Stripe, Authorize.net, NMI, Easy Pay Direct

Each integration uses the adapter pattern with a common interface, making it straightforward to add new providers.

## Testing

```bash
# Run all tests
pnpm test

# API tests only
pnpm --filter @telehealth/api test

# With coverage
pnpm --filter @telehealth/api test:cov
```

## License

Proprietary - All rights reserved.
