import { useState } from "react";
import { CATEGORY_META, CATEGORY_OPTIONS, formatEventDate, formatPrice } from "../utils/formatters";
import ActionButton from "./ActionButton";
import BookingModal from "./BookingModal";

const INITIAL_FILTERS = {
  name: "",
  venue: "",
  category: "",
  min_price: "",
  max_price: "",
  date_from: "",
  date_to: "",
};

export default function EventsDashboard({ user, events, loading, onSearch, onBook }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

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

  const featuredEvent = events.find((item) => !item.is_sold_out && !item.has_started) || events[0];

  return (
    <section className="space-y-8">
      {/* Greeting & Search Header */}
      <div className="rounded-2xl border border-slate-200 bg-white/85 p-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Hey {user.username}!
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Find your next favourite event!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="self-start rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:self-auto dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {showAdvanced ? "Hide Filters" : "More Filters"}
          </button>
        </div>

        {/* Search & Filter Form */}
        <form onSubmit={handleSearchSubmit} className="mt-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={filters.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Search by event name..."
              className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <input
              type="text"
              value={filters.venue}
              onChange={(e) => updateField("venue", e.target.value)}
              placeholder="Filter by venue..."
              className="sm:w-56 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <ActionButton type="submit" variant="shine">
              Search
            </ActionButton>
            <button
              type="button"
              onClick={handleReset}
              className="h-12 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Reset
            </button>
          </div>

          {showAdvanced && (
            <div className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
              <div>
                <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">
                  Min Price ($)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={filters.min_price}
                  onChange={(e) => updateField("min_price", e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">
                  Max Price ($)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={filters.max_price}
                  onChange={(e) => updateField("max_price", e.target.value)}
                  placeholder="500.00"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">
                  From Date
                </label>
                <input
                  type="date"
                  value={filters.date_from}
                  onChange={(e) => updateField("date_from", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400">
                  To Date
                </label>
                <input
                  type="date"
                  value={filters.date_to}
                  onChange={(e) => updateField("date_to", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>
          )}
        </form>

        {/* Category Pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((option) => {
            const active = filters.category === option.value;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => handleCategoryClick(option.value)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
                    : "border border-slate-300 bg-white/70 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Spotlight */}
      {featuredEvent && !loading && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-950 via-neutral-900 to-slate-900 p-6 text-white dark:border-slate-800">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-block rounded-full bg-orange-500/20 px-3 py-1 text-xs font-semibold text-orange-300">
                Featured Upcoming · {featuredEvent.code}
              </span>
              <h2 className="mt-2 text-2xl font-bold">{featuredEvent.name}</h2>
              <p className="mt-1 text-sm text-slate-300">
                {formatEventDate(featuredEvent.starts_at)} · {featuredEvent.venue}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs uppercase tracking-wider text-slate-400">From</p>
                <p className="text-2xl font-bold">{formatPrice(featuredEvent.price)}</p>
              </div>
              <ActionButton
                variant="expand"
                disabled={featuredEvent.is_sold_out || featuredEvent.seats_available === 0 || featuredEvent.has_started}
                onClick={() => setSelectedEvent(featuredEvent)}
              >
                {featuredEvent.has_started
                  ? "Started"
                  : featuredEvent.is_sold_out || featuredEvent.seats_available === 0
                    ? "Sold Out"
                    : "Book Now"}
              </ActionButton>
            </div>
          </div>
        </div>
      )}

      {/* Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-900/60"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-10 text-center dark:border-slate-800 dark:bg-slate-900/80">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No upcoming events match your search.
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing your filters or picking another category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const meta = CATEGORY_META[event.category] || CATEGORY_META.concert;
            const soldOut = event.is_sold_out || event.seats_available === 0;
            const disabled = soldOut || event.has_started;
            const buttonLabel = event.has_started ? "Started" : soldOut ? "Sold Out" : "Book";

            return (
              <article
                key={event.id}
                data-testid={`event-card-${event.id}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85"
              >
                <div className={`bg-gradient-to-br ${meta.bannerClass} px-5 py-4 text-white`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider">
                      {event.code}
                    </span>
                    <span className="text-xs font-medium capitalize text-slate-200">
                      {meta.label}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold leading-snug">{event.name}</h3>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <p>{formatEventDate(event.starts_at)}</p>
                    <p className="font-medium text-slate-800 dark:text-slate-200">{event.venue}</p>
                    <div className="pt-1">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          soldOut
                            ? "border-red-300 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                            : "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                        }`}
                      >
                        {soldOut ? "0 seats left" : `${event.seats_available} seats left`}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Ticket Price</p>
                      <p className="text-lg font-bold text-slate-900 dark:text-white">
                        {formatPrice(event.price)}
                      </p>
                    </div>

                    <ActionButton
                      variant="shine"
                      disabled={disabled}
                      onClick={() => setSelectedEvent(event)}
                    >
                      {buttonLabel}
                    </ActionButton>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={onBook}
        />
      )}
    </section>
  );
}
