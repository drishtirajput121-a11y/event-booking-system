import { useEffect, useState } from "react";
import { CATEGORY_META, formatEventDay, formatEventTime, formatPrice } from "../utils/formatters";
import ActionButton from "./ActionButton";
import { EventCover } from "./Artwork";
import Icon from "./Icons";

export default function BookingModal({ event, onClose, onConfirm }) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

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

  const stepper =
    "flex size-10 items-center justify-center rounded-full border border-ink-700 bg-ink-800 text-white transition hover:border-brand-400 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-t-3xl border border-ink-700 bg-ink-900 sm:rounded-3xl">
        <EventCover category={event.category} className="h-36">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-black/40 text-white transition hover:bg-black/60"
          >
            <Icon name="close" className="size-4" />
          </button>
          <span className="badge absolute bottom-4 left-5 bg-black/35 text-white">
            <Icon name={meta.icon} className="size-3.5" />
            {meta.label} · {event.code}
          </span>
        </EventCover>

        <div className="space-y-5 p-6">
          <div>
            <h2 id="booking-modal-title" className="text-2xl font-extrabold tracking-tight text-white">
              {event.name}
            </h2>
            <div className="mt-3 space-y-1.5 text-sm text-ink-300">
              <p className="flex items-center gap-2">
                <Icon name="calendar" className="size-4 text-brand-300" />
                {formatEventDay(event.starts_at)} at {formatEventTime(event.starts_at)}
              </p>
              <p className="flex items-center gap-2">
                <Icon name="pin" className="size-4 text-brand-300" />
                {event.venue}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-ink-700 bg-ink-800/60 p-4">
            <div>
              <p className="font-semibold text-white">Select Tickets</p>
              <p className="text-xs text-ink-300">
                {formatPrice(event.price)} each, {event.seats_available} available
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease tickets"
                disabled={tickets <= 1 || submitting}
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className={stepper}
              >
                <Icon name="minus" className="size-4" />
              </button>
              <span aria-live="polite" className="min-w-6 text-center text-lg font-bold text-white">
                {tickets}
              </span>
              <button
                type="button"
                aria-label="Increase tickets"
                disabled={tickets >= maxTickets || submitting}
                onClick={() => setTickets((prev) => Math.min(maxTickets, prev + 1))}
                className={stepper}
              >
                <Icon name="plus" className="size-4" />
              </button>
            </div>
          </div>

          {error && <div role="alert" className="alert-bad">{error}</div>}

          <div className="flex items-center justify-between gap-4 border-t border-ink-700 pt-5">
            <div>
              <p className="text-xs text-ink-300">Total</p>
              <p data-testid="booking-total" className="text-2xl font-extrabold text-white">
                {formatPrice(totalAmount)}
              </p>
            </div>
            <ActionButton disabled={submitting} onClick={handleConfirm}>
              {submitting ? "Booking..." : "Confirm Booking"}
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}
