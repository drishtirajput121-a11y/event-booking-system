export default function ActionButton({
  variant = "shine",
  type = "button",
  disabled = false,
  className = "",
  children,
  ...props
}) {
  if (variant === "expand") {
    return (
      <button
        type={type}
        disabled={disabled}
        className={`group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-md bg-neutral-950 px-6 font-medium text-neutral-50 border border-neutral-800 ${
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        } ${className}`}
        {...props}
      >
        <span
          className={`absolute h-0 w-0 rounded-full bg-blue-500 transition-all duration-300 ${
            disabled ? "" : "group-hover:h-56 group-hover:w-32"
          }`}
        />
        <span className="relative">{children}</span>
      </button>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={`group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-md bg-neutral-950 px-6 font-medium text-neutral-200 border border-neutral-800 transition ${
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:scale-110"
      } ${className}`}
      {...props}
    >
      <span>{children}</span>
      {!disabled && (
        <div className="absolute inset-0 flex h-full w-full justify-center [transform:skew(-12deg)_translateX(-100%)] group-hover:duration-1000 group-hover:[transform:skew(-12deg)_translateX(100%)]">
          <div className="relative h-full w-8 bg-white/20" />
        </div>
      )}
    </button>
  );
}
