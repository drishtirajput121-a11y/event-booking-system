import { useState } from "react";
import { CATEGORY_META, formatEventDate, formatPrice } from "../utils/formatters";
import ActionButton from "./ActionButton";

export default function BookingModal({ event, onClose, onConfirm }) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!event) {
    return null;
  }

  const maxTickets = Math.max(1, event.seats_available);
  const totalAmount = (Number(event.price) * tickets).toFixed(2);
  const meta = CATEGORY_META[event.category] || CATEGORY_META.concert;

  async function handleConfirm() {
    setError("");
    setSubmitting(true);
    try {
      await onConfirm(event.id, tickets);
      onClose();
    } catch (err) {
      setError(err.message || "Could not complete booking.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className={`bg-gradient-to-br ${meta.bannerClass} px-6 py-5 text-white`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider">
                {event.code} · {meta.label}
              </span>
              <h2 id="booking-modal-title" className="mt-2 text-xl font-bold">
                {event.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking dialog"
              className="rounded-lg bg-white/10 px-2.5 py-1 text-sm text-white hover:bg-white/20"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Date & Time
              </p>
              <p className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                {formatEventDate(event.starts_at)}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Venue
              </p>
              <p className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                {event.venue}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Select Tickets
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatPrice(event.price)} each · {event.seats_available} available
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease tickets"
                disabled={tickets <= 1 || submitting}
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-base font-bold text-slate-800 disabled:opacity-40 dark:border-slate-700 dark:text-slate-100"
              >
                -
              </button>
              <span className="min-w-6 text-center text-base font-bold text-slate-900 dark:text-white">
                {tickets}
              </span>
              <button
                type="button"
                aria-label="Increase tickets"
                disabled={tickets >= maxTickets || submitting}
                onClick={() => setTickets((prev) => Math.min(maxTickets, prev + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-base font-bold text-slate-800 disabled:opacity-40 dark:border-slate-700 dark:text-slate-100"
              >
                +
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Price
              </p>
              <p data-testid="booking-total" className="text-2xl font-bold text-slate-900 dark:text-white">
                {formatPrice(totalAmount)}
              </p>
            </div>

            <ActionButton variant="expand" disabled={submitting} onClick={handleConfirm}>
              {submitting ? "Booking..." : "Confirm Booking"}
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}
