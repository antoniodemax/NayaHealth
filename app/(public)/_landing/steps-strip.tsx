import { Fragment } from "react";
import { MAIN_STEPS, STEP_META } from "@/components/status-badge";

// Decorative: the seven steps are listed for real under "How it works".
export function StepsStrip() {
  return (
    <div aria-hidden className="overflow-hidden border-y border-line bg-raised py-5">
      <div className="flex w-max motion-safe:animate-marquee">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-8 pr-8 text-3xl font-bold tracking-tight whitespace-nowrap sm:text-4xl">
            {MAIN_STEPS.map((step) => (
              <Fragment key={step}>
                <span>{STEP_META[step].label}</span>
                <span className="size-3 rounded-full border border-ink bg-step-current" />
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
