import type { CSSProperties } from "react";

export const DOTS: CSSProperties = {
  backgroundImage: "radial-gradient(color-mix(in oklab, var(--ink) 7%, transparent) 1px, transparent 1.4px)",
  backgroundSize: "14px 14px",
};

export const FOOTER_DOTS: CSSProperties = {
  backgroundImage: "radial-gradient(rgb(255 255 255 / 0.09) 1px, transparent 1.4px)",
  backgroundSize: "16px 16px",
};

export function Pulse({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 32" aria-hidden className={`text-accent ${className ?? ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 18h34l5-9 6 19 7-26 6 22 4-6h54" />
    </svg>
  );
}
