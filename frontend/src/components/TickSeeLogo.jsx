import { useId } from "react";

const SIZES = {
  sm: { mark: "size-8", text: "text-xl" },
  md: { mark: "size-10", text: "text-2xl" },
  lg: { mark: "size-14", text: "text-4xl" },
  xl: { mark: "size-20", text: "text-6xl" },
};

/** TickSee logo: a ticket circled by an orbit ring, followed by the wordmark. */
export default function TickSeeLogo({ size = "md", showWordmark = true }) {
  const gradientId = useId();
  const { mark, text } = SIZES[size] || SIZES.md;

  return (
    <span className="inline-flex select-none items-center gap-2.5" aria-label="TickSee">
      <svg viewBox="0 0 64 64" className={mark} aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="8" y1="8" x2="56" y2="56">
            <stop offset="0" stopColor="#b69cff" />
            <stop offset="1" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
        <ellipse
          cx="32" cy="35" rx="29" ry="10" transform="rotate(-20 32 35)"
          fill="none" stroke={`url(#${gradientId})`} strokeWidth="2.2" opacity="0.55"
        />
        <g transform="rotate(-20 32 32)">
          <path
            d="M12 20h40a2 2 0 0 1 2 2v5a5 5 0 0 0 0 10v5a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2v-5a5 5 0 0 0 0-10v-5a2 2 0 0 1 2-2z"
            fill={`url(#${gradientId})`}
          />
          <path d="M32 25l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#0e0a18" />
        </g>
        <path
          d="M3.5 40a29 10 0 0 0 52 -9" transform="rotate(-20 32 35)"
          fill="none" stroke={`url(#${gradientId})`} strokeWidth="2.4" strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span className={`${text} font-extrabold leading-none tracking-tight text-white`}>
          Tick<span className="text-brand-400">See</span>
        </span>
      )}
    </span>
  );
}
