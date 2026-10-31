🔍 RepoLens AI

RepoLens AI is a full-stack application built with a modern Next.js frontend and an asynchronous FastAPI + SQLAlchemy backend, powered by a managed Supabase PostgreSQL database.

🏗️ Tech Stack

Frontend

Framework: Next.js (App Router, TypeScript)

Styling: Tailwind CSS

Authentication / Client SDK: Supabase JS (@supabase/ssr)

Backend

Framework: FastAPI (Python 3.10+)

ORM: SQLAlchemy 2.0 (Asyncio with asyncpg)

Migrations: Alembic (via psycopg2-binary)

Validation & Settings: Pydantic v2

Database & Infrastructure

Database: Supabase PostgreSQL

Connection Pooling: Supavisor (Transaction Mode on Port 6543 & Session Mode on Port 5432)

📁 Project Structure

repolens-ai/
├── frontend/                 # Next.js Frontend Application
│   ├── src/
│   │   ├── app/              # Next.js App Router pages & layouts
│   │   ├── components/       # Reusable UI components
│   │   └── lib/              # API client & Supabase configuration
│   ├── .env.local            # Frontend environment variables
│   └── package.json
│
├── backend/                  # FastAPI Backend Application
│   ├── alembic/              # Alembic migration environment & versions
│   │   ├── versions/         # Auto-generated schema migration files
│   │   └── env.py            # Alembic configuration
│   ├── app/                  # Application source code
│   │   ├── models.py         # SQLAlchemy declarative models
│   │   ├── schemas.py        # Pydantic request/response schemas
│   │   ├── database.py       # Async engine & session configuration
│   │   └── main.py           # FastAPI entry point & routes
│   ├── alembic.ini           # Alembic INI configuration
│   ├── .env                  # Backend environment variables
│   └── requirements.txt      # Python dependencies
│
└── README.md


⚙️ Prerequisites

Ensure you have the following installed on your local machine:

Node.js (v18.18+ or v20+) & npm / pnpm

Python (v3.10+)

A Supabase Project (Create one here)

🚀 Getting Started

1. Clone the Repository

git clone https://github.com/your-username/repolens-ai.git
cd repolens-ai


2. Supabase Database Configuration

In your Supabase Dashboard, click Connect at the top of the project dashboard and navigate to Connection Pooler (Supavisor) to retrieve your connection strings:

Transaction Pooler (Port 6543): Used by FastAPI for scalable asynchronous queries (asyncpg).

Session Pooler (Port 5432): Used by Alembic for running DDL schema migrations (psycopg2).

Important: Because Supavisor Transaction Mode (6543) multiplexes connections, statement_cache_size=0 and NullPool are configured in database.py to prevent DuplicatePreparedStatementError.

3. Backend Setup (FastAPI + SQLAlchemy)

Navigate to the backend directory and set up your Python virtual environment:

cd backend
python -m venv venv

# Activate on Windows PowerShell:
.\venv\Scripts\Activate.ps1

# Activate on macOS/Linux:
# source venv/bin/activate


Install the required dependencies:

pip install -r requirements.txt
# Or install directly:
pip install fastapi uvicorn sqlalchemy asyncpg psycopg2-binary alembic python-dotenv pydantic-settings


Create a .env file inside the backend/ directory:

# FastAPI Runtime Connection (Transaction Pooler - Port 6543)
DATABASE_URL="postgresql+asyncpg://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres"

# Alembic Migrations Connection (Session Pooler - Port 5432)
DIRECT_URL="postgresql+psycopg2://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"

# CORS & Security
FRONTEND_URL="http://localhost:3000"
SUPABASE_JWT_SECRET="your-supabase-jwt-secret"


4. Database Migrations (Alembic)

Ensure your alembic/env.py points to DIRECT_URL (Port 5432).

Applying Existing Migrations to Supabase

Before generating any new migrations on a fresh Supabase database, bring the target database up to date with the local migration history:

alembic upgrade head


Creating a New Migration

After modifying models in models.py, generate and apply a new revision:

alembic revision --autogenerate -m "describe your schema changes"
alembic upgrade head


Troubleshooting FAILED: Target database is not up to date

If migrating to a fresh Supabase instance with existing local migrations: Run alembic upgrade head first so Supabase creates the alembic_version table and catches up to head.

If tables already exist in Supabase without Alembic history: Run alembic stamp head to mark the database as current without re-running table creation DDL.

5. Run the Backend Server

Start the FastAPI development server with hot-reload enabled:

uvicorn main:app --reload --port 8000


API Base URL: http://localhost:8000

Interactive Swagger Docs: http://localhost:8000/docs

ReDoc API Reference: http://localhost:8000/redoc

6. Frontend Setup (Next.js)

Open a new terminal, navigate to the frontend directory, and install dependencies:

cd frontend
npm install


Create a .env.local file inside the frontend/ directory:

NEXT_PUBLIC_API_URL="http://localhost:8000"
NEXT_PUBLIC_SUPABASE_URL="https://[PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"


Start the Next.js development server:

npm run dev


Open http://localhost:3000 in your browser to view the application.