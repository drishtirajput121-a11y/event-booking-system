import { useState } from "react";
import { CATEGORY_META, CATEGORY_OPTIONS, formatEventDay, formatEventTime, formatPrice } from "../utils/formatters";
import ActionButton from "./ActionButton";
import { EventCover } from "./Artwork";
import BookingModal from "./BookingModal";
import Icon from "./Icons";

const INITIAL_FILTERS = {
  name: "",
  venue: "",
  category: "",
  min_price: "",
  max_price: "",
  date_from: "",
  date_to: "",
};

const LOW_SEATS = 10;

/** Booking state of an event: the button label, whether it is disabled, and the seat badge. */
function availability(event) {
  const soldOut = event.is_sold_out || event.seats_available === 0;
  if (event.has_started) return { disabled: true, label: "Started", badge: "Started", tone: "text-ink-300 bg-ink-800" };
  if (soldOut) return { disabled: true, label: "Sold Out", badge: "Sold out", tone: "text-rose-200 bg-rose-500/20" };
  const low = event.seats_available <= LOW_SEATS;
  return {
    disabled: false,
    label: "Book",
    badge: low ? `Only ${event.seats_available} left` : `${event.seats_available} seats left`,
    tone: low ? "text-amber-200 bg-amber-500/20" : "text-white bg-black/30",
  };
}

function EventMeta({ event, className = "" }) {
  return (
    <div className={`space-y-1.5 text-sm text-ink-300 ${className}`}>
      <p className="flex items-center gap-2">
        <Icon name="calendar" className="size-4 shrink-0 text-brand-300" />
        {formatEventDay(event.starts_at)} at {formatEventTime(event.starts_at)}
      </p>
      <p className="flex items-center gap-2">
        <Icon name="pin" className="size-4 shrink-0 text-brand-300" />
        {event.venue}
      </p>
    </div>
  );
}

export default function EventsDashboard({ user, events, loading, onSearch, onBook }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const filtersActive = Object.values(filters).some((value) => String(value).trim() !== "");

  function updateField(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleCategoryClick(category) {
    const nextFilters = { ...filters, category };
    setFilters(nextFilters);
    onSearch(nextFilters);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    onSearch(filters);
  }

  function handleReset() {
    setFilters(INITIAL_FILTERS);
    onSearch(INITIAL_FILTERS);
  }

  const featuredEvent = events.find((item) => !item.is_sold_out && !item.has_started);
  const featuredState = featuredEvent && availability(featuredEvent);

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Hey {user.username}! <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-1 text-base text-ink-300">Find your next favourite event!</p>
      </div>

      <div className="space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              value={filters.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Search by event name"
              aria-label="Event name"
              className="field h-12 rounded-full pl-12 pr-14 sm:pr-28"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 sm:w-auto sm:px-5"
            >
              <Icon name="arrow" className="size-4 sm:hidden" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            aria-expanded={showAdvanced}
            className={`flex h-12 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
              showAdvanced ? "border-brand-400 bg-brand-500/15 text-brand-300" : "border-ink-700 bg-ink-800 text-ink-100 hover:border-brand-400/60"
            }`}
          >
            <Icon name="sliders" className="size-5" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </form>

        {showAdvanced && (
          <div className="card grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="f-venue" className="label">Venue</label>
              <input id="f-venue" type="text" value={filters.venue} onChange={(e) => updateField("venue", e.target.value)} placeholder="Any venue" className="field" />
            </div>
            <div>
              <label htmlFor="f-min" className="label">Min price (₹)</label>
              <input id="f-min" type="number" min="0" step="1" value={filters.min_price} onChange={(e) => updateField("min_price", e.target.value)} placeholder="0" className="field" />
            </div>
            <div>
              <label htmlFor="f-max" className="label">Max price (₹)</label>
              <input id="f-max" type="number" min="0" step="1" value={filters.max_price} onChange={(e) => updateField("max_price", e.target.value)} placeholder="5000" className="field" />
            </div>
            <div>
              <label htmlFor="f-from" className="label">From date</label>
              <input id="f-from" type="date" value={filters.date_from} onChange={(e) => updateField("date_from", e.target.value)} className="field" />
            </div>
            <div>
              <label htmlFor="f-to" className="label">To date</label>
              <input id="f-to" type="date" value={filters.date_to} onChange={(e) => updateField("date_to", e.target.value)} className="field" />
            </div>
          </div>
        )}

        <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
          {CATEGORY_OPTIONS.map((option) => {
            const active = filters.category === option.value;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => handleCategoryClick(option.value)}
                aria-pressed={active}
                className={`flex h-20 w-24 shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border text-xs font-semibold transition ${
                  active
                    ? "border-brand-400 bg-brand-500 text-white"
                    : "border-ink-700 bg-ink-900 text-ink-300 hover:border-brand-400/60 hover:text-white"
                }`}
              >
                <Icon name={option.icon} className="size-6" />
                {option.label}
              </button>
            );
          })}
        </div>

        {filtersActive && (
          <button type="button" onClick={handleReset} className="text-sm font-semibold text-brand-300 hover:text-white">
            Reset filters
          </button>
        )}
      </div>

      {featuredEvent && !loading && (
        <EventCover category={featuredEvent.category} className="rounded-3xl border border-ink-700">
          <div className="relative flex min-h-60 flex-col justify-end gap-5 p-6 sm:min-h-72 sm:p-8 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="badge bg-black/35 text-white">Happening soon</span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{featuredEvent.name}</h2>
              <EventMeta event={featuredEvent} className="mt-3 text-white/80" />
            </div>
            <div className="flex items-center gap-5">
              <div>
                <p className="text-xs text-white/70">Tickets from</p>
                <p className="text-2xl font-extrabold text-white">{formatPrice(featuredEvent.price)}</p>
              </div>
              <ActionButton disabled={featuredState.disabled} onClick={() => setSelectedEvent(featuredEvent)}>
                Book Now
                <Icon name="arrow" className="size-4" />
              </ActionButton>
            </div>
          </div>
        </EventCover>
      )}

      <div>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xl font-bold text-white">Upcoming events</h2>
          {!loading && <p className="text-sm text-ink-300">{events.length} found</p>}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((slot) => (
              <div key={slot} className="h-80 animate-pulse rounded-2xl border border-ink-700 bg-ink-900" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="card px-6 py-14 text-center">
            <Icon name="search" className="mx-auto size-8 text-brand-300" />
            <p className="mt-4 text-lg font-semibold text-white">No events match your search</p>
            <p className="mt-1 text-sm text-ink-300">Clear your filters or pick another category.</p>
            {filtersActive && (
              <ActionButton variant="secondary" onClick={handleReset} className="mt-5">
                Reset filters
              </ActionButton>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const meta = CATEGORY_META[event.category] || CATEGORY_META.concert;
              const state = availability(event);

              return (
                <article
                  key={event.id}
                  data-testid={`event-card-${event.id}`}
                  className="card flex flex-col overflow-hidden transition hover:border-brand-400/50"
                >
                  <EventCover category={event.category} className="h-36">
                    <div className="relative flex items-start justify-between p-4">
                      <span className="badge bg-black/35 text-white">
                        <Icon name={meta.icon} className="size-3.5" />
                        {meta.label}
                      </span>
                      <span className={`badge backdrop-blur ${state.tone}`}>{state.badge}</span>
                    </div>
                  </EventCover>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-medium text-ink-500">{event.code}</p>
                    <h3 className="mt-1 text-lg font-bold leading-snug text-white">{event.name}</h3>
                    <EventMeta event={event} className="mt-3" />

                    <div className="mt-auto flex items-center justify-between pt-5">
                      <div>
                        <p className="text-xs text-ink-500">Per ticket</p>
                        <p className="text-xl font-extrabold text-white">{formatPrice(event.price)}</p>
                      </div>
                      <ActionButton size="sm" disabled={state.disabled} onClick={() => setSelectedEvent(event)}>
                        {state.label}
                      </ActionButton>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {selectedEvent && (
        <BookingModal event={selectedEvent} onClose={() => setSelectedEvent(null)} onConfirm={onBook} />
      )}
    </section>
  );
}
