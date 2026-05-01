# TrustChain — Intelligence-Driven Governance Platform

## Overview

TrustChain is a production-ready Django REST API for securing government fund disbursements using:

- **Hash-Chain Ledger**: Tamper-proof PostgreSQL database with SHA-256 block linking
- **AI Anomaly Detection**: Isolation Forest ML model for real-time risk scoring
- **Blockchain Anchoring**: Polygon network integration for immutable audit trails
- **RBAC**: Role-based access control (Admin, Auditor, Public)

## Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your settings
```

### 3. Database Setup
```bash
python manage.py makemigrations
python manage.py migrate
python manage.py setup_roles
python manage.py createsuperuser
```

> **Note:** `setup_roles` only creates the Admin and Auditor permission groups — it does **not** create any user accounts. Use `createsuperuser` to create an admin account with a strong, unique password, then assign the user to the appropriate group via the Django admin.

### 4. Run Server
```bash
python manage.py runserver 0.0.0.0:8000
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/token/` | Get JWT token |
| POST | `/api/token/refresh/` | Refresh token |
| POST | `/api/token/verify/` | Verify token |

### Transactions (Admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/transactions/` | Create transaction |
| GET | `/api/transactions/` | List all transactions |
| GET | `/api/transactions/{id}/` | Get transaction details |
| POST | `/api/transactions/{id}/approve/` | Approve flagged transaction |
| POST | `/api/transactions/{id}/reject/` | Reject transaction |

### Verification (Auditor)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions/verify_chain/` | Verify full chain integrity |
| GET | `/api/transactions/{id}/verify_block/` | Verify single transaction |
| GET | `/api/transactions/flagged_transactions/` | Get flagged transactions |

### Public & Stats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/public/transactions/` | Public approved transactions |
| GET | `/api/stats/` | Chain statistics |

### Blockchain
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/blockchain/anchor/trigger/` | Manually trigger anchoring |
| GET | `/api/blockchain/anchor/status/` | Anchor status |

## Security Features

- JWT authentication with token rotation and blacklisting
- CORS protection
- Rate limiting (1000 req/hour per IP)
- Comprehensive audit logging
- Hash-chain integrity verification
- Blockchain immutability via Polygon

## AI Model Training

```python
python manage.py shell
>>> from ai_service.model_trainer import retrain_model
>>> retrain_model()
```

## Blockchain Anchoring

Anchoring runs in simulation mode unless `ANCHOR_WALLET_PRIVATE_KEY` is set.

Manual trigger via API:
```bash
curl -X POST http://localhost:8000/api/blockchain/anchor/trigger/ \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Tech Stack

- **Django 4.2** + Django REST Framework
- **PostgreSQL** (via Replit managed DB)
- **Scikit-learn** (Isolation Forest anomaly detection)
- **Web3.py** (Polygon blockchain)
- **JWT** (djangorestframework-simplejwt)
- **WhiteNoise** (static files)
