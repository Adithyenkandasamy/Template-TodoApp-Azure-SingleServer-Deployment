# Azure Todo Application — Full Stack + Docker + CI/CD

A clean, deployment-ready Todo application built with **React (Vite)**, **FastAPI**, **Docker**, **Nginx**, and **GitHub Actions** for automated deployment to an **Azure Virtual Machine (Ubuntu 24.04)** using **Azure Container Registry (ACR)**.

> **Quick Start for Azure Deployment:** Follow the step-by-step Azure Portal checklist in **[flow.md](./flow.md)**.

---

## 1. Architecture

```text
GitHub Repository (push to main)
        │
        ▼
GitHub Actions (.github/workflows/deploy.yml)
  ├─ 1. Test: Pytest (backend) + Vite build (frontend)
  ├─ 2. Build & Push: Tag images with commit SHA → push to ACR
  └─ 3. Deploy: SSH to Azure VM → generate .env → pull images
                → docker compose -f docker-compose.prod.yml up -d
        │
        ▼
Azure VM (Ubuntu 24.04)
  └─ Docker Network (app_network)
       └─ nginx (:80 public)
            ├─ /        → frontend (:80 internal)
            ├─ /api/*   → backend (:8000 internal)
            ├─ /docs    → backend (:8000 internal)
            └─ /health  → backend (:8000 internal)
```

> **Storage Note:** The backend currently uses an **in-memory Python `list`** in `backend/app/services/todo_service.py` for fast iteration. PostgreSQL (`db` service in Compose) and Alembic migrations (`backend/alembic/`) are included and ready whenever you want persistent database storage.

---

## 2. Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, Axios |
| Backend | Python 3.12, FastAPI, Pydantic v2, Uvicorn |
| Storage | In-memory Python list (PostgreSQL 16 + SQLAlchemy 2.0 + Alembic ready) |
| Reverse Proxy | Nginx (`nginx:1.27-alpine`) |
| Containers | Docker (multi-stage builds), Docker Compose |
| Cloud & CI/CD | Azure VM (Ubuntu 24.04), Azure Container Registry, GitHub Actions |
| Testing | Pytest, FastAPI TestClient |

---

## 3. Project Structure

```text
.
├── .github/workflows/deploy.yml   # CI/CD pipeline (test → build & push → SSH deploy)
├── backend/
│   ├── app/
│   │   ├── api/routes/todo.py     # /api/todos endpoints
│   │   ├── core/                  # Settings & centralized exception handlers
│   │   ├── db/                    # SQLAlchemy base & session (ready for Postgres)
│   │   ├── models/                # SQLAlchemy Todo model
│   │   ├── schemas/               # Pydantic request/response schemas
│   │   ├── services/              # TodoService business logic
│   │   └── main.py                # FastAPI entrypoint, CORS, /health, /docs
│   ├── alembic/                   # Database migration scripts
│   ├── tests/                     # Pytest suite
│   ├── Dockerfile                 # Multi-stage non-root Python image
│   ├── pyproject.toml             # uv / PEP 621 project config
│   └── requirements.txt           # Pip dependencies
├── frontend/
│   ├── src/
│   │   ├── components/            # UI components (form, list, stats, filter, modal)
│   │   ├── hooks/                 # useTodos hook
│   │   ├── pages/                 # TodoPage
│   │   └── services/              # Axios API client (/api)
│   ├── Dockerfile                 # Multi-stage Node → Nginx static build
│   └── nginx.conf                 # SPA routing
├── nginx/nginx.conf               # Public reverse proxy + security headers
├── docker-compose.yml             # Local full-stack build & run
├── docker-compose.prod.yml        # Production Compose (pulls ACR images)
├── .env.example                   # Environment variable template
└── flow.md                        # Step-by-step Azure Portal deployment guide
```

---

## 4. Local Development

### Option A: Run with Docker Compose (Recommended)

```bash
cp .env.example .env
docker-compose up -d --build
```

Open:
- Frontend: `http://localhost/`
- Swagger API Docs: `http://localhost/docs`
- Health Check: `http://localhost/health`

Stop containers:
```bash
docker-compose down
```

### Option B: Run Backend & Frontend Locally

**Backend (with `uv` or `venv`):**
```bash
cd backend
uv sync --extra dev
uv run pytest -v
uv run uvicorn app.main:app --reload --port 8000
```
*(Or with standard `venv`: `python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt`.)*

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
Vite runs on `http://localhost:5173` and proxies `/api` and `/health` to `http://localhost:8000`.

---

## 5. API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Application health check |
| `GET` | `/docs` | Interactive Swagger UI |
| `POST` | `/api/todos` | Create a new Todo (`201 Created`) |
| `GET` | `/api/todos?status=all\|pending\|completed` | List Todos with `total`, `completed`, `pending` counts |
| `GET` | `/api/todos/{todo_id}` | Get a single Todo by UUID |
| `PUT` | `/api/todos/{todo_id}` | Update a Todo |
| `PATCH` | `/api/todos/{todo_id}/complete` | Toggle/mark Todo completion |
| `DELETE` | `/api/todos/{todo_id}` | Delete a Todo (`204 No Content`) |

---

## 6. Environment Variables

Never commit `.env` files (excluded by `.gitignore`). Copy `.env.example` for local use; in production, GitHub Actions generates `/opt/azure-todo/.env` securely on the VM from GitHub Secrets.

Key variables:
- `APP_NAME`, `APP_ENV`, `DEBUG`, `SECRET_KEY`, `CORS_ORIGINS`
- `VITE_API_BASE_URL=/api`
- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL` (for PostgreSQL mode)

---

## 7. Azure Deployment & CI/CD

See **[flow.md](./flow.md)** for the complete Azure Portal UI walkthrough covering:
1. Creating the Azure Container Registry (ACR)
2. Creating the Ubuntu 24.04 VM with Cloud-init (`docker`, `docker compose`, `az` CLI)
3. Enabling VM Managed Identity (`AcrPull`) and ACR Admin User (`ACR_USERNAME` / `ACR_PASSWORD`)
4. Configuring GitHub Repository Secrets
5. Pushing to `main` to trigger `.github/workflows/deploy.yml`

### Troubleshooting
- **502 Bad Gateway from Nginx**: Check container health on the VM with `docker compose -f /opt/azure-todo/docker-compose.prod.yml ps`.
- **Backend logs**: `docker compose -f /opt/azure-todo/docker-compose.prod.yml logs -f backend`.
- **ACR pull error on VM**: Verify **Admin user** is enabled in **ACR → Access keys** and `ACR_USERNAME` / `ACR_PASSWORD` secrets match.
