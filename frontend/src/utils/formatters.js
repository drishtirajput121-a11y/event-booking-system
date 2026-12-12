export const CATEGORY_OPTIONS = [
  { value: "", label: "All" },
  { value: "concert", label: "Concert" },
  { value: "conference", label: "Conference" },
  { value: "sports", label: "Sports" },
  { value: "theatre", label: "Theatre" },
];

export const CATEGORY_META = {
  concert: {
    label: "Concert",
    bannerClass: "from-indigo-950 via-slate-900 to-neutral-950",
    badgeClass: "bg-indigo-500/15 text-indigo-700 border-indigo-300 dark:text-indigo-300 dark:border-indigo-700/60",
  },
  conference: {
    label: "Conference",
    bannerClass: "from-sky-950 via-slate-900 to-neutral-950",
    badgeClass: "bg-sky-500/15 text-sky-700 border-sky-300 dark:text-sky-300 dark:border-sky-700/60",
  },
  sports: {
    label: "Sports",
    bannerClass: "from-emerald-950 via-slate-900 to-neutral-950",
    badgeClass: "bg-emerald-500/15 text-emerald-700 border-emerald-300 dark:text-emerald-300 dark:border-emerald-700/60",
  },
  theatre: {
    label: "Theatre",
    bannerClass: "from-orange-950 via-slate-900 to-neutral-950",
    badgeClass: "bg-orange-500/15 text-orange-700 border-orange-300 dark:text-orange-300 dark:border-orange-700/60",
  },
};

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatEventDate(isoString) {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return DATE_FORMATTER.format(parsed);
}

export function formatPrice(amount) {
  const numeric = Number(amount);
  return Number.isFinite(numeric) ? `$${numeric.toFixed(2)}` : `$${amount}`;
}
