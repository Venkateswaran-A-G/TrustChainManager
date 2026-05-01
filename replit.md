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

### Workflows

- **TrustChain API** — `cd trustchain && python manage.py runserver 0.0.0.0:8000` (port 8000)
- **TrustChain Web UI** — `cd web_ui && npm run dev` (port 3000, proxies /api → port 8000)

## TrustChain Web UI (`web_ui/`)

Complete multi-page SPA built with Vite + vanilla JS, faithful to Stitch-designed pages.

### Frontend Stack
- **Build**: Vite 5 (dev server + HMR)
- **Styling**: Tailwind CSS CDN + custom CSS variables for dark/light theming
- **Icons**: Material Symbols Outlined
- **Fonts**: Manrope (Google Fonts)
- **Auth**: JWT stored in localStorage (`tc_jwt`)
- **Routing**: Hash-based client-side routing (#home, #ledger, #audit, #admin, #settings)

### Pages
| Page | Hash | Description |
|------|------|-------------|
| Overview | `#home` | Stats cards, fund distribution chart, recent transactions, chain status |
| Ledger Explorer | `#ledger` | Full transaction table with search/filter, clickable rows with AI explain |
| Risk Audit | `#audit` | Flagged transactions, chain integrity banner, AI risk breakdown |
| Admin Portal | `#admin` | New disbursement form, approval queue, network topology |
| Settings | `#settings` | Dark/light toggle, notifications, profile, JWT copy |

### Theme System
- Default: **Dark mode** (peach/rose primary `#FFB7C5`, mint secondary `#4de082`, navy background)
- Toggle in topbar or Settings page switches between dark/light
- CSS variables in `src/styles.css` define both palettes; `html.dark` activates dark vars

### API Proxy
Vite dev server proxies `/api/*` → `http://localhost:8000` (Django). No CORS config needed.

See `pnpm-workspace` skill for Node.js workspace structure, TypeScript setup, and package details.
