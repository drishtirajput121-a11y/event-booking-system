import { useState } from "react";
import { formatEventDate, formatPrice } from "../utils/formatters";
import ActionButton from "./ActionButton";

export default function MyBookingsView({ bookings, loading, onCancel }) {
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
      <div className="rounded-2xl border border-slate-200 bg-white/85 p-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          My Bookings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          View your confirmed and cancelled tickets. Confirmed bookings can be cancelled before the
          event starts.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((slot) => (
            <div
              key={slot}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-900/60"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white/85 p-10 text-center dark:border-slate-800 dark:bg-slate-900/80">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            You have no bookings yet.
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Browse upcoming events in Discover to reserve your seats.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isCancelled = booking.status === "cancelled";
            return (
              <article
                key={booking.id}
                data-testid={`booking-card-${booking.id}`}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white/90 p-5 backdrop-blur-md sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900/85"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {booking.event.code}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${
                        isCancelled
                          ? "border-red-300 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                          : "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {booking.event.name}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {formatEventDate(booking.event.starts_at)} · {booking.event.venue}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {booking.tickets} ticket(s) · Total {formatPrice(booking.total_price)} · Booked{" "}
                    {formatEventDate(booking.booked_at)}
                  </p>
                </div>

                {booking.can_cancel && (
                  <ActionButton
                    variant="expand"
                    disabled={busyId === booking.id}
                    onClick={() => handleCancel(booking.id)}
                  >
                    {busyId === booking.id ? "Cancelling..." : "Cancel Booking"}
                  </ActionButton>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
