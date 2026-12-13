import { CATEGORY_META } from "../utils/formatters";
import Icon from "./Icons";

/** Soft stage-light beams drawn over a gradient. */
function Beams() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="tk-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points="70,0 100,0 190,200 10,200" fill="url(#tk-beam)" />
      <polygon points="190,0 215,0 320,200 150,200" fill="url(#tk-beam)" opacity="0.7" />
      <polygon points="300,0 325,0 400,200 260,200" fill="url(#tk-beam)" opacity="0.5" />
    </svg>
  );
}

/** Cover for an event card, since events have no photos. Color and icon follow the category. */
export function EventCover({ category, className = "", children }) {
  const meta = CATEGORY_META[category] || CATEGORY_META.concert;
  return (
    <div className={`relative overflow-hidden bg-linear-to-br ${meta.cover} ${className}`}>
      <Beams />
      <Icon name={meta.icon} strokeWidth={1.2} className="absolute -right-3 -bottom-5 size-32 text-white/10" />
      {children}
    </div>
  );
}

/** Stage light beams used behind the sign-in screen. */
export function StageArt({ className = "" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 300" preserveAspectRatio="none" className={className}>
      <defs>
        <linearGradient id="tk-stage" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b69cff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points="40,0 80,0 190,300 -30,300" fill="url(#tk-stage)" />
      <polygon points="180,0 220,0 315,300 90,300" fill="url(#tk-stage)" opacity="0.8" />
      <polygon points="320,0 360,0 445,300 245,300" fill="url(#tk-stage)" opacity="0.6" />
    </svg>
  );
}
