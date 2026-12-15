import { useId } from "react";

// A result on its way: the line comes in low, climbs through the N and leaves high, ending at the
// yellow dot the app uses for a test's current step. public/nimmi-logo.svg and app/icon.svg are static copies.
export function NimmiLogo({ onDark = false, className = "h-9 md:h-10" }: { onDark?: boolean; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 142 40" overflow="visible" role="img" aria-label="Nimmi" className={`w-auto shrink-0 ${className}`}>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c8102e" />
        <stop offset="1" stopColor="#e5364b" />
      </linearGradient>
      <rect width="40" height="40" rx="12" fill={`url(#${id})`} />
      <path d="M5 27h7V13l16 14V13h2.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="34" cy="13" r="3" fill="#ffcc00" />
      <text x="50" y="29" fontSize="27" fontWeight="800" letterSpacing="-1" fill={onDark ? "#fff" : "var(--ink)"} style={{ fontFamily: "var(--font-sans)" }}>
        Nimmi
      </text>
    </svg>
  );
}
