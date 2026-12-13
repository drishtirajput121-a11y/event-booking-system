# TickSee — Event Ticket Booking System

**TickSee** (*Book. Attend. Enjoy.*) is a full-stack Event Ticket Booking System built with **Python, Django, PostgreSQL, React, and Tailwind CSS** using **Test-Driven Development (TDD)**.

---

## Key Features

### Backend (Plain Django + PostgreSQL + PyJWT)
* **JWT Authentication & Role Access**: Custom `User` model (`user` and `admin` roles), `HS256` JWT creation/verification, `@jwt_required`, and `require_admin` DB-verified authorization.
* **Events CRUD & Multi-Filter Search**: Admin creation/update/deletion (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`), seat restocking (`POST /api/events/:id/add-seats`), upcoming event listing (`GET /api/events`), and search (`GET /api/events/search` by `name`, `venue`, `category`, `min_price`, `max_price`, `date_from`, `date_to`).
* **Concurrency-Safe Bookings**: `POST /api/events/:id/book` and `POST /api/bookings/:id/cancel` use `@transaction.atomic` with `select_for_update()` row-level locking to prevent overselling, booking past/sold-out events, and double cancellation.
* **Query Optimization & CORS**: B-tree indexes on `Event(category)`, `Event(starts_at)`, and `Booking(user, -booked_at, -id)`, plus custom `CorsMiddleware` with `frozenset` origin lookup and `OPTIONS` preflight support.

### Frontend (React 19 + Vite + Tailwind CSS v4)
* **Authentication Experience**: Full-bleed split Auth view with blurred stage background, animated tagline, Show/Hide password toggle, and inline validation feedback.
* **Event Discovery & Search**: Personalized greeting, live search by name/venue, category pills (`All`, `Concert`, `Conference`, `Sports`, `Theatre`), expandable price (`₹`) and date range filters, and disabled states for sold-out or already-started events.
* **Ticket Booking & My Bookings**: Interactive ticket quantity selector with live rupee (`₹`) total calculation, instant seat count updates, and one-click cancellation on eligible bookings.
* **Admin Event Studio**: Role-gated management UI to create, edit, delete events, and top up available seats.

---

## Architecture & Database Design

### Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ BOOKING : places
    EVENT ||--o{ BOOKING : receives

    USER {
        bigint id PK
        string username UK
        string email UK
        string password
        string role "user | admin"
        boolean is_superuser
        boolean is_active
    }

    EVENT {
        bigint id PK
        string code UK
        string name
        string venue
        string category "concert | conference | sports | theatre"
        datetime starts_at
        decimal price
        int seats_available
    }

    BOOKING {
        bigint id PK
        bigint user_id FK
        bigint event_id FK
        int tickets
        decimal total_price
        datetime booked_at
        string status "confirmed | cancelled"
    }
```

### System Flow Diagram

```mermaid
flowchart LR
    UI["React SPA (Vite + Tailwind)"] -->|"REST JSON + Bearer JWT"| CORS["CorsMiddleware (frozenset origin check)"]
    CORS --> API["Django API Views (@api + @jwt_required)"]
    API -->|"Admin endpoints"| ADMIN["require_admin (DB role check)"]
    API -->|"Booking / Seat endpoints"| TX["Atomic Services (select_for_update row lock)"]
    ADMIN --> PG[("PostgreSQL Database")]
    TX --> PG
    API -->|"Read / Search queries"| PG
```

---

## Local Setup & Run Instructions

### Prerequisites
* **Python** 3.12+
* **PostgreSQL** 14+
* **Node.js** 20+ and **npm**

### 1. Configure PostgreSQL
Create a database and user matching `backend/.env.example` (default: database `ticket_booking`, user `ticket_user`):

```sql
CREATE USER ticket_user WITH PASSWORD 'your_password';
CREATE DATABASE ticket_booking OWNER ticket_user;
ALTER USER ticket_user CREATEDB;
```
*(Note: `CREATEDB` lets Django create/reuse the test database when running `manage.py test`.)*

### 2. Backend Setup (`backend/`)

**Windows PowerShell:**
```powershell
cd backend
python -m venv env
.\env\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

**macOS / Linux:**
```bash
cd backend
python3 -m venv env
source env/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Update `backend/.env` with your PostgreSQL credentials and a 32+ character `DJANGO_SECRET_KEY`, then apply migrations and start the server:

```powershell
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

*(Optional)* Create an Admin account to access the **Admin** Event Studio tab in the UI:
```powershell
python manage.py shell -c "from accounts.models import User; User.objects.create_user(username='admin', email='admin@ticksee.local', password='ChangeMe123!', role='admin')"
```
*(Or run `python manage.py seed_data` if you want sample demo events.)*

### 3. Frontend Setup (`frontend/`)
Open a new terminal from the repository root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Usage Guide

1. **Register / Log In**: Create a new regular user account (`Create Account`) or log in with an existing account (`Log In`).
2. **Browse & Search Events (`Home`)**: Filter upcoming events by name, venue, category pill, price range (`₹`), or date range.
3. **Book Tickets**: Click **Book** (or **Book Now** on the featured spotlight), choose the number of tickets, review the live `₹` total, and click **Confirm Booking**. Sold-out or started events disable booking automatically.
4. **Manage Bookings (`My Bookings`)**: View your confirmed and cancelled bookings newest-first and click **Cancel Booking** on any confirmed upcoming event to return seats.
5. **Admin Event Studio (`Admin`)**: Logged-in admins see the **Admin** tab to create events, edit details, delete events, and add seats (`+ Seats`).

---

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a regular user account |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT token |
| `GET` | `/api/auth/me` | Protected | Fetch authenticated user profile |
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

## Testing & Verification

See [TEST_REPORT.md](./TEST_REPORT.md) for the complete test breakdown (**102 backend tests with 98% coverage** and **17 frontend tests**).

```powershell
# Backend tests + coverage report (run inside backend/)
.\env\Scripts\coverage.exe run --source=accounts,events,bookings,config --omit="*/migrations/*,*/tests.py,*/test_*.py,config/asgi.py,config/wsgi.py" manage.py test --keepdb -v 2
.\env\Scripts\coverage.exe report -m

# Frontend tests + production build (run inside frontend/)
npm test
npm run build
```

---

## Screenshots

### Authentication (Create Account / Log In)
![TickSee Registration & Login](./screenshots/registration.png)

### Events Dashboard & Search
![TickSee Upcoming Events Dashboard](./screenshots/events-dashboard.png)

### My Bookings & Cancellation
![TickSee My Bookings](./screenshots/my-bookings.png)

### Backend Test Coverage (98%)
![Backend Coverage Report](./screenshots/backend-coverage.png)

### Frontend Vitest Suite & Vite Build
![Frontend Tests & Production Build](./screenshots/frontend-tests.png)

---

## My AI Usage

### AI Tools Used
* **Antigravity (Google Deepmind AI Coding Assistant)** — used during backend hardening, React + Tailwind CSS frontend development, test authoring, and documentation.

### How I Used AI
* **TDD & Test Scaffolding**: Followed Red-Green-Refactor by writing failing tests first for CORS middleware, `/api/auth/me`, concurrent `IntegrityError` handling, `seed_data`, API client utilities, and React components (`ActionButton`, `AuthView`, `EventsDashboard`, `MyBookingsView`, `AdminPanel`).
* **Backend Optimization**: Implemented custom `CorsMiddleware` with `frozenset` $O(1)$ origin matching, added PostgreSQL B-tree indexes on `Event` and `Booking`, and resolved edge cases such as `seed_data` username collisions and UTF-8 `requirements.txt` encoding.
* **Frontend UI & Verification**: Built the React 19 + Tailwind CSS v4 SPA with clean CSS/Tailwind classes, Rupee (`₹`) formatting, blurred stage login backdrop, and fixed component test selector compatibility.
* **Review & Verification**: Verified every change by running the full Django + PostgreSQL test suite with `coverage`, `vitest`, and `vite build`, and committed incrementally with AI co-authorship trailers.

### Reflection on AI Impact
Using AI sped up test scaffolding, edge-case discovery, and UI iteration while keeping strict adherence to TDD, clean code separation, and the core technology stack (Python, Django, PostgreSQL, React, and Tailwind CSS).
