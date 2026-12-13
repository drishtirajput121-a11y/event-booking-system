import { useState } from "react";
import { CATEGORY_META, formatEventDate, formatPrice } from "../utils/formatters";
import ActionButton from "./ActionButton";
import Icon from "./Icons";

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
      <div className="card p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              {editingId !== null ? "Update event" : "Event studio"}
            </h1>
            <p className="mt-1 text-sm text-ink-300">Create, update and delete events, and manage seat inventory.</p>
          </div>
          {editingId !== null && (
            <ActionButton variant="secondary" size="sm" onClick={resetForm}>
              Cancel Edit
            </ActionButton>
          )}
        </div>

        <div className="mt-4 space-y-3 empty:hidden">
          {error && <div role="alert" className="alert-bad">{error}</div>}
          {notice && <div role="status" className="alert-ok">{notice}</div>}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="admin-code" className="label">Event Code</label>
            <input id="admin-code" type="text" required value={form.code} onChange={(e) => updateField("code", e.target.value)} placeholder="CON-105" className="field" />
          </div>
          <div>
            <label htmlFor="admin-name" className="label">Event Name</label>
            <input id="admin-name" type="text" required value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Neon Nights Live" className="field" />
          </div>
          <div>
            <label htmlFor="admin-venue" className="label">Venue</label>
            <input id="admin-venue" type="text" required value={form.venue} onChange={(e) => updateField("venue", e.target.value)} placeholder="City Arena" className="field" />
          </div>
          <div>
            <label htmlFor="admin-category" className="label">Category</label>
            <select id="admin-category" value={form.category} onChange={(e) => updateField("category", e.target.value)} className="field">
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>
          <div>
            <label htmlFor="admin-starts-at" className="label">Date & Time</label>
            <input id="admin-starts-at" type="datetime-local" required value={form.starts_at} onChange={(e) => updateField("starts_at", e.target.value)} className="field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="admin-price" className="label">Ticket Price (₹)</label>
              <input id="admin-price" type="number" step="0.01" min="0" required value={form.price} onChange={(e) => updateField("price", e.target.value)} placeholder="499" className="field" />
            </div>
            <div>
              <label htmlFor="admin-seats" className="label">Seats Available</label>
              <input id="admin-seats" type="number" min="0" step="1" required value={form.seats_available} onChange={(e) => updateField("seats_available", e.target.value)} placeholder="100" className="field" />
            </div>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <ActionButton type="submit" disabled={submitting}>
              {submitting ? "Saving..." : editingId !== null ? "Save Changes" : "Create Event"}
            </ActionButton>
          </div>
        </form>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-bold text-white">Upcoming events ({events.length})</h2>

        {events.length === 0 && (
          <div className="card px-6 py-10 text-center text-sm text-ink-300">No upcoming events yet. Create the first one above.</div>
        )}

        {events.map((event) => {
          const meta = CATEGORY_META[event.category] || CATEGORY_META.concert;
          return (
            <div
              key={event.id}
              data-testid={`admin-event-${event.id}`}
              className="card flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-ink-500">{event.code}</span>
                  <span className="badge bg-brand-500/15 text-brand-300">
                    <Icon name={meta.icon} className="size-3.5" />
                    {meta.label}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{event.name}</h3>
                <p className="text-sm text-ink-300">
                  {formatEventDate(event.starts_at)}, {event.venue}. {formatPrice(event.price)} per ticket, {event.seats_available} seats left.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  min="1"
                  step="1"
                  aria-label="Add seats"
                  placeholder="Seats"
                  value={seatInputs[event.id] || ""}
                  onChange={(e) => setSeatInputs((prev) => ({ ...prev, [event.id]: e.target.value }))}
                  className="field h-9 w-24 rounded-full px-4 py-0"
                />
                <ActionButton size="sm" onClick={() => handleSeatTopUp(event.id)}>
                  + Seats
                </ActionButton>
                <ActionButton variant="secondary" size="sm" onClick={() => startEdit(event)}>
                  Edit
                </ActionButton>
                <ActionButton variant="danger" size="sm" onClick={() => handleDelete(event.id)}>
                  Delete
                </ActionButton>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
