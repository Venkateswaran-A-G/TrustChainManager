# Threat Model

## Project Overview

This repository contains two main application surfaces: a Django REST API in `trustchain/` with a separate Vite/vanilla-JS dashboard in `web_ui/`, and a mostly scaffolded pnpm/TypeScript monorepo under `Trustchain/`. The production-relevant security surface is primarily the Django API plus the `web_ui` client that authenticates with JWTs and renders transaction, beneficiary, and audit data. The mockup sandbox under `Trustchain/artifacts/mockup-sandbox/` is development-only and should be ignored unless production reachability is demonstrated.

Assumptions for future scans: only production-reachable issues should be reported; mockup sandbox is never deployed to production; platform TLS is provided automatically; `NODE_ENV=production` can be assumed for the Node artifacts, but Django security must not rely on that assumption.

## Assets

- **User accounts and roles** — Django users, admin/auditor role assignments, JWT access and refresh tokens. Compromise allows impersonation and privileged API use.
- **Government disbursement records** — beneficiary names/IDs, scheme names, amounts, approval status, hashes, risk metadata, and blockchain anchor references. Exposure impacts privacy and operational integrity.
- **Integrity metadata** — `ledger_hash`, `previous_hash`, `block_height`, anomaly flags, and blockchain anchor state. Tampering undermines the system’s core trust claims.
- **Application secrets** — Django `SECRET_KEY`, database URL, blockchain wallet private key, and any JWT signing material derived from the Django secret.
- **Operational audit data** — API request/response logs, IP addresses, usernames, and user agents. Useful for security monitoring but also sensitive if overexposed.

## Trust Boundaries

- **Browser to Django API** — `web_ui/` and any API client send untrusted input to `/api/*`. All authentication, authorization, validation, and output encoding must be enforced server-side.
- **Authenticated user to privileged role boundary** — Admin and Auditor functions must be separated from generic authenticated access. Analytics and transaction detail endpoints must not leak privileged data to low-privilege users.
- **Django API to PostgreSQL** — the API has broad database access and must prevent unauthorized reads/writes and maintain transaction integrity.
- **Django API to blockchain RPC** — `trustchain/blockchain/` sends anchored data and uses a private key when configured. Secret leakage or unauthorized trigger paths would affect integrity and funds.
- **Internal/development to production boundary** — `Trustchain/artifacts/mockup-sandbox/`, seeded demo accounts, setup commands, and insecure defaults are acceptable only for local/demo use and must not become production defaults.

## Scan Anchors

- **Production entry points:** `trustchain/trustchain_project/urls.py`, `trustchain/core/views.py`, `trustchain/blockchain/views.py`, `trustchain/trustchain_project/settings.py`, `web_ui/src/main.js`, `web_ui/src/api.js`.
- **Highest-risk code areas:** auth/bootstrap config in `trustchain/trustchain_project/settings.py` and `trustchain/core/management/commands/setup_roles.py`; authorization-sensitive API views in `trustchain/core/views.py` especially `/api/disburse/` and `/api/transactions/{id}/explain/`; client rendering/token handling in `web_ui/src/pages/*.js` and `web_ui/src/main.js`.
- **Public vs authenticated vs admin surfaces:** public `api/public/transactions/`; authenticated `api/me/`, `api/disburse/`, `api/transactions/{id}/explain/`; auditor/admin transaction listing and stats; admin create/approve/reject/blockchain trigger endpoints.
- **Usually dev-only / lower-priority areas:** `Trustchain/artifacts/mockup-sandbox/`, scaffolded `Trustchain/artifacts/api-server/` health endpoint, and the mostly empty Drizzle schema unless production use is proven.

## Threat Categories

### Spoofing

The application uses JWTs via `djangorestframework-simplejwt`, so the secrecy and unpredictability of the Django signing secret are critical. All protected endpoints must require valid JWTs signed with a strong, deployment-specific secret, and bootstrap flows must not leave shared default accounts or predictable credentials in place.

### Tampering

The product’s value depends on transaction and chain integrity. Only properly authorized admins should be able to create or approve transactions, and integrity fields (`ledger_hash`, `previous_hash`, `block_height`, anchor state) must never be client-controlled. Any derived totals, risk flags, or chain-verification results must be computed server-side.

### Information Disclosure

This project stores sensitive beneficiary and disbursement data. Responses must be scoped to the minimum data needed for the caller’s role, and authenticated-but-low-privilege users must not gain broad read access to the full ledger, risk analytics, or hashed personal identifiers. Error handling and logging must avoid exposing secrets or internals.

### Denial of Service

Public and authenticated API endpoints should remain protected against enumeration and abuse. The system must maintain effective request throttling, avoid unbounded expensive queries or chain-verification abuse, and keep external blockchain/RPC interactions from blocking the application excessively.

### Elevation of Privilege

The main privilege boundary is between generic authenticated users, auditors, and admins. Every endpoint that reads sensitive transaction data or performs state changes must enforce the intended role server-side, and the frontend must be treated as untrusted. Security-critical deployment settings must fail closed so a missing environment variable cannot silently degrade into token forgery, debug exposure, or cross-origin overexposure.