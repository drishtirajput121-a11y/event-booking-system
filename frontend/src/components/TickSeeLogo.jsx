export default function TickSeeLogo({ size = "md" }) {
  const heightClass = size === "lg" ? "h-12" : "h-9";

  return (
    <div className="inline-flex items-center select-none" aria-label="TickSee">
      <svg
        viewBox="0 0 230 68"
        className={`${heightClass} w-auto`}
        role="img"
        aria-hidden="true"
      >
        {/* Tilted ticket mark above "Tick" */}
        <g transform="translate(86, 4) rotate(-32)">
          <rect
            x="0"
            y="0"
            width="24"
            height="14"
            rx="2.5"
            className="fill-none stroke-[#0B1120] dark:stroke-slate-100"
            strokeWidth="2.2"
          />
          <polygon
            points="12,3 13.4,5.8 16.5,6.2 14.2,8.4 14.8,11.4 12,9.9 9.2,11.4 9.8,8.4 7.5,6.2 10.6,5.8"
            className="fill-[#0B1120] dark:fill-slate-100"
          />
        </g>

        {/* "Tick" wordmark */}
        <text
          x="6"
          y="50"
          className="fill-[#0B1120] dark:fill-slate-100 font-extrabold italic"
          fontSize="40"
          fontFamily="Georgia, 'Times New Roman', serif"
          letterSpacing="-1"
        >
          Tick
        </text>

        {/* "See" wordmark in signature orange */}
        <text
          x="104"
          y="50"
          fill="#FF4D15"
          className="font-extrabold italic"
          fontSize="42"
          fontFamily="Georgia, 'Times New Roman', serif"
          letterSpacing="-1"
        >
          See
        </text>

        {/* Peeking eyes inside the "ee" */}
        <ellipse cx="163" cy="39" rx="5" ry="6.5" fill="#FFFFFF" />
        <ellipse cx="164" cy="40" rx="2.7" ry="4" fill="#0B1120" />
        <circle cx="165" cy="38.5" r="1" fill="#FFFFFF" />

        <ellipse cx="192" cy="39" rx="5" ry="6.5" fill="#FFFFFF" />
        <ellipse cx="193" cy="40" rx="2.7" ry="4" fill="#0B1120" />
        <circle cx="194" cy="38.5" r="1" fill="#FFFFFF" />

        {/* Accent sparks */}
        <line x1="205" y1="20" x2="211" y2="11" stroke="#FF4D15" strokeWidth="3" strokeLinecap="round" />
        <line x1="212" y1="27" x2="221" y2="23" stroke="#FF4D15" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}
