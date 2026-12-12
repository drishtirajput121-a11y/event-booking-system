# TickSee — Event Ticket Booking System

**TickSee** (*Book. Attend. Enjoy.*) is a full-stack Event Ticket Booking System built with **Python, Django, PostgreSQL, React, and Tailwind CSS** using **Test-Driven Development (TDD)**.

---

## Key Features

### Backend (Plain Django + PostgreSQL + PyJWT)
* **JWT Authentication**: Custom `User` model (`user` and `admin` roles), `HS256` tokens, `@jwt_required`, and `require_admin` DB-verified authorization.
* **Events Management & Search**: Admin CRUD (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`), seat restocking (`POST /api/events/:id/add-seats`), upcoming event listing (`GET /api/events`), and multi-filter search (`GET /api/events/search` by `name`, `venue`, `category`, `min_price`, `max_price`, `date_from`, `date_to`).
* **Concurrency-Safe Bookings**: `POST /api/events/:id/book` and `POST /api/bookings/:id/cancel` use `@transaction.atomic` + `select_for_update()` row locking to prevent overselling and double-cancellation.
* **Indexed Queries & Custom CORS**: B-tree indexes on `Event(category)`, `Event(starts_at)`, and `Booking(user, -booked_at, -id)`, plus lightweight `CorsMiddleware` with `frozenset` origin lookup.

### Frontend (React 19 + Vite + Tailwind CSS v4)
* **Dual Theme**: **Shooting Stars** night sky in Dark Mode and a clean **Daylight Dot-Grid** canvas in Light Mode, with zero inline CSS (`style={...}`).
* **Custom Brand & Non-Glow Actions**: Custom adaptive `TickSee` wordmark and clean hover-animated action buttons (`skew-shine` and `circle-expand`).
* **User Flows**: Sign In / Create Account, Discover Events dashboard with live search/category/price/date filters, interactive Ticket Booking modal (disabled when sold out or started), and **My Bookings** with one-click cancellation.
* **Admin Studio**: Create, update, delete events, and top up seats directly in the UI.

---

## Local Setup & Run Instructions

### Prerequisites
* Python 3.12+
* PostgreSQL 14+
* Node.js 20+ and npm

### 1. Database & Backend Setup
Create a PostgreSQL database and user matching your `.env` values (see `backend/.env.example`):

```powershell
cd backend
python -m venv env
.\env\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Update `backend/.env` with a 32+ character `DJANGO_SECRET_KEY` and your PostgreSQL credentials, then run migrations, seed demo data, and start the backend:

```powershell
python manage.py migrate
python manage.py seed_data
python manage.py runserver
```

Demo accounts created by `seed_data`:
* **Admin**: `admin@ticksee.local` / `admin12345`
* **User**: `user@ticksee.local` / `user12345`

### 2. Frontend Setup

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a regular user account |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT token |
| `GET` | `/api/auth/me` | Protected | Fetch the authenticated user's profile |
| `GET` | `/api/events` | Protected | List all upcoming events |
| `GET` | `/api/events/search` | Protected | Search upcoming events by filters |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update an existing event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Increase available seats |
| `POST` | `/api/events/:id/book` | Protected | Book tickets for an upcoming event |
| `GET` | `/api/bookings/me` | Protected | List the logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel a confirmed future booking |

---

## Running Tests

See [TEST_REPORT.md](./TEST_REPORT.md) for the full test & coverage results (**102 backend tests with 98% coverage** and **17 frontend tests**).

```powershell
# Backend tests + coverage
cd backend
.\env\Scripts\coverage.exe run --source=accounts,events,bookings,config --omit="*/migrations/*,*/tests.py,*/test_*.py,config/asgi.py,config/wsgi.py" manage.py test --keepdb
.\env\Scripts\coverage.exe report -m

# Frontend tests + build
cd frontend
npm test
npm run build
```

---

## Screenshots

> Add screenshots of the running application (Login/Register, Discover Events in Dark Shooting Stars & Light themes, Booking Modal, My Bookings, and Admin Studio) in `docs/screenshots/` and link them here before final submission.

---

## My AI Usage

### AI Tools Used
* **Antigravity (Google Deepmind AI Coding Assistant)** — used inside the IDE during backend refinement, React + Tailwind CSS frontend development, and test authoring.

### How I Used AI
* **TDD & Test Scaffolding**: Generated Red-phase unit and integration tests first for CORS middleware, `/api/auth/me`, concurrency `IntegrityError` handling, `seed_data`, API client helpers, and React components (`ActionButton`, `AuthView`, `EventsDashboard`, `MyBookingsView`, `AdminPanel`).
* **Backend Optimization**: Designed `CorsMiddleware` with `frozenset` $O(1)$ origin lookups, added PostgreSQL B-tree indexes on `Event` and `Booking`, and verified 98% backend test coverage.
* **Frontend Architecture & Styling**: Built the React 19 + Tailwind CSS v4 SPA from my TickSee logo and reference UI, keeping all styling in Tailwind/CSS classes (no inline CSS) with pure CSS Shooting Stars (dark mode) and a Daylight Dot-Grid (light mode).
* **Review & Verification**: Reviewed every generated test and component, verified behavior with `manage.py test` and `vitest`, and committed incrementally with Red → Green commits and AI co-authorship trailers.

### Reflection on AI Impact
Using an AI assistant accelerated boilerplate setup, edge-case test generation, and styling iteration while keeping strict TDD discipline (writing failing tests before implementation) and architectural constraints (minimal stack: Python, Django, PostgreSQL, React, Tailwind CSS only).
