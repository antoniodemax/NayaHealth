import type { CSSProperties } from "react";
import { MAIN_STEPS, STEP_META } from "@/components/status-badge";
import { WRAP } from "./hero";

// A field of small medical crosses, drawn as a mask so it takes the theme's accent colour.
const CROSSES: CSSProperties = {
  maskImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='44' height='44'%3E%3Cpath d='M20 14h4v6h6v4h-6v6h-4v-6h-6v-4h6z'/%3E%3C/svg%3E")`,
  maskSize: "44px 44px",
};

// Decorative: the seven steps are listed for real under "How it works". Each carries the icon the app uses for it,
// and the tiles ride a dashed track like stations on a line, since a test moves through them in order.
export function StepsStrip() {
  return (
    <div aria-hidden className={WRAP}>
      <div className="relative overflow-hidden rounded-[2rem] border border-accent/15 bg-accent-soft py-7">
        <span className="absolute inset-0 bg-accent opacity-[0.07]" style={CROSSES} />
        <div className="relative [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <div className="flex w-max motion-safe:animate-marquee motion-reduce:w-full">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className={`relative flex shrink-0 gap-14 pr-14 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-x-8 motion-reduce:gap-y-4 motion-reduce:px-4 ${copy ? "motion-reduce:hidden" : ""}`}
              >
                <span className="absolute inset-x-0 top-7 border-t-2 border-dashed border-accent/35 motion-reduce:hidden" />
                {MAIN_STEPS.map((step, i) => {
                  const { label, Icon } = STEP_META[step];
                  return (
                    <span key={step} className="relative flex w-28 flex-col items-center gap-2.5 text-center">
                      <span className={`grid size-14 place-items-center rounded-2xl text-white ring-[6px] ring-accent-soft ${i % 2 ? "bg-vital" : "bg-brand"}`}>
                        <Icon className="size-7" />
                      </span>
                      <span className="text-sm font-bold text-ink">{label}</span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
