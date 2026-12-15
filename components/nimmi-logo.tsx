import { useId } from "react";

// Naya Health's mark: a medical cross carrying one heartbeat, with a red dot for a result that has arrived.
// The component keeps its old name so its importers don't change. public/nimmi-logo.svg, app/icon.svg and the
// pitch deck hold static copies.
export function NimmiLogo({ onDark = false, className = "h-9 md:h-10" }: { onDark?: boolean; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 206 40" overflow="visible" role="img" aria-label="Naya Health" className={`w-auto shrink-0 ${className}`}>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#097480" />
        <stop offset="1" stopColor="#19b9c9" />
      </linearGradient>
      <rect width="40" height="40" rx="12" fill={`url(#${id})`} />
      <path d="M16 9.5a2.5 2.5 0 0 1 2.5-2.5h3A2.5 2.5 0 0 1 24 9.5V16h6.500a2.5 2.5 0 0 1 2.5 2.5v3a2.5 2.5 0 0 1-2.5 2.500H24v6.500a2.5 2.5 0 0 1-2.5 2.500h-3a2.5 2.5 0 0 1-2.5-2.5V24H9.500a2.5 2.5 0 0 1-2.5-2.5v-3A2.5 2.5 0 0 1 9.5 16H16z" fill="#fff" />
      <path d="M9.5 20h5.500l2-3.2 3 6.4 3-6.4 2 3.200h5.5" fill="none" stroke="#097480" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="33.5" cy="7" r="3.4" fill="#d62839" stroke="#fff" strokeWidth="1.4" />
      <text x="50" y="29" fontSize="27" letterSpacing="-0.8" style={{ fontFamily: "var(--font-sans)" }}>
        <tspan fontWeight="800" fill={onDark ? "#fff" : "var(--ink)"}>Naya</tspan>
        <tspan fontWeight="500" fill={onDark ? "#9be8f0" : "var(--accent)"}> Health</tspan>
      </text>
    </svg>
  );
}
