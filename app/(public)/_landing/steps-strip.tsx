import { MAIN_STEPS, STEP_META } from "@/components/status-badge";

// Decorative: the seven steps are listed for real under "How it works". Each carries the icon the app uses for it.
export function StepsStrip() {
  return (
    <div aria-hidden className="overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div className="flex w-max motion-safe:animate-marquee motion-reduce:w-full">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className={`flex shrink-0 gap-14 pr-14 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-x-8 motion-reduce:gap-y-4 motion-reduce:px-4 ${copy ? "motion-reduce:hidden" : ""}`}
          >
            {MAIN_STEPS.map((step, i) => {
              const { label, Icon } = STEP_META[step];
              return (
                <span key={step} className="flex w-28 flex-col items-center gap-2.5 text-center">
                  <span className={`grid size-14 place-items-center rounded-2xl text-white ${i % 2 ? "bg-vital" : "bg-brand"}`}>
                    <Icon className="size-7" />
                  </span>
                  <span className="text-sm font-bold text-muted">{label}</span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
