# ATM V3 Banking System

A secure banking management REST API built with FastAPI and PostgreSQL.

## Features

- Customer registration and login with JWT tokens
- Password hashing with bcrypt
- Create bank accounts with unique account numbers
- Deposit, withdraw and transfer money
- Safe transfers with row locks (no double spending)
- Transaction history per account
- OBSIDIAN frontend (React + Tailwind CSS) with login, register, dashboard, transfer and profile pages
- Automatic database table creation on startup
- Alembic database migrations
- Interactive API docs at `/docs`

## Tech Stack

- **Backend:** Python, FastAPI, SQLAlchemy
- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide icons
- **Database:** PostgreSQL (`psycopg` driver)
- **Auth:** JWT (`PyJWT`), `passlib` + bcrypt
- **Migrations:** Alembic
- **Tests:** pytest, httpx

## Project Structure

```
ATM/
├── main.py              # FastAPI app, CORS, health check
├── database.py          # Database engine and session
├── models.py            # SQLAlchemy models (customers, accounts, transactions)
├── schemas.py           # Pydantic request/response schemas
├── auth.py              # Register and login routes
├── accounts.py          # Account and money routes
├── dependencies.py      # Current customer (JWT) dependency
├── security.py          # Password hashing and JWT helpers
├── migrations/          # Alembic migrations
├── frontend/            # OBSIDIAN React + Tailwind frontend
├── tests/               # API tests (use SQLite, no PostgreSQL needed)
├── legacy/              # Old command-line ATM scripts (not used by the API)
├── .env.example         # Example environment variables
└── requirements.txt
```

## Getting Started

### 1. Create a PostgreSQL database

```sql
CREATE USER atm_user WITH PASSWORD 'atm_password';
CREATE DATABASE atm_db OWNER atm_user;
```

### 2. Create your `.env` file

Copy `.env.example` to `.env` and fill in your values.

Generate a secret key:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### 3. Install dependencies

```bash
python -m venv venv
```

Activate the virtual environment:

- Windows: `venv\Scripts\activate`
- macOS/Linux: `source venv/bin/activate`

Then install:

```bash
pip install -r requirements.txt
```

### 4. Run the API

```bash
python -m uvicorn main:app --reload
```

Open http://127.0.0.1:8000/docs to try the endpoints.

Tables are created automatically on startup. You can also use Alembic:

```bash
alembic upgrade head
```

### 5. Run the OBSIDIAN frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Register a user, then open your first bank account.

The frontend calls `http://127.0.0.1:8000` by default. To change it, copy
`frontend/.env.example` to `frontend/.env` and edit `VITE_API_URL`.
The backend allows the frontend through CORS (`FRONTEND_ORIGINS` in `.env`).

## API Endpoints

| Method | Endpoint                                   | Auth | Description                |
|--------|--------------------------------------------|------|----------------------------|
| GET    | `/`                                        | No   | API info                   |
| GET    | `/health`                                  | No   | Health check (checks DB)   |
| POST   | `/auth/register`                           | No   | Register a customer        |
| POST   | `/auth/login`                              | No   | Login and get a JWT token  |
| GET    | `/auth/me`                                 | Yes  | Current customer profile   |
| POST   | `/accounts/create`                         | Yes  | Create a bank account      |
| GET    | `/accounts/my-accounts`                    | Yes  | List your accounts         |
| POST   | `/accounts/{account_number}/deposit`       | Yes  | Deposit money              |
| POST   | `/accounts/{account_number}/withdraw`      | Yes  | Withdraw money             |
| POST   | `/accounts/{account_number}/transfer`      | Yes  | Transfer to another account|
| GET    | `/accounts/{account_number}/transactions`  | Yes  | Transaction history        |

Login uses form data with `username` (your email) and `password`.
Send the returned token in the header: `Authorization: Bearer <token>`.

## Example Flow

```bash
# Register
curl -X POST http://127.0.0.1:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Test User","email":"test@example.com","password":"password123"}'

# Login (returns access_token)
curl -X POST http://127.0.0.1:8000/auth/login \
  -d "username=test@example.com&password=password123"

# Create an account
curl -X POST http://127.0.0.1:8000/accounts/create \
  -H "Authorization: Bearer <token>"
```

## Run Tests

```bash
pytest
```

The tests use a temporary SQLite database, so they run without PostgreSQL.

## Environment Variables

| Name               | Required | Description                                  |
|--------------------|----------|----------------------------------------------|
| `DATABASE_URL`     | Yes      | PostgreSQL URL                               |
| `SECRET_KEY`       | Yes      | Secret key for JWT signing                   |
| `FRONTEND_ORIGINS` | No       | Comma-separated URLs allowed by CORS         |

## License

MIT. See [LICENSE](LICENSE).
