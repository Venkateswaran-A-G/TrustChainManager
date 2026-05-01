# Workspace

## Overview

pnpm workspace monorepo using TypeScript (Node.js artifacts) plus a standalone Django/Python application (TrustChain).

## Node.js Workspace Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Node.js Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

---

## TrustChain — Django REST API (`trustchain/`)

Government fund disbursement security platform preventing ghost beneficiaries and duplicate claims.

### TrustChain Stack

- **Framework**: Django 4.2 + Django REST Framework
- **Database**: PostgreSQL (Replit managed DB, shared)
- **AI**: Scikit-learn Isolation Forest anomaly detection
- **Blockchain**: Web3.py Polygon network anchoring
- **Auth**: JWT (djangorestframework-simplejwt) + RBAC
- **Python**: 3.12

### TrustChain Structure

```
trustchain/
├── manage.py
├── requirements.txt
├── trustchain_project/   # Django settings, URLs, WSGI
├── core/                 # Transaction model (hash-chain), views, serializers, permissions
├── ai_service/           # Isolation Forest anomaly detector + risk scorer
├── blockchain/           # Polygon anchor + batch processor
├── middleware/           # Audit logger + rate limiter
└── tests/                # 11 unit + integration tests
```

### TrustChain Key Commands

```bash
cd trustchain
python manage.py makemigrations
python manage.py migrate
python manage.py setup_roles     # creates Admin/Auditor groups + default users
python manage.py runserver 0.0.0.0:8000
python manage.py test tests      # run all 11 tests
```

### Default Users (after setup_roles)

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Admin (superuser) |
| auditor | auditor123 | Auditor |

### API Endpoints (running on port 8000)

- `POST /api/token/` — get JWT
- `POST /api/transactions/` — create transaction (Admin only)
- `GET /api/transactions/` — list (Auditor+)
- `GET /api/transactions/verify_chain/` — full chain integrity check
- `GET /api/transactions/flagged_transactions/` — high-risk transactions
- `POST /api/transactions/{id}/approve/` — approve (Admin)
- `GET /api/stats/` — chain statistics (Auditor)
- `GET /api/public/transactions/` — public approved transactions
- `GET /api/disburse/` — all transactions with risk data (Authenticated)
- `GET /api/transactions/{id}/explain/` — SHAP-style AI risk explanation (Authenticated)
- `POST /api/blockchain/anchor/trigger/` — manual Polygon anchor (Admin)
- `GET /api/blockchain/anchor/status/` — anchor status

### Workflow

- **TrustChain API** — `cd trustchain && python manage.py runserver 0.0.0.0:8000`

See `pnpm-workspace` skill for Node.js workspace structure, TypeScript setup, and package details.
