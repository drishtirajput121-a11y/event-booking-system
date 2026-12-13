export const CATEGORY_OPTIONS = [
  { value: "", label: "All", icon: "grid" },
  { value: "concert", label: "Concert", icon: "music" },
  { value: "conference", label: "Conference", icon: "talk" },
  { value: "sports", label: "Sports", icon: "trophy" },
  { value: "theatre", label: "Theatre", icon: "star" },
];

/** Cover gradient and icon used for each event category (events have no photos). */
export const CATEGORY_META = {
  concert: { label: "Concert", icon: "music", cover: "from-violet-600 via-purple-800 to-ink-900" },
  conference: { label: "Conference", icon: "talk", cover: "from-indigo-600 via-blue-900 to-ink-900" },
  sports: { label: "Sports", icon: "trophy", cover: "from-teal-600 via-emerald-900 to-ink-900" },
  theatre: { label: "Theatre", icon: "star", cover: "from-rose-600 via-fuchsia-900 to-ink-900" },
};

const DAY = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const TIME = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
const FULL = new Intl.DateTimeFormat("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true,
});

function parse(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatEventDate(iso) {
  const date = parse(iso);
  return date ? FULL.format(date) : iso;
}

export function formatEventDay(iso) {
  const date = parse(iso);
  return date ? DAY.format(date) : iso;
}

export function formatEventTime(iso) {
  const date = parse(iso);
  return date ? TIME.format(date).toUpperCase() : "";
}

/** Day and month pieces for the date block on booking tickets. */
export function dateParts(iso) {
  const date = parse(iso);
  if (!date) return { day: "-", month: "" };
  return {
    day: String(date.getDate()),
    month: date.toLocaleString("en-IN", { month: "short" }),
  };
}

export function formatPrice(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return `₹${amount}`;
  const digits = Number.isInteger(value) ? 0 : 2;
  return `₹${value.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: 2 })}`;
}
