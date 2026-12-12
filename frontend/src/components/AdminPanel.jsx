import { useState } from "react";
import { formatEventDate, formatPrice } from "../utils/formatters";
import ActionButton from "./ActionButton";

const EMPTY_FORM = {
  code: "",
  name: "",
  venue: "",
  category: "concert",
  starts_at: "",
  price: "",
  seats_available: "",
};

function toDateTimeLocal(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function AdminPanel({ events, onCreate, onUpdate, onDelete, onAddSeats }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [seatInputs, setSeatInputs] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function startEdit(event) {
    setEditingId(event.id);
    setError("");
    setNotice("");
    setForm({
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      starts_at: toDateTimeLocal(event.starts_at),
      price: String(event.price),
      seats_available: String(event.seats_available),
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    const payload = {
      code: form.code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      starts_at: form.starts_at,
      price: form.price,
      seats_available: Number(form.seats_available),
    };

    try {
      if (editingId !== null) {
        await onUpdate(editingId, payload);
        setNotice("Event updated successfully.");
      } else {
        await onCreate(payload);
        setNotice("Event created successfully.");
      }
      resetForm();
    } catch (err) {
      setError(err.message || "Could not save event.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSeatTopUp(eventId) {
    const seats = Number(seatInputs[eventId]);
    if (!Number.isInteger(seats) || seats < 1) {
      setError("Enter a whole number of at least 1 seat to add.");
      return;
    }
    setError("");
    setNotice("");
    try {
      await onAddSeats(eventId, seats);
      setSeatInputs((prev) => ({ ...prev, [eventId]: "" }));
      setNotice(`Added ${seats} seat(s).`);
    } catch (err) {
      setError(err.message || "Could not add seats.");
    }
  }

  async function handleDelete(eventId) {
    setError("");
    setNotice("");
    try {
      await onDelete(eventId);
      if (editingId === eventId) {
        resetForm();
      }
      setNotice("Event deleted.");
    } catch (err) {
      setError(err.message || "Could not delete event.");
    }
  }

  return (
    <section className="space-y-8">
      {/* Create / Edit Event Form */}
      <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {editingId !== null ? "Update Event" : "Admin Event Studio"}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Create, update, delete events, and manage seat inventory.
            </p>
          </div>
          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="admin-code" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Event Code
            </label>
            <input
              id="admin-code"
              type="text"
              required
              value={form.code}
              onChange={(e) => updateField("code", e.target.value)}
              placeholder="CON-105"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="admin-name" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Event Name
            </label>
            <input
              id="admin-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Neon Nights Live"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="admin-venue" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Venue
            </label>
            <input
              id="admin-venue"
              type="text"
              required
              value={form.venue}
              onChange={(e) => updateField("venue", e.target.value)}
              placeholder="City Arena"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="admin-category" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Category
            </label>
            <select
              id="admin-category"
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>

          <div>
            <label htmlFor="admin-starts-at" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Date & Time
            </label>
            <input
              id="admin-starts-at"
              type="datetime-local"
              required
              value={form.starts_at}
              onChange={(e) => updateField("starts_at", e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="admin-price" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Ticket Price
              </label>
              <input
                id="admin-price"
                type="number"
                step="0.01"
                min="0"
                required
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
                placeholder="49.99"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="admin-seats" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Seats Available
              </label>
              <input
                id="admin-seats"
                type="number"
                min="0"
                step="1"
                required
                value={form.seats_available}
                onChange={(e) => updateField("seats_available", e.target.value)}
                placeholder="100"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-3 pt-2">
            <ActionButton type="submit" variant={editingId !== null ? "expand" : "shine"} disabled={submitting}>
              {submitting ? "Saving..." : editingId !== null ? "Save Changes" : "Create Event"}
            </ActionButton>
          </div>
        </form>
      </div>

      {/* Manage Events List */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Manage Upcoming Events ({events.length})
        </h2>

        {events.map((event) => (
          <div
            key={event.id}
            data-testid={`admin-event-${event.id}`}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white/90 p-5 backdrop-blur-md lg:flex-row lg:items-center dark:border-slate-800 dark:bg-slate-900/85"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {event.code}
                </span>
                <span className="text-xs font-medium capitalize text-slate-500 dark:text-slate-400">
                  {event.category}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{event.name}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {formatEventDate(event.starts_at)} · {event.venue} · {formatPrice(event.price)} ·{" "}
                {event.seats_available} seats
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                min="1"
                step="1"
                aria-label="Add seats"
                placeholder="+ seats"
                value={seatInputs[event.id] || ""}
                onChange={(e) => setSeatInputs((prev) => ({ ...prev, [event.id]: e.target.value }))}
                className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <ActionButton variant="expand" onClick={() => handleSeatTopUp(event.id)}>
                + Seats
              </ActionButton>
              <button
                type="button"
                onClick={() => startEdit(event)}
                className="h-12 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(event.id)}
                className="h-12 rounded-md border border-red-300 px-4 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-300 dark:hover:bg-red-950/50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
