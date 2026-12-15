import { useId } from "react";

// Decorative only (aria-hidden): the pills and sample tube that say "hospital" without a stock photo.
const SOFT = "drop-shadow-[0_14px_18px_rgb(0_0_0/0.28)]";

export function Capsule({ className = "", color = "var(--vital)" }: { className?: string; color?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 52" aria-hidden className={`${SOFT} ${className}`}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <path d="M26 0h34v52H26a26 26 0 0 1 0-52z" fill={color} />
      <path d="M60 0h34a26 26 0 0 1 0 52H60z" fill="#fff" />
      <rect width="120" height="52" rx="26" fill={`url(#${id})`} />
      <rect x="20" y="9" width="64" height="6" rx="3" fill="#fff" opacity="0.5" />
    </svg>
  );
}

export function Tablet({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={`${SOFT} ${className}`}>
      <radialGradient id={id} cx="0.35" cy="0.3" r="0.9">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#cfdfe3" />
      </radialGradient>
      <circle cx="32" cy="32" r="30" fill={`url(#${id})`} />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#10222a" strokeOpacity="0.08" strokeWidth="2" />
      <path d="M16 32h32" stroke="#10222a" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function SampleTube({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 124" aria-hidden className={`${SOFT} ${className}`}>
      <rect x="4" y="0" width="40" height="18" rx="6" fill="#10222a" />
      <path d="M9 18h30v82a15 15 0 0 1-30 0z" fill="#fff" fillOpacity="0.92" />
      <path d="M9 62h30v38a15 15 0 0 1-30 0z" fill="var(--vital)" />
      <path d="M9 62h30v6H9z" fill="#000" opacity="0.12" />
      <rect x="15" y="26" width="5" height="70" rx="2.5" fill="#fff" opacity="0.55" />
    </svg>
  );
}
