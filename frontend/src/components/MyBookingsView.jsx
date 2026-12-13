import { useState } from "react";
import { dateParts, formatEventDay, formatEventTime, formatPrice } from "../utils/formatters";
import ActionButton from "./ActionButton";
import Icon from "./Icons";

export default function MyBookingsView({ bookings, loading, onCancel, onBrowse }) {
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  async function handleCancel(bookingId) {
    setError("");
    setBusyId(bookingId);
    try {
      await onCancel(bookingId);
    } catch (err) {
      setError(err.message || "Could not cancel booking.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">My Bookings</h1>
        <p className="mt-1 text-ink-300">You can cancel a confirmed booking any time before the event starts.</p>
      </div>

      {error && <div role="alert" className="alert-bad">{error}</div>}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((slot) => (
            <div key={slot} className="h-32 animate-pulse rounded-2xl border border-ink-700 bg-ink-900" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="card px-6 py-14 text-center">
          <Icon name="ticket" className="mx-auto size-9 text-brand-300" />
          <p className="mt-4 text-lg font-semibold text-white">You have no bookings yet</p>
          <p className="mt-1 text-sm text-ink-300">Pick an event and your tickets will show up here.</p>
          {onBrowse && (
            <ActionButton onClick={onBrowse} className="mt-5">
              Browse events
            </ActionButton>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isCancelled = booking.status === "cancelled";
            const { day, month } = dateParts(booking.event.starts_at);
            return (
              <article
                key={booking.id}
                data-testid={`booking-card-${booking.id}`}
                className={`card flex overflow-hidden ${isCancelled ? "opacity-70" : ""}`}
              >
                <div
                  className={`flex w-24 shrink-0 flex-col items-center justify-center border-r border-dashed border-ink-700 p-4 text-center ${
                    isCancelled ? "bg-ink-800" : "bg-brand-500/15"
                  }`}
                >
                  <span className="text-3xl font-extrabold leading-none text-white">{day}</span>
                  <span className="mt-1 text-sm font-semibold text-brand-300">{month}</span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-ink-500">{booking.event.code}</span>
                      <span
                        className={`badge capitalize ${
                          isCancelled ? "bg-rose-500/15 text-rose-300" : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-white">{booking.event.name}</h2>
                    <p className="flex items-center gap-2 text-sm text-ink-300">
                      <Icon name="pin" className="size-4 shrink-0 text-brand-300" />
                      {booking.event.venue}, {formatEventTime(booking.event.starts_at)}
                    </p>
                    <p className="text-xs text-ink-500">
                      {booking.tickets} ticket(s), total {formatPrice(booking.total_price)}. Booked on{" "}
                      {formatEventDay(booking.booked_at)}.
                    </p>
                  </div>

                  {booking.can_cancel && (
                    <ActionButton
                      variant="danger"
                      size="sm"
                      disabled={busyId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                    >
                      {busyId === booking.id ? "Cancelling..." : "Cancel Booking"}
                    </ActionButton>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
