const VARIANTS = {
  primary: "bg-linear-to-r from-brand-500 to-brand-400 text-white hover:from-brand-600 hover:to-brand-500",
  secondary: "border border-ink-700 bg-ink-800 text-ink-100 hover:border-brand-400/60 hover:bg-ink-700",
  danger: "border border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
};

const SIZES = {
  md: "h-11 px-6 text-sm",
  sm: "h-9 px-4 text-sm",
};

/** Pill button used for every action in the app. */
export default function ActionButton({
  variant = "primary",
  size = "md",
  type = "button",
  disabled = false,
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold transition ${
        SIZES[size] || SIZES.md
      } ${VARIANTS[variant] || VARIANTS.primary} ${
        disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
