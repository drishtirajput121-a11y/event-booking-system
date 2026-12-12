const METEOR_CLASSES = ["meteor-1", "meteor-2", "meteor-3", "meteor-4", "meteor-5", "meteor-6"];
const TWINKLE_CLASSES = [
  "twinkle-1",
  "twinkle-2",
  "twinkle-3",
  "twinkle-4",
  "twinkle-5",
  "twinkle-6",
  "twinkle-7",
  "twinkle-8",
  "twinkle-9",
  "twinkle-10",
  "twinkle-11",
  "twinkle-12",
];

export default function ThemeBackground({ theme }) {
  if (theme === "light") {
    return <div aria-hidden="true" className="fixed inset-0 -z-10 light-dot-canvas" />;
  }

  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden dark-sky-canvas">
      {TWINKLE_CLASSES.map((cls) => (
        <span key={cls} className={`twinkle-star ${cls}`} />
      ))}
      {METEOR_CLASSES.map((cls) => (
        <span key={cls} className={`shooting-star ${cls}`} />
      ))}
    </div>
  );
}
