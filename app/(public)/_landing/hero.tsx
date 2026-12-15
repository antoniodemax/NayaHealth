import { ArrowDownRight, ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { FlagBadge, MAIN_STEPS, StatusBadge } from "@/components/status-badge";
import { StepTracker } from "@/components/step-tracker";

export const WRAP = "mx-auto max-w-6xl px-4 sm:px-6";
export const CARD = "rounded-3xl bg-raised p-6";
const PILL = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 font-bold transition-colors duration-200";
export const PILL_PRIMARY = `${PILL} bg-accent text-accent-ink hover:bg-accent-strong`;
export const PILL_GHOST = `${PILL} border-2 border-accent text-accent hover:bg-accent-soft`;
export const ROUND = "inline-flex size-12 shrink-0 items-center justify-center rounded-full transition-colors duration-200";

const ROLE_CHIPS = ["Reception", "Nurse", "Doctor", "Lab", "Accounts", "Patient"];
const CURRENT = MAIN_STEPS.indexOf("in_analysis");

// Baraka's full blood count is the same example as the cards beside it; the other two rows are his later steps.
const PHONE_TESTS = [
  { name: "Full blood count", step: "in_analysis" },
  { name: "Urinalysis", step: "released_to_doctor" },
  { name: "Blood sugar", step: "released_to_patient" },
] as const;

function SevenSteps() {
  return (
    <div aria-hidden className="mt-4 flex h-24 items-end gap-1.5">
      {MAIN_STEPS.map((step, i) => (
        <span
          key={step}
          style={{ height: `${34 + i * 11}%` }}
          className={`flex-1 rounded-full ${
            i < CURRENT ? "bg-white" : i === CURRENT ? "border-2 border-[#1f1416] bg-step-current" : "bg-white/30"
          }`}
        />
      ))}
    </div>
  );
}

function TurningBadge() {
  return (
    <div aria-hidden className="relative grid size-28 shrink-0 place-items-center rounded-full bg-raised text-ink shadow-[0_10px_30px_rgb(0_0_0/0.25)]">
      <svg viewBox="0 0 120 120" className="absolute inset-0 motion-safe:animate-turn">
        <path id="badge-ring" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0" fill="none" />
        <text fontSize="11.5" fontWeight="700" letterSpacing="1.2" fill="currentColor">
          <textPath href="#badge-ring" textLength="262">Status for many · values for few ·</textPath>
        </text>
      </svg>
      <ArrowDownRight className="size-6 text-accent" />
    </div>
  );
}

function PhoneMock() {
  return (
    <div aria-hidden className="w-56 rounded-[2rem] border-[6px] border-black/80 bg-surface p-4 text-ink shadow-[0_24px_50px_rgb(0_0_0/0.35)]">
      <span className="mx-auto block h-1.5 w-14 rounded-full bg-line-strong/50" />
      <p className="mt-4 text-lg font-bold">My tests</p>
      <p className="text-xs text-muted">Example, synthetic data.</p>
      <ul className="mt-3 space-y-2">
        {PHONE_TESTS.map((t) => (
          <li key={t.name} className="rounded-2xl bg-raised p-3">
            <p className="text-sm font-bold">{t.name}</p>
            <div className="mt-1.5 origin-left scale-90"><StatusBadge step={t.step} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Hero() {
  return (
    <div className={`${WRAP} pt-8 pb-16 md:pt-12`}>
      <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
        <div>
          <h1 className="text-5xl leading-[1.02] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl lg:text-7xl">
            Where&apos;s my result?
          </h1>
          <p className="mt-5 max-w-[44ch] text-lg text-muted text-pretty sm:text-xl">
            Nimmi tracks every lab test at Guru Nanak Hospital, from the doctor&apos;s order to the patient&apos;s
            phone, and flags tests that stall.
          </p>
        </div>

        <div className="grid gap-3 min-[26rem]:grid-cols-2 sm:max-w-md lg:w-[26rem]">
          <figure className={`${CARD} flex flex-col p-5`}>
            <p className="font-bold">Full blood count</p>
            <p className="text-sm text-muted">Baraka Otieno, 34</p>
            <div className="mt-3 flex-1"><FlagBadge flag="old" minutesLate={25} /></div>
            <figcaption className="mt-3 text-xs text-muted">Example, synthetic data.</figcaption>
          </figure>
          <div className="rounded-3xl bg-brand p-5 text-white">
            <p className="text-sm font-bold">Every test</p>
            <p className="text-3xl leading-none font-extrabold tracking-tight">7 steps</p>
            <SevenSteps />
          </div>
        </div>
      </div>

      <div className="relative mt-8 overflow-hidden rounded-[2rem] bg-brand-deep text-white [&_:focus-visible]:outline-white">
        <svg aria-hidden className="absolute inset-0 size-full text-white/[0.045]">
          <pattern id="hero-pills" width="112" height="190" patternUnits="userSpaceOnUse">
            <rect x="8" y="8" width="96" height="174" rx="48" fill="currentColor" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#hero-pills)" />
        </svg>

        <div className="relative grid gap-8 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,19rem)_auto] lg:gap-10 lg:p-10">
          <div className="flex flex-col">
            <dl className="space-y-6">
              <div>
                <dt className="text-5xl leading-none font-extrabold tracking-tight">24/7</dt>
                <dd className="mt-2 max-w-[22ch] text-white/80">The hospital is open day and night.</dd>
              </div>
              <div>
                <dt className="text-5xl leading-none font-extrabold tracking-tight">7 steps</dt>
                <dd className="mt-2 max-w-[24ch] text-white/80">From the doctor&apos;s order to the patient&apos;s phone.</dd>
              </div>
            </dl>
            <div className="mt-8 flex items-center gap-2 md:mt-auto md:pt-8">
              <Link href="/demo" className={`${PILL_PRIMARY} text-lg`}>Try the demo</Link>
              <Link href="/demo" aria-label="Try Ask Nimmi in the demo" className={`${ROUND} bg-white text-brand hover:bg-white/85`}>
                <MessageCircle aria-hidden className="size-6" fill="currentColor" />
              </Link>
            </div>
          </div>

          <figure className="self-center rounded-3xl bg-raised p-5 text-ink shadow-[0_24px_50px_rgb(0_0_0/0.3)]">
            <p className="font-bold">Full blood count</p>
            <p className="text-sm text-muted">Baraka Otieno, 34</p>
            <div className="mt-4 text-sm">
              <StepTracker current="in_analysis" orientation="vertical" />
            </div>
            <figcaption className="border-t border-line pt-2 text-xs text-muted">Example, synthetic data.</figcaption>
          </figure>

          <div className="hidden flex-col items-end justify-between gap-6 lg:flex">
            <TurningBadge />
            <PhoneMock />
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="py-2 lg:pr-6">
          <h2 className="text-lg font-bold">Every role gets its own screen</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {ROLE_CHIPS.map((role) => (
              <li key={role}>
                <a href="#roles" className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-bold text-surface transition-colors duration-200 hover:bg-accent hover:text-accent-ink">
                  {role}
                  <ArrowUpRight aria-hidden className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={CARD}>
          <h2 className="text-lg font-bold">Past its usual time</h2>
          <p className="mt-1 text-muted text-pretty">The test has been in its step longer than its usual turnaround time.</p>
          <p className="mt-4"><FlagBadge flag="old" /></p>
        </div>
        <div className={CARD}>
          <h2 className="text-lg font-bold">Fallen out of the flow</h2>
          <p className="mt-1 text-muted text-pretty">
            The test was ordered but never got past Paid by the end of the visit, or within 24 hours for an admitted patient.
          </p>
          <p className="mt-4"><FlagBadge flag="missing" /></p>
        </div>
      </div>
    </div>
  );
}
