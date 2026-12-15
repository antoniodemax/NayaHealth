import { ChevronDown, EyeOff, FileLock2, MessageSquareQuote, ScrollText, Search, Smartphone, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { DemoCardList, DemoCards } from "@/app/(public)/_landing/demo-cards";
import { BRAND_PANEL, CARD, DoctorPhone, Hero, PatientPhone, PILL_VITAL, ReceptionPhone, WRAP } from "@/app/(public)/_landing/hero";
import { Capsule, SampleTube, Tablet } from "@/app/(public)/_landing/medical-art";
import { StepsStrip } from "@/app/(public)/_landing/steps-strip";
import { PilotForm } from "@/app/(public)/_landing/pilot-form";
import { SiteHeader } from "@/app/(public)/_landing/site-header";
import { SiteFooter } from "@/app/(public)/_landing/site-footer";
import { FlagBadge, MAIN_STEPS, STEP_META } from "@/components/status-badge";
import { StepTracker } from "@/components/step-tracker";
import { WelcomeToast } from "@/components/welcome-toast";
import { readViewer } from "@/lib/access";
import { homeFor } from "@/lib/policy";

// A signed-in visitor with no dashboard yet gets the welcome toast; the header carries the way back to work.
async function SignedInWelcome() {
  const viewer = await readViewer();
  if (!viewer || homeFor(viewer.role)) return null;
  return <WelcomeToast />;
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
  { role: "Reception", step: "Yes", value: "Never" },
  { role: "Accounts", step: "Payment only", value: "Never. Sees the test name and price." },
  { role: "Nurse", step: "Yes", value: "Only for patients assigned to them" },
  { role: "Doctor", step: "Own patients", value: "Own patients" },
  { role: "Lab", step: "Tests on the bench", value: "To record and verify them" },
  { role: "Patient", step: "Own tests", value: "After the doctor releases them" },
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

const DESK = [
  { Icon: Search, title: "Search and read the step", text: "Reception searches a name, phone or patient code and reads the step." },
  { Icon: Smartphone, title: "Patients follow along", text: "Patients follow their own tests on their phone." },
  { Icon: TriangleAlert, title: "Stuck tests come to you", text: "Old and missing tests are listed for staff, without anyone asking." },
  { Icon: EyeOff, title: "Values stay with the care team", text: "Reception and accounts only see the step." },
];

const PRIVACY = [
  { Icon: ScrollText, title: "Every view is logged.", text: "Who opened what, and when, including attempts that were refused." },
  { Icon: FileLock2, title: "No admin can read results.", text: "There is no role above the access rules." },
  { Icon: EyeOff, title: "Sensitive tests stay private.", text: "Outside the care team they show only as “Confidential test”." },
];

const H2 = "text-3xl leading-[1.1] font-bold tracking-tight text-balance md:text-[2.5rem]";

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-20 ${WRAP} py-12 md:py-16`}>
      <div className="md:flex md:items-end md:justify-between md:gap-12">
        <h2 id={`${id}-title`} className={`max-w-[20ch] ${H2}`}>{title}</h2>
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
        <SignedInWelcome />
      </Suspense>

      <SiteHeader />

      <main id="main" className="flex-1 overflow-x-clip">
        <Hero />
        <StepsStrip />

        <section id="desk" aria-labelledby="desk-title" className={`scroll-mt-20 ${WRAP} grid items-center gap-12 py-12 md:py-16 lg:grid-cols-2`}>
          <div className="relative mx-auto w-full max-w-md pb-8 pl-8">
            <span aria-hidden className="absolute bottom-0 left-0 h-40 w-44 rounded-[2.5rem] rounded-tr-none bg-ink" />
            <Capsule className="absolute -top-6 -right-4 z-10 w-28 rotate-[24deg]" />
            <Tablet className="absolute right-6 -bottom-2 z-10 w-12" />
            <div className="relative rounded-[2.5rem] rounded-tl-none bg-[linear-gradient(160deg,var(--brand)_0%,var(--brand-light)_100%)] p-6 sm:p-8">
              <figure className="rounded-3xl bg-raised p-5 text-ink shadow-[0_24px_50px_rgb(0_0_0/0.25)]">
                <p className="font-bold">Full blood count</p>
                <p className="text-sm text-muted">Baraka Otieno, 34</p>
                <div className="mt-4 text-sm">
                  <StepTracker current="in_analysis" orientation="vertical" />
                </div>
                <figcaption className="border-t border-line pt-2 text-xs text-muted">Example, synthetic data.</figcaption>
              </figure>
            </div>
          </div>
          <div>
            <h2 id="desk-title" className={H2}>
              What changes <span className="text-accent">at the desk</span>
            </h2>
            <p className="mt-3 max-w-[52ch] text-muted text-pretty">
              Today, patients queue at reception to ask if their result is ready, reception phones the lab, and a test
              that stalled stays unnoticed until a patient complains.
            </p>
            <ul className="mt-6 space-y-3">
              {DESK.map(({ Icon, title, text }) => (
                <li key={title} className="flex items-center gap-4 rounded-2xl border border-line bg-raised p-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-accent-ink">
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <p><span className="block font-bold">{title}</span><span className="text-sm text-muted">{text}</span></p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="privacy" aria-labelledby="privacy-title" className={`scroll-mt-20 ${WRAP} grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]`}>
          <div>
            <h2 id="privacy-title" className={H2}>Privacy by design: status for many, values for few</h2>
            <p className="mt-3 max-w-[46ch] text-muted text-pretty">
              Knowing where a test is helps many people. The result itself belongs to the patient and their care team.
            </p>
            <ul className="mt-6 space-y-3">
              {PRIVACY.map(({ Icon, title, text }) => (
                <li key={title} className="flex items-center gap-4 rounded-2xl border-2 border-accent/35 p-4">
                  <Icon aria-hidden className="size-8 shrink-0 text-accent" />
                  <p><strong>{title}</strong> <span className="text-muted">{text}</span></p>
                </li>
              ))}
            </ul>
          </div>
          <div className="overflow-hidden rounded-3xl bg-raised shadow-[var(--shadow-brand)]">
            <table className="w-full text-left text-sm sm:text-base">
              <caption className="sr-only">Who sees a test&apos;s step and who sees its value</caption>
              <thead className="bg-brand text-white">
                <tr>
                  <th scope="col" className="px-4 py-4 align-top sm:px-5">Role</th>
                  <th scope="col" className="px-4 py-4 align-top sm:px-5">Sees the step</th>
                  <th scope="col" className="px-4 py-4 align-top sm:px-5">Sees the value</th>
                </tr>
              </thead>
              <tbody>
                {ACCESS.map((r) => (
                  <tr key={r.role} className="border-t border-line">
                    <th scope="row" className="px-4 py-3.5 align-top sm:px-5">{r.role}</th>
                    <td className="px-4 py-3.5 align-top sm:px-5">{r.step}</td>
                    <td className="px-4 py-3.5 align-top sm:px-5">{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="how" aria-labelledby="how-title" className={`scroll-mt-20 ${WRAP} py-12 md:py-16`}>
          <div className={`${BRAND_PANEL} relative overflow-hidden px-6 pt-10 sm:px-10 sm:pt-14`}>
            <SampleTube className="absolute top-8 left-8 hidden w-8 rotate-[-16deg] lg:block" />
            <Capsule className="absolute top-10 right-10 hidden w-24 rotate-[18deg] lg:block" />
            <h2 id="how-title" className={`mx-auto max-w-[22ch] text-center ${H2}`}>How it works: seven steps, one answer</h2>
            <p className="mx-auto mt-3 max-w-[52ch] text-center text-white/90 text-pretty">
              Each test moves through the same steps. Whoever does the work moves the test, so the step is always current.
            </p>
            <ol className="relative mt-10 grid gap-5 lg:grid-cols-7 lg:gap-3">
              <span aria-hidden className="absolute top-5 right-[7%] left-[7%] hidden h-0.5 bg-white/40 lg:block" />
              {MAIN_STEPS.map((step, i) => (
                <li key={step} className="relative flex gap-4 lg:flex-col lg:items-center lg:gap-3 lg:text-center">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#06262c] font-bold text-white ring-4 ring-white/25">{i + 1}</span>
                  <p>
                    <span className="inline-block rounded-full bg-white px-3 py-1 text-sm font-bold text-[#10222a]">{STEP_META[step].label}</span>
                    <span className="mt-1.5 block text-sm text-white/90 text-pretty">{WHO_MOVES[step]}</span>
                  </p>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex justify-center gap-6 lg:gap-12">
              <ReceptionPhone className="-mb-10 hidden md:block" />
              <DoctorPhone className="-mb-10 hidden md:block" />
              <PatientPhone className="-mb-24" />
            </div>
          </div>

          <h3 className="mt-12 text-2xl font-bold tracking-tight">Stuck tests come to you</h3>
          <dl className="mt-4 grid gap-4 md:grid-cols-2">
            <div className={CARD}>
              <dt><FlagBadge flag="old" /></dt>
              <dd className="mt-3 max-w-[50ch] text-muted">The test has been in its step longer than its usual turnaround time.</dd>
            </div>
            <div className={CARD}>
              <dt><FlagBadge flag="missing" /></dt>
              <dd className="mt-3 max-w-[50ch] text-muted">
                The test was ordered but never got past Paid by the end of the visit, or within 24 hours for an admitted patient.
              </dd>
            </div>
          </dl>
          <p className="mt-8 text-center"><Link href="/demo" className={PILL_VITAL}>Try the demo</Link></p>
        </section>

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
          id="scenarios"
          title="Illustrative scenarios from the pilot design"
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
                Nimmi starts with one pilot hospital. Setting it up for other hospitals is on our roadmap. Leave a
                contact and we will call you about a pilot.
              </p>
              <p className="mt-3 max-w-[45ch] text-sm text-ink/80">We only ask for a contact. Please don&apos;t send patient details.</p>
            </div>
            <PilotForm />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
