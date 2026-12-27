# RWA Tokenization Service

Backend infrastructure for **real-world asset (RWA) issuance**, **investor management**, and **compliance-gated token workflows**.

The service models a transfer-agent style platform (aligned with permissioned security-token patterns such as ERC-3643): issuers register assets and offerings, investors complete KYC/accreditation, subscriptions are eligibility-checked, tokens are minted against allocated subscriptions, and secondary transfers pass a compliance engine before settlement.

For technical support, questions, or collaboration opportunities, feel free to contact me at [gmail: blacksnowfall20002000@gmail.com, telegram: https://t.me/topBtek].

## Stack

| Layer | Choice |
| --- | --- |
| Runtime | Node.js 20+ / TypeScript |
| Framework | NestJS 11 |
| Database | PostgreSQL 16 + TypeORM |
| Queue / cache | Redis 7 + BullMQ |
| Auth | JWT access + refresh, RBAC |
| API docs | OpenAPI via Swagger (`/api/v1/docs`) |
| Money | `decimal.js` (no floating-point balances) |

## Domain model

```
Issuer ──► Asset ──► Offering ──► TokenClass
                       │              │
                       ▼              ▼
Investor ── KYC ──► Subscription ──► Holding
                       │              │
                       ▼              ▼
              ComplianceCheck     TransferRequest
```

### Roles

- `admin` — platform operations
- `issuer` — asset and offering lifecycle, minting, allocation
- `compliance_officer` — KYC review, offering open, transfer approve/reject
- `investor` — subscribe, view own holdings

### Core workflows

1. **Onboarding** — register investor → submit KYC case → automated screening queue → officer review → accreditation.
2. **Issuance** — register RWA → valuation → compliance approval → create offering + rules → open subscription window.
3. **Primary sale** — investor subscribes → eligibility engine (KYC, sanctions, jurisdiction, ticket size, accreditation, investor cap) → approve → fund → allocate → mint into a lockup-aware holding.
4. **Secondary transfer** — request transfer → engine checks lockup, pause flag, KYC of both parties, sanctions, jurisdiction → settle cap table (on-chain adapter is stubbed).

## Project layout

```
src/
  main.ts                 bootstrap, helmet, swagger, validation
  app.module.ts
  config/                 env mapping
  common/                 enums, guards, filters, money utils
  database/entities/      TypeORM models
  modules/
    auth/  investors/  kyc/  wallets/
    assets/  offerings/  subscriptions/
    tokens/  transfers/  compliance/
    documents/  audit/  webhooks/  health/
scripts/seed.ts           demo issuer, investor, asset, offering
```

## API surface

All routes are prefixed with `/api/v1`. Interactive docs: `http://localhost:3000/api/v1/docs`.

| Area | Examples |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me` |
| Investors | `GET/POST /investors`, `PATCH /investors/:id` |
| KYC | `POST /kyc/cases`, `POST /kyc/cases/:id/review` |
| Assets | `POST /assets`, `POST /assets/:id/approve`, `POST /assets/:id/valuations` |
| Offerings | `POST /offerings`, `POST /offerings/:id/rules`, `POST /offerings/:id/open` |
| Subscriptions | `POST /subscriptions`, `.../approve`, `.../fund`, `.../allocate` |
| Tokens | `POST /tokens`, `POST /tokens/:id/mint`, `GET /tokens/:id/cap-table` |
| Transfers | `POST /transfers`, `.../approve`, `.../settle` |
| Compliance | `GET /compliance/checks` |
| Audit | `GET /audit-logs` |
| Health | `GET /health`, `GET /health/info` |

## Local setup

Dependencies are **not** installed in this repository snapshot. After you clone:

```bash
cp .env.example .env
docker compose up -d postgres redis
npm install
npm run start:dev
```

Optional demo data:

```bash
npm run seed
```

Seed accounts (override in `.env`):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@rwa.local` | `ChangeMeAdmin!23` |
| Compliance | `compliance@rwa.local` | `ChangeMeComp!23` |
| Issuer | `issuer@rwa.local` | `ChangeMeIssuer!23` |
| Investor | `investor@rwa.local` | `ChangeMeInvestor!23` |

`DATABASE_SYNC=true` is intended for local development. For Docker/production, set it to `false` and generate migrations:

```bash
npm run migration:generate -- src/database/migrations/InitSchema
npm run migration:run
```

## Tests

```bash
npm test          # unit tests (money + compliance engine)
npm run test:e2e  # requires a running Postgres matching .env
```

## Compliance engine

`ComplianceEngine` is data-driven. Built-in checks:

- KYC approved
- sanctions / PEP flags
- offering status and subscription window
- accredited-only + expiry
- allow/deny jurisdiction lists
- min/max ticket
- investor cap
- lockup on holdings
- global transfer-agent pause

Offering-specific `OfferingRule` rows extend the same engine without code changes.

On-chain settlement, custody (Fireblocks/Anchorage), and third-party KYC (Sumsub, Persona) are **adapter stubs** via `CHAIN_*`, `CUSTODY_PROVIDER`, and `DEFAULT_KYC_PROVIDER`. Swap implementations in the token mint/settle and KYC screening paths when those vendors are wired.

## Configuration

See `.env.example` for every variable. Required for boot:

- `DATABASE_*`
- `REDIS_*`
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`

## Contact Information

- Gmail: blacksnowfall20002000@gmail.com
- Telegram: https://t.me/topBtek
