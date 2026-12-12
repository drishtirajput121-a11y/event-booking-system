import { useCallback, useEffect, useState } from "react";
import { authApi, bookingsApi, eventsApi } from "./api/client";
import AdminPanel from "./components/AdminPanel";
import AuthView from "./components/AuthView";
import EventsDashboard from "./components/EventsDashboard";
import MyBookingsView from "./components/MyBookingsView";
import ThemeBackground from "./components/ThemeBackground";
import TickSeeLogo from "./components/TickSeeLogo";

const TOKEN_KEY = "ticksee_token";
const USER_KEY = "ticksee_user";
const THEME_KEY = "ticksee_theme";

function hasActiveFilters(filters) {
  return Object.values(filters).some((value) => String(value || "").trim() !== "");
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "dark");
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [tab, setTab] = useState("discover");
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken("");
    setUser(null);
    setEvents([]);
    setBookings([]);
    setTab("discover");
  }, []);

  const fetchEvents = useCallback(
    async (authToken) => {
      setLoadingEvents(true);
      try {
        const data = await eventsApi.list(authToken);
        setEvents(data.events || []);
      } catch (err) {
        if (err.status === 401) {
          logout();
        }
      } finally {
        setLoadingEvents(false);
      }
    },
    [logout]
  );

  const fetchBookings = useCallback(
    async (authToken) => {
      setLoadingBookings(true);
      try {
        const data = await bookingsApi.myBookings(authToken);
        setBookings(data.bookings || []);
      } catch (err) {
        if (err.status === 401) {
          logout();
        }
      } finally {
        setLoadingBookings(false);
      }
    },
    [logout]
  );

  useEffect(() => {
    if (!token) {
      return;
    }
    let active = true;
    authApi
      .me(token)
      .then((data) => {
        if (!active) return;
        setUser(data.user);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        fetchEvents(token);
        fetchBookings(token);
      })
      .catch(() => {
        if (active) logout();
      });
    return () => {
      active = false;
    };
  }, [token, fetchEvents, fetchBookings, logout]);

  async function handleLogin(credentials) {
    const data = await authApi.login(credentials);
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }

  async function handleRegister(payload) {
    return authApi.register(payload);
  }

  async function handleSearch(filters) {
    setLoadingEvents(true);
    try {
      const data = hasActiveFilters(filters)
        ? await eventsApi.search(filters, token)
        : await eventsApi.list(token);
      setEvents(data.events || []);
    } finally {
      setLoadingEvents(false);
    }
  }

  async function handleBook(eventId, tickets) {
    const booking = await bookingsApi.book(eventId, tickets, token);
    setEvents((prev) =>
      prev.map((item) =>
        item.id === eventId
          ? {
              ...item,
              seats_available: item.seats_available - tickets,
              is_sold_out: item.seats_available - tickets === 0,
            }
          : item
      )
    );
    setBookings((prev) => [booking, ...prev]);
    setToast(`Booked ${tickets} ticket(s) for ${booking.event.name}!`);
    return booking;
  }

  async function handleCancelBooking(bookingId) {
    const updated = await bookingsApi.cancel(bookingId, token);
    setBookings((prev) => prev.map((item) => (item.id === bookingId ? updated : item)));
    setEvents((prev) =>
      prev.map((item) =>
        item.id === updated.event.id
          ? {
              ...item,
              seats_available: item.seats_available + updated.tickets,
              is_sold_out: false,
            }
          : item
      )
    );
    setToast("Booking cancelled and seats returned.");
  }

  async function handleCreateEvent(payload) {
    const created = await eventsApi.create(payload, token);
    setEvents((prev) =>
      [...prev, created].sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))
    );
    return created;
  }

  async function handleUpdateEvent(eventId, payload) {
    const updated = await eventsApi.update(eventId, payload, token);
    setEvents((prev) => prev.map((item) => (item.id === eventId ? updated : item)));
    return updated;
  }

  async function handleDeleteEvent(eventId) {
    await eventsApi.remove(eventId, token);
    setEvents((prev) => prev.filter((item) => item.id !== eventId));
    setBookings((prev) => prev.filter((item) => item.event.id !== eventId));
  }

  async function handleAddSeats(eventId, seats) {
    const updated = await eventsApi.addSeats(eventId, seats, token);
    setEvents((prev) => prev.map((item) => (item.id === eventId ? updated : item)));
    return updated;
  }

  const isAdmin = user?.role === "admin";

  return (
    <div className="min-h-screen text-slate-900 transition-colors dark:text-slate-100">
      <ThemeBackground theme={theme} />

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <button
            type="button"
            onClick={() => setTab("discover")}
            className="text-left focus:outline-none"
          >
            <TickSeeLogo />
          </button>

          {user && (
            <nav aria-label="Primary" className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTab("discover")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  tab === "discover"
                    ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                Discover
              </button>
              <button
                type="button"
                onClick={() => setTab("bookings")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  tab === "bookings"
                    ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                My Bookings ({bookings.length})
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setTab("admin")}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    tab === "admin"
                      ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  Admin Studio
                </button>
              )}
            </nav>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>

            {user && (
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {toast && (
          <div
            role="status"
            className="mb-6 flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-200"
          >
            <span>{toast}</span>
            <button type="button" onClick={() => setToast("")} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        {!user ? (
          <AuthView onLogin={handleLogin} onRegister={handleRegister} />
        ) : tab === "bookings" ? (
          <MyBookingsView
            bookings={bookings}
            loading={loadingBookings}
            onCancel={handleCancelBooking}
          />
        ) : tab === "admin" && isAdmin ? (
          <AdminPanel
            events={events}
            onCreate={handleCreateEvent}
            onUpdate={handleUpdateEvent}
            onDelete={handleDeleteEvent}
            onAddSeats={handleAddSeats}
          />
        ) : (
          <EventsDashboard
            user={user}
            events={events}
            loading={loadingEvents}
            onSearch={handleSearch}
            onBook={handleBook}
          />
        )}
      </main>
    </div>
  );
}
