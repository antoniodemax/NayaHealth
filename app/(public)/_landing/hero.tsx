import { Search } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { FlagBadge, StatusBadge } from "@/components/status-badge";

export const WRAP = "mx-auto max-w-6xl px-4 sm:px-6";
export const CARD = "rounded-3xl bg-raised p-6";
// White text is only safe on the darker brand shades, so the panel stays between them; the hero adds its light glow behind the phone, where no text sits.
export const BRAND_PANEL = "rounded-[2.5rem] bg-[linear-gradient(120deg,var(--brand-strong),var(--brand))] text-white [&_:focus-visible]:outline-white";
const PILL = "inline-flex min-h-12 items-center justify-center rounded-full px-7 font-bold transition-colors duration-200";
export const PILL_PRIMARY = `${PILL} bg-accent text-accent-ink hover:bg-accent-strong`;
export const PILL_WHITE = `${PILL} bg-white text-brand-strong hover:bg-white/85`;

// Example screens are built from the app's own badges, so they can't drift from the real thing.
export function Phone({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div aria-hidden className={`w-56 shrink-0 rounded-[2rem] border-[6px] border-black/85 bg-surface p-4 text-left text-ink shadow-[0_24px_50px_rgb(0_0_0/0.3)] ${className}`}>
      <span className="mx-auto block h-1.5 w-14 rounded-full bg-line-strong/50" />
      <p className="mt-4 text-lg font-bold">{title}</p>
      <p className="text-xs text-muted">Example, synthetic data.</p>
      <div className="mt-3 space-y-2">{children}</div>
    </div>
  );
}

export function PhoneRow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-raised p-3">
      <p className="text-sm font-bold">{title}</p>
      <div className="mt-1.5 origin-left scale-90">{children}</div>
    </div>
  );
}

export function PatientPhone({ className }: { className?: string }) {
  return (
    <Phone title="My tests" className={className}>
      <PhoneRow title="Full blood count"><StatusBadge step="in_analysis" /></PhoneRow>
      <PhoneRow title="Urinalysis"><StatusBadge step="released_to_doctor" /></PhoneRow>
      <PhoneRow title="Blood sugar"><StatusBadge step="released_to_patient" /></PhoneRow>
    </Phone>
  );
}

export function ReceptionPhone({ className }: { className?: string }) {
  return (
    <Phone title="Find a patient" className={className}>
      <p className="flex min-h-10 items-center gap-2 rounded-full border border-line-strong bg-raised px-3 text-sm text-muted">
        <Search className="size-4" /> Baraka
      </p>
      <PhoneRow title="Baraka Otieno, 34"><StatusBadge step="in_analysis" flag="old" minutesLate={25} /></PhoneRow>
    </Phone>
  );
}

export function DoctorPhone({ className }: { className?: string }) {
  return (
    <Phone title="New results" className={className}>
      <PhoneRow title="Full blood count"><StatusBadge step="released_to_doctor" /></PhoneRow>
      <p className="flex min-h-10 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-ink">Release to patient</p>
    </Phone>
  );
}

const FLOATING = [
  { text: "Full blood count", badge: <StatusBadge step="in_analysis" />, at: "left-0 top-6" },
  { text: "Baraka Otieno, 34", badge: <FlagBadge flag="old" minutesLate={25} />, at: "left-10 top-32" },
  { text: "Blood sugar", badge: <StatusBadge step="released_to_patient" />, at: "-left-4 top-60" },
];

export function Hero() {
  return (
    <div className={`${WRAP} relative pt-6 pb-16 lg:pt-20`}>
      <span aria-hidden className="absolute top-0 -left-40 -z-10 hidden h-80 w-72 rounded-[5rem] bg-sunken lg:block" />
      <div className={`${BRAND_PANEL} relative grid gap-10 p-8 sm:p-12 lg:grid-cols-[minmax(0,1fr)_31rem] lg:p-16`}>
        <div className="flex flex-col justify-center">
          <h1 className="text-5xl leading-[1.02] font-extrabold tracking-[-0.03em] text-balance sm:text-6xl">Where&apos;s my result?</h1>
          <p className="mt-5 max-w-[40ch] text-lg text-white/90 text-pretty">
            Nimmi tracks every lab test at Guru Nanak Hospital, from the doctor&apos;s order to the patient&apos;s
            phone, and flags tests that stall.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/demo" className={`${PILL_WHITE} text-lg`}>Try the demo</Link>
            <a href="#how" className="inline-flex min-h-12 items-center rounded-full px-4 font-bold underline decoration-white/50 hover:decoration-white">How it works</a>
          </div>
        </div>

        <span aria-hidden className="absolute inset-y-0 right-0 hidden w-1/2 rounded-r-[2.5rem] bg-[radial-gradient(circle_at_85%_30%,var(--brand-light),transparent_65%)] opacity-70 lg:block" />

        {/* The phone rises out of the panel's top edge, where the reference has its photo. */}
        <div aria-hidden className="relative hidden lg:block">
          <PatientPhone className="absolute right-0 -top-28 w-60" />
          {FLOATING.map((f) => (
            <div key={f.text} className={`absolute ${f.at} rounded-2xl bg-raised px-4 py-3 text-ink shadow-[0_16px_36px_rgb(0_0_0/0.25)]`}>
              <p className="text-sm font-bold">{f.text}</p>
              <div className="mt-1">{f.badge}</div>
            </div>
          ))}
          <div className="h-80" />
        </div>
      </div>
    </div>
  );
}
