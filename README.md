<div align="center">

# 🎯 Referral System API

[![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Sequelize](https://img.shields.io/badge/Sequelize-6.x-52B0E7?style=for-the-badge&logo=sequelize&logoColor=white)](https://sequelize.org/)
[![Redis](https://img.shields.io/badge/Redis-8.6-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)

**Production-ready referral system with advanced fraud detection, staged rewards, and comprehensive point management**

[Features](#-features) • [Quick Start](#-quick-start) • [API Docs](#-api-endpoints) • [Postman](#-postman-collection)

</div>

---

## ✨ Features

### 🔐 Authentication & Security
- JWT-based authentication with secure token management
- Email verification system
- Password hashing with bcrypt
- Rate limiting & CORS protection
- Helmet.js security headers

### 🎁 Referral System
- Unique referral code generation
- Code validation & expiration
- Multi-level referral tracking
- Referral statistics & analytics
- Code regeneration capability

### 🛡️ Fraud Prevention
- **Self-referral detection** - Prevents users from referring themselves
- **Duplicate referral check** - One referral code per user
- **IP abuse monitoring** - Max 3 accounts per IP in 7 days
- **Device fingerprinting** - Max 3 accounts per device in 7 days
- **Rate limiting** - Max 10 referrals per day
- **Pattern detection** - Identifies suspicious referral patterns

### 💰 Reward System
- **Staged rewards** with configurable rules
  - Email verification: 50 points
  - 7-day active account: 100 points
  - Profile completion: 75 points
- Point ledger with full transaction history
- Reward claim system with approval workflow
- Points leaderboard

### 🎯 Point Management
- Real-time balance tracking
- Transaction history with pagination
- Multiple transaction types (earned, claimed, deducted, frozen, refunded)
- Minimum claim threshold
- Frozen points during claim processing

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **Node.js 18** | Runtime environment |
| **Express.js** | Web framework |
| **PostgreSQL 15** | Primary database |
| **Sequelize ORM** | Database modeling & queries |
| **Redis 8.6** | Caching & rate limiting |
| **JWT** | Authentication tokens |
| **Docker** | Containerization |
| **Postman** | API testing & documentation |

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- PostgreSQL (user: `postgre`, password: `RasyaGans1@`)
- Node.js 18+ (for local development)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/RasyaRayhanDev/Referral-System-API.git
cd Referral-System-API
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env
```

4. **Run with Docker** (Recommended)
```bash
docker-compose up -d
```

5. **Or run locally**
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

> **Note:** Database and tables are automatically created on first run

### Health Check
```bash
curl http://localhost:3000/health
```

## 📚 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| POST | `/api/auth/verify-email` | Verify email | ✅ |
| GET | `/api/auth/profile` | Get user profile | ✅ |

### Referrals

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/referrals/my-code` | Get my referral code | ✅ |
| GET | `/api/referrals/validate/:code` | Validate referral code | Optional |
| GET | `/api/referrals/my-referrals` | Get my referrals list | ✅ |
| GET | `/api/referrals/stats` | Get referral statistics | ✅ |
| POST | `/api/referrals/regenerate` | Generate new code | ✅ |

### Points

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/points/balance` | Get points balance | ✅ |
| GET | `/api/points/transactions` | Get transaction history | ✅ |
| GET | `/api/points/leaderboard` | Get points leaderboard | ❌ |

### Claims

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/claims` | Create reward claim | ✅ |
| GET | `/api/claims/my-claims` | Get my claims | ✅ |
| GET | `/api/claims/pending` | Get pending claims | ✅ |
| POST | `/api/claims/:id/approve` | Approve claim | ✅ |
| POST | `/api/claims/:id/reject` | Reject claim | ✅ |

### Example Requests

**Register**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "fullName": "John Doe",
    "referralCode": "ABC12345"
  }'
```

**Login**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Get Balance**
```bash
curl http://localhost:3000/api/points/balance \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 📮 Postman Collection

Pre-configured Postman collection with all endpoints is available:

- **Workspace:** [Referral System API](https://postman.com/spacecraft-astronaut-94538069/workspace/referral-system-api)
- **Collection:** 12 ready-to-use requests
- **Environment:** Local (localhost:3000)

Import the collection and start testing immediately!

## 🗄️ Database Schema

```
users
├── id (PK)
├── email (unique)
├── password_hash
├── full_name
├── is_email_verified
├── is_active
├── is_banned
├── ip_address
└── device_fingerprint

referral_codes
├── id (PK)
├── user_id (FK)
├── code (unique)
├── is_active
├── max_uses
└── current_uses

referrals
├── id (PK)
├── referrer_id (FK)
├── referee_id (FK)
├── referral_code_id (FK)
├── status (pending/qualified/rejected)
└── qualified_at

point_ledger
├── id (PK)
├── user_id (FK)
├── referral_id (FK)
├── reward_rule_id (FK)
├── points
├── transaction_type
└── description

reward_claims
├── id (PK)
├── user_id (FK)
├── points_claimed
├── status (pending/approved/rejected)
└── processed_by

fraud_flags
├── id (PK)
├── user_id (FK)
├── flag_type
├── severity
└── description
```

## 🔄 Reward Flow

```mermaid
graph LR
    A[User Registers] --> B[Referral: Pending]
    B --> C[Email Verified]
    C --> D[+50 Points to Referrer]
    D --> E[7 Days Active]
    E --> F[Referral: Qualified]
    F --> G[+100 Points to Referrer]
```

## 🛡️ Fraud Detection Flow

```mermaid
graph TD
    A[New Referral] --> B{Self-Referral?}
    B -->|Yes| C[Block & Flag]
    B -->|No| D{Duplicate?}
    D -->|Yes| C
    D -->|No| E{IP Abuse?}
    E -->|Yes| C
    E -->|No| F{Device Abuse?}
    F -->|Yes| C
    F -->|No| G{Rate Limit?}
    G -->|Exceeded| C
    G -->|OK| H[Allow Referral]
```

## ⚙️ Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_NAME` | Database name | referral_system |
| `DB_USER` | Database user | postgre |
| `DB_PASSWORD` | Database password | - |
| `APP_PORT` | Application port | 3000 |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_EXPIRES_IN` | Token expiration | 7d |
| `MIN_ACCOUNT_AGE_DAYS` | Min age for rewards | 7 |
| `MIN_POINTS_TO_CLAIM` | Min points to claim | 100 |
| `MAX_REFERRALS_PER_DAY` | Daily referral limit | 10 |
| `MAX_ACCOUNTS_PER_IP` | Max accounts per IP | 3 |
| `MAX_ACCOUNTS_PER_DEVICE` | Max accounts per device | 3 |

## 📊 Project Structure

```
.
├── src/
│   ├── config/          # Database & Redis configuration
│   ├── models/          # Sequelize models
│   ├── controllers/     # Request handlers
│   ├── services/        # Business logic
│   ├── routes/          # API routes
│   ├── middleware/      # Auth & validation
│   ├── utils/           # Helper functions
│   └── server.js        # Application entry point
├── docker-compose.yml   # Docker configuration
├── Dockerfile           # Container definition
├── .env.example         # Environment template
└── package.json         # Dependencies
```

## 🧪 Testing

The project includes automated testing via Postman hooks:

- Tests run automatically when source files change
- Full collection run on demand
- Environment-based testing (local/staging/production)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Rasya Rayhan**

- GitHub: [@RasyaRayhanDev](https://github.com/RasyaRayhanDev)
- Repository: [Referral-System-API](https://github.com/RasyaRayhanDev/Referral-System-API)

---

<div align="center">

**⭐ Star this repo if you find it useful!**

Made with ❤️ by Rasya Rayhan

</div>
