import { useCallback, useEffect, useState } from "react";
import { authApi, bookingsApi, eventsApi } from "./api/client";
import AdminPanel from "./components/AdminPanel";
import AuthView from "./components/AuthView";
import EventsDashboard from "./components/EventsDashboard";
import MyBookingsView from "./components/MyBookingsView";
import Icon from "./components/Icons";
import UserMenu from "./components/UserMenu";
import TickSeeLogo from "./components/TickSeeLogo";

const TOKEN_KEY = "ticksee_token";
const USER_KEY = "ticksee_user";
const NAV_ITEMS = [
  { id: "discover", label: "Home", icon: "home" },
  { id: "bookings", label: "My Bookings", icon: "ticket" },
  { id: "admin", label: "Admin", icon: "shield", adminOnly: true },
];

function hasActiveFilters(filters) {
  return Object.values(filters).some((value) => String(value || "").trim() !== "");
}

export default function App() {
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
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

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
  const navItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
  const confirmedCount = bookings.filter((item) => item.status === "confirmed").length;

  return (
    <div className="min-h-screen">
      {user && (
        <header className="sticky top-0 z-30 border-b border-ink-700/70 bg-ink-950/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
            <button type="button" onClick={() => setTab("discover")} aria-label="TickSee home">
              <TickSeeLogo size="sm" />
            </button>

            <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={tab === item.id ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    tab === item.id ? "bg-brand-500/15 text-brand-300" : "text-ink-300 hover:text-white"
                  }`}
                >
                  <Icon name={item.icon} className="size-4" />
                  {item.label}
                  {item.id === "bookings" && confirmedCount > 0 && (
                    <span className="rounded-full bg-brand-500 px-1.5 text-xs text-white">{confirmedCount}</span>
                  )}
                </button>
              ))}
            </nav>

            <UserMenu user={user} onLogout={logout} />
          </div>
        </header>
      )}

      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 top-20 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-emerald-500/30 bg-ink-900 px-4 py-3 text-sm font-medium text-emerald-200 shadow-2xl shadow-black/60"
        >
          <Icon name="check" className="size-5 shrink-0 text-emerald-400" />
          <span className="flex-1">{toast}</span>
          <button type="button" onClick={() => setToast("")} aria-label="Dismiss message" className="text-ink-300 hover:text-white">
            <Icon name="close" className="size-4" />
          </button>
        </div>
      )}

      <main className={user ? "mx-auto max-w-6xl px-5 pb-28 pt-8 md:pb-12" : ""}>
        {!user ? (
          <AuthView onLogin={handleLogin} onRegister={handleRegister} />
        ) : tab === "bookings" ? (
          <MyBookingsView
            bookings={bookings}
            loading={loadingBookings}
            onCancel={handleCancelBooking}
            onBrowse={() => setTab("discover")}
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

      {user && (
        <nav
          aria-label="Mobile"
          className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-ink-700/70 bg-ink-950/90 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl md:hidden"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-current={tab === item.id ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-xs font-semibold transition ${
                tab === item.id ? "text-brand-300" : "text-ink-500"
              }`}
            >
              <Icon name={item.icon} className="size-6" />
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
