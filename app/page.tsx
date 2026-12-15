import { Check, ChevronDown, EyeOff, FileLock2, MessageCircle, MessageSquareQuote, ScrollText, X } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { DemoCardList, DemoCards } from "@/app/(public)/_landing/demo-cards";
import { CARD, Hero, PILL_GHOST, PILL_PRIMARY, ROUND, WRAP } from "@/app/(public)/_landing/hero";
import { DOTS, Pulse } from "@/app/(public)/_landing/hero-art";
import { StepsStrip } from "@/app/(public)/_landing/steps-strip";
import { PilotForm } from "@/app/(public)/_landing/pilot-form";
import { SiteHeader } from "@/app/(public)/_landing/site-header";
import { SiteFooter } from "@/app/(public)/_landing/site-footer";
import { MAIN_STEPS, STEP_META } from "@/components/status-badge";
import { WelcomeToast } from "@/components/welcome-toast";
import { readViewer } from "@/lib/access";
import { homeFor } from "@/lib/policy";

// Signed-in staff can still read the landing page (the logo always leads here), with a way back to work.
async function SignedInRedirect() {
  const viewer = await readViewer();
  if (!viewer) return null;
  const home = homeFor(viewer.role);
  if (!home) return <WelcomeToast />;
  return (
    <Link
      href={home}
      className="fixed right-4 bottom-4 z-30 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 font-bold text-accent-ink shadow-[var(--shadow-brand)]"
    >
      Open my dashboard <span aria-hidden>→</span>
    </Link>
  );
}

const WHO_MOVES: Record<(typeof MAIN_STEPS)[number], string> = {
  ordered: "The doctor orders the test.",
  paid: "Accounts confirms payment: cash, M-Pesa, insurance or SHA.",
  sample_collected: "A nurse or the lab takes the sample.",
  in_analysis: "The lab runs the test.",
  verified: "A lab technician checks the value.",
  released_to_doctor: "The doctor reads the result.",
  released_to_patient: "The doctor releases it to the patient's phone.",
};

const ROLES = [
  { role: "Reception", helps: "Answers “where’s my result?” at a busy desk in seconds, from a name, phone number or patient code." },
  { role: "Nurse", helps: "Collects samples, follows assigned patients, and covers the desk when it is busy." },
  { role: "Doctor", helps: "Orders tests, sees new results for their own patients first, and releases them to the patient." },
  { role: "Lab", helps: "Works the bench queue, records and verifies values, and sends back samples that can't be tested." },
  { role: "Accounts", helps: "Clears payment so a test can go ahead, without ever seeing a result." },
  { role: "Patient", helps: "Follows each test on their own phone, and sees the value once their doctor releases it." },
];

const ACCESS = [
  { role: "Reception", sees: false, step: "Yes", value: "Never" },
  { role: "Accounts", sees: false, step: "Payment only", value: "Never. Sees the test name and price." },
  { role: "Nurse", sees: true, step: "Yes", value: "Only for patients assigned to them" },
  { role: "Doctor", sees: true, step: "Own patients", value: "Own patients" },
  { role: "Lab", sees: true, step: "Tests on the bench", value: "To record and verify them" },
  { role: "Patient", sees: true, step: "Own tests", value: "After the doctor releases them" },
];

// Nimmi has no real users yet (PRODUCT.md: no invented testimonials), so these are labelled design scenarios.
const SCENARIOS = [
  {
    who: "Wanjiru, reception",
    story:
      "A mother asks about her son's blood test. Wanjiru types the patient code from his card and sees In analysis, 25 minutes over. She tells her the lab is on it, without picking up the phone.",
  },
  {
    who: "Dr Kamau, doctor",
    story:
      "Between patients, Dr Kamau opens New results, reads Baraka's full blood count, and releases it to him with one confirmation.",
  },
  {
    who: "Baraka, patient",
    story:
      "In the waiting area Baraka checks his phone. His test says With doctor, so he waits for his name instead of queueing at reception.",
  },
];

const FAQ = [
  { q: "Is this real patient data?", a: "No. Every patient, test and result on this site is synthetic. Nimmi has no real users yet." },
  {
    q: "Who can see my result?",
    a: "Your doctor and the care team assigned to you, the lab while it records and verifies it, and you once your doctor releases it. Reception and accounts only see the step.",
  },
  {
    q: "How does a patient start?",
    a: "Sign in with your phone or email, then link your record with the patient code on your card and the last 4 digits of the phone number you gave the hospital.",
  },
  { q: "Do patients need to install an app?", a: "No. Nimmi opens in the phone's browser and is built to stay light on slow mobile data." },
  { q: "Are real text messages sent?", a: "Not in this demo. The one-time code that opens a result is shown on screen instead." },
  { q: "Which languages does it use?", a: "English for now. A Kiswahili voice assistant is planned." },
];

// The three steps floated over the pulse line: the first, the one the examples sit on, and the last.
const FLOATING = [
  { step: "ordered", at: "md:top-6 md:left-6" },
  { step: "in_analysis", at: "md:top-1/2 md:right-6 md:-translate-y-1/2" },
  { step: "released_to_patient", at: "md:bottom-6 md:left-16" },
] as const;

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-20 ${WRAP} py-12 md:py-16`}>
      <div className="md:flex md:items-end md:justify-between md:gap-12">
        <h2 id={`${id}-title`} className="max-w-[20ch] text-3xl leading-[1.08] font-bold tracking-tight text-balance md:text-[2.75rem]">{title}</h2>
        {intro && <p className="mt-3 max-w-[42ch] text-muted text-pretty md:mt-0 md:pb-1">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <Suspense>
        <SignedInRedirect />
      </Suspense>

      <SiteHeader />

      <main id="main" className="flex-1">
        <Hero />

        <Section id="desk" title="What changes at the desk">
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-sunken p-6 sm:p-8">
              <h3 className="text-xl font-bold">Today</h3>
              <ul className="mt-4 space-y-3 text-muted">
                {["Patients queue at reception to ask if their result is ready.", "Reception phones the lab, and the lab looks through the bench.", "A test that stalled stays unnoticed until a patient complains."].map((t) => (
                  <li key={t} className="flex gap-3"><X aria-hidden className="mt-0.5 size-5 shrink-0" />{t}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl bg-brand-deep p-6 text-white sm:p-8">
              <h3 className="text-xl font-bold">With Nimmi</h3>
              <ul className="mt-4 space-y-3 text-white/85">
                {["Reception searches a name, phone or patient code and reads the step.", "Patients follow their own tests on their phone.", "Old and missing tests are listed for staff, without anyone asking."].map((t) => (
                  <li key={t} className="flex gap-3"><Check aria-hidden className="mt-0.5 size-5 shrink-0 text-step-current" />{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        <section id="how" aria-labelledby="how-title" className={`scroll-mt-20 ${WRAP} py-12 md:py-16`}>
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <h2 id="how-title" className="max-w-[16ch] text-3xl leading-[1.08] font-bold tracking-tight text-balance md:text-[2.75rem]">
                How it works: seven steps, one answer
              </h2>
              <p className="mt-4 max-w-[46ch] text-muted text-pretty">
                Each test moves through the same steps. Whoever does the work moves the test, so the step is always current.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href="/demo" className={PILL_PRIMARY}>Try the demo</Link>
                <a href="#privacy" className={PILL_GHOST}>Who sees what</a>
              </div>
            </div>
            <div className="relative grid gap-3 rounded-[2rem] bg-sunken p-5 md:block md:h-[24rem]" style={DOTS}>
              <Pulse className="absolute inset-x-6 top-1/2 hidden h-40 w-[calc(100%-3rem)] -translate-y-1/2 md:block" />
              {FLOATING.map(({ step, at }) => {
                const { label, Icon } = STEP_META[step];
                return (
                  <div key={step} className={`flex max-w-xs items-start gap-3 rounded-2xl bg-raised p-4 shadow-[var(--shadow-brand)] md:absolute ${at}`}>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <p><span className="block font-bold">{label}</span><span className="text-sm text-muted">{WHO_MOVES[step]}</span></p>
                  </div>
                );
              })}
            </div>
          </div>

          <ol className={`${CARD} mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4`}>
            {MAIN_STEPS.map((step, i) => {
              const { label, Icon } = STEP_META[step];
              return (
                <li key={step}>
                  <p className="flex items-center gap-2 font-bold">
                    <Icon aria-hidden className="size-5 shrink-0 text-accent" />
                    <span className="sr-only">Step {i + 1}: </span>
                    {label}
                  </p>
                  <p className="mt-1 text-muted text-pretty">{WHO_MOVES[step]}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <div className={`${WRAP} grid gap-4 py-4 md:grid-cols-3`}>
          <div className={CARD}>
            <h2 className="text-2xl leading-tight font-bold tracking-tight">Status for many, values for few</h2>
            <ul className="mt-5 space-y-2">
              {ACCESS.map((r) => (
                <li key={r.role} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 text-sm">
                  <span className="font-bold">{r.role}</span>
                  <span aria-hidden className={`h-3 rounded-full ${r.sees ? "bg-accent" : "border border-dashed border-line-strong"}`} />
                  <span className="text-muted">{r.sees ? "Sees the value" : "Never"}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={`${CARD} flex flex-col items-center text-center`}>
            <h2 className="text-2xl leading-tight font-bold tracking-tight">Try every role</h2>
            <ul aria-hidden className="mt-6 flex flex-1 items-center justify-center -space-x-2">
              {ROLES.map((r, i) => (
                <li key={r.role} className={`grid place-items-center rounded-full border-4 border-raised bg-accent-soft font-bold text-accent ${i === 2 || i === 3 ? "size-16 text-xl" : "size-12"}`}>
                  {r.role[0]}
                </li>
              ))}
            </ul>
            <Link href="/demo" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-ink px-8 font-bold text-surface transition-colors duration-200 hover:bg-accent hover:text-accent-ink">
              Try the demo
            </Link>
          </div>
          <div className={`${CARD} flex flex-col`}>
            <h2 className="text-2xl leading-tight font-bold tracking-tight">Follow your own tests</h2>
            <p className="mt-3 flex-1 text-muted text-pretty">{ROLES[5].helps}</p>
            <Link href="/demo" aria-label="Try Ask Nimmi in the demo" className={`${ROUND} mt-6 bg-accent text-accent-ink hover:bg-accent-strong`}>
              <MessageCircle aria-hidden className="size-6" fill="currentColor" />
            </Link>
          </div>
        </div>

        <Section id="roles" title="Who it helps" intro="Every role gets its own screen, opened on the question that role is asked most.">
          <dl className={`${CARD} mt-8 grid gap-x-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-3`}>
            {ROLES.map((r) => (
              <div key={r.role} className="border-b border-line py-5 last:border-0 sm:nth-last-[-n+2]:border-0 lg:nth-last-[-n+3]:border-0">
                <dt className="text-lg font-bold">{r.role}</dt>
                <dd className="mt-1 text-muted text-pretty">{r.helps}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section
          id="privacy"
          title="Privacy by design: status for many, values for few"
          intro="Knowing where a test is helps many people. The result itself belongs to the patient and their care team."
        >
          <div className="mt-8 overflow-hidden rounded-3xl bg-raised">
            <table className="w-full text-left text-sm sm:text-base">
              <caption className="sr-only">Who sees a test&apos;s step and who sees its value</caption>
              <thead className="bg-brand-deep text-white">
                <tr>
                  <th scope="col" className="px-4 py-4 align-top sm:px-6">Role</th>
                  <th scope="col" className="px-4 py-4 align-top sm:px-6">Sees the step</th>
                  <th scope="col" className="px-4 py-4 align-top sm:px-6">Sees the value</th>
                </tr>
              </thead>
              <tbody>
                {ACCESS.map((r) => (
                  <tr key={r.role} className="border-t border-line">
                    <th scope="row" className="px-4 py-3.5 align-top sm:px-6">{r.role}</th>
                    <td className="px-4 py-3.5 align-top sm:px-6">{r.step}</td>
                    <td className="px-4 py-3.5 align-top sm:px-6">{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            <li className="flex gap-3">
              <ScrollText aria-hidden className="mt-0.5 size-6 shrink-0 text-accent" />
              <p><strong>Every view is logged.</strong> <span className="text-muted">Who opened what, and when, including attempts that were refused.</span></p>
            </li>
            <li className="flex gap-3">
              <FileLock2 aria-hidden className="mt-0.5 size-6 shrink-0 text-accent" />
              <p><strong>No admin can read results.</strong> <span className="text-muted">There is no role above the access rules.</span></p>
            </li>
            <li className="flex gap-3">
              <EyeOff aria-hidden className="mt-0.5 size-6 shrink-0 text-accent" />
              <p><strong>Sensitive tests stay private.</strong> <span className="text-muted">Outside the care team they show only as &ldquo;Confidential test&rdquo;.</span></p>
            </li>
          </ul>
        </Section>

        <Section
          id="scenarios"
          title="Illustrative scenarios from the Guru Nanak pilot design"
          intro="Nimmi has no real users yet. These are the moments it is designed for, not quotes from real people."
        >
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {SCENARIOS.map((s) => (
              <li key={s.who} className={`${CARD} flex flex-col`}>
                <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line-strong/50 bg-sunken px-2.5 py-0.5 text-sm font-bold text-muted">
                  <MessageSquareQuote aria-hidden className="size-4" />
                  Scenario — not a real quote
                </p>
                <p className="mt-4 flex-1 text-pretty">{s.story}</p>
                <p className="mt-4 font-bold">{s.who}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-muted">Pilot feedback will appear here.</p>
        </Section>

        <Section
          id="demo"
          title="Try the demo"
          intro="Pick a role to sign in as its demo account and land on that role's own screen. All patients and results are synthetic."
        >
          <Suspense fallback={<DemoCardList enabled={false} loading />}>
            <DemoCards searchParams={searchParams} />
          </Suspense>
        </Section>

        <Section id="faq" title="Questions">
          <div className={`${CARD} mt-8 divide-y divide-line py-2 sm:px-8`}>
            {FAQ.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown aria-hidden className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="max-w-[65ch] pb-5 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </Section>

        <section id="hospitals" aria-labelledby="hospitals-title" className={`scroll-mt-20 ${WRAP} pt-12 pb-20 md:pt-16`}>
          <div className="grid gap-10 rounded-[2rem] bg-accent-soft p-6 sm:p-10 md:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 id="hospitals-title" className="text-3xl leading-[1.08] font-bold tracking-tight text-balance md:text-4xl">
                For hospitals: bring Nimmi to yours
              </h2>
              <p className="mt-4 max-w-[45ch] text-ink/80">
                Nimmi runs at Guru Nanak Hospital first. Setting it up for other hospitals is on our roadmap. Leave a
                contact and we will call you about a pilot.
              </p>
              <p className="mt-3 max-w-[45ch] text-sm text-ink/80">We only ask for a contact. Please don&apos;t send patient details.</p>
            </div>
            <PilotForm />
          </div>
        </section>
      </main>

      <StepsStrip />
      <SiteFooter />
    </>
  );
}
