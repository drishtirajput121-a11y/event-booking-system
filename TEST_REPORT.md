# TickSee — Test & Coverage Report

## Summary

| Suite | Framework | Files / Scope | Tests Run | Passed | Failed | Duration | Coverage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Backend API | Django `TestCase` + PostgreSQL | `accounts`, `events`, `bookings`, `config` | 102 | 102 | 0 | 196.190s | 98% (562 stmts, 14 missed) |
| Frontend SPA | Vitest + React Testing Library + `jsdom` | `src/api`, `src/components` | 17 | 17 | 0 | 10.05s | N/A |
| Frontend Build | Vite 6 + Tailwind CSS v4 | Production bundle (`dist/`) | — | — | — | 1.72s | — |

---

## Backend Test & Coverage Breakdown

Commands executed inside `backend/`:

![Backend Coverage Report](./screenshots/backend-coverage.png)

```powershell
.\env\Scripts\coverage.exe run --source=accounts,events,bookings,config --omit="*/migrations/*,*/tests.py,*/test_*.py,config/asgi.py,config/wsgi.py" manage.py test --keepdb -v 2
.\env\Scripts\coverage.exe report -m
```

Results (`102` tests passed, `98%` statement coverage):

| Module | Statements | Missed | Coverage |
| --- | --- | --- | --- |
| `accounts/admin.py` | 8 | 0 | 100% |
| `accounts/api_testcase.py` | 16 | 0 | 100% |
| `accounts/apps.py` | 3 | 0 | 100% |
| `accounts/decorators.py` | 25 | 0 | 100% |
| `accounts/models.py` | 11 | 0 | 100% |
| `accounts/tokens.py` | 14 | 0 | 100% |
| `accounts/urls.py` | 3 | 0 | 100% |
| `accounts/views.py` | 54 | 1 | 98% |
| `bookings/admin.py` | 7 | 0 | 100% |
| `bookings/apps.py` | 3 | 0 | 100% |
| `bookings/models.py` | 20 | 1 | 95% |
| `bookings/serializers.py` | 3 | 0 | 100% |
| `bookings/services.py` | 35 | 0 | 100% |
| `bookings/urls.py` | 3 | 0 | 100% |
| `bookings/views.py` | 22 | 0 | 100% |
| `config/api.py` | 34 | 1 | 97% |
| `config/middleware.py` | 28 | 0 | 100% |
| `config/settings.py` | 32 | 2 | 94% |
| `config/urls.py` | 3 | 0 | 100% |
| `events/admin.py` | 7 | 0 | 100% |
| `events/apps.py` | 3 | 0 | 100% |
| `events/factories.py` | 10 | 0 | 100% |
| `events/management/commands/seed_data.py` | 28 | 0 | 100% |
| `events/models.py` | 25 | 1 | 96% |
| `events/serializers.py` | 2 | 0 | 100% |
| `events/services.py` | 7 | 0 | 100% |
| `events/urls.py` | 3 | 0 | 100% |
| `events/validators.py` | 69 | 6 | 91% |
| `events/views.py` | 84 | 2 | 98% |
| **TOTAL** | **562** | **14** | **98%** |

---

## Frontend Test & Build Breakdown

Commands executed inside `frontend/`:

![Frontend Tests & Production Build](./screenshots/frontend-tests.png)

```powershell
npm test
npm run build
```

Results (`Test Files 6 passed (6) — Tests 17 passed (17) in 10.05s`):

* `src/api/client.test.js` — 5 passed (Bearer headers, 204 handling, `ApiError` parsing, `buildSearchQuery`)
* `src/components/ActionButton.test.jsx` — 3 passed (primary/secondary/danger variants, disabled state)
* `src/components/MyBookingsView.test.jsx` — 1 passed (cancel button visibility & cancellation callback)
* `src/components/EventsDashboard.test.jsx` — 3 passed (greeting, disabled Book buttons on sold-out/started events, search & category filters, booking modal rupee `₹` total calculation)
* `src/components/AdminPanel.test.jsx` — 2 passed (create event, add seats, delete event)
* `src/components/AuthView.test.jsx` — 3 passed (login, register toggle, error alerts)

Production build (`vite build`): `42 modules transformed`, built in `1.72s`:
* `dist/index.html` (`0.84 kB`)
* `dist/assets/gif-CAenxJpr.gif` (`2,393.23 kB`)
* `dist/assets/index-BX6fV4V5.css` (`42.38 kB`)
* `dist/assets/index-CJIHmwnC.js` (`264.54 kB`)
