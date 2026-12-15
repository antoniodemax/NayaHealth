import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "../_landing/site-footer";
import { SiteHeader } from "../_landing/site-header";

export const metadata: Metadata = { title: "Data protection policy · Naya Health" };

const UPDATED = "15 December 2026";

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-line py-8">
      <h2 id={`${id}-title`} className="text-2xl font-bold tracking-tight">{title}</h2>
      <div className="mt-3 max-w-[70ch] space-y-3 text-pretty [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">{children}</div>
    </section>
  );
}

export default function DataProtectionPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">Data protection policy</h1>
          <p className="mt-4 text-muted">Last updated {UPDATED}.</p>

          <div className="mt-6 rounded-2xl border border-old/40 bg-old-soft p-5">
            <p>
              <strong>Naya Health holds no real patient data today.</strong> Every patient, test and result in this
              build is synthetic. This policy describes how the system handles information, and it applies in full
              from the day a hospital uses it with real patients. It has not yet been reviewed by a lawyer; that
              review, and the items marked &ldquo;before real use&rdquo; below, come first.
            </p>
          </div>

          <div className="mt-8">
            <Part id="law" title="1. The law we follow">
              <p>
                Naya Health is built for hospitals in Kenya and follows the Data Protection Act, 2019. The Act treats
                health data as sensitive personal data, and allows it to be processed by or under a health
                professional who owes the patient a duty of confidentiality. The hospital decides why and how patient
                information is used (it is the data controller); Naya Health processes it on the hospital&apos;s
                behalf.
              </p>
            </Part>

            <Part id="what" title="2. What information is held">
              <ul>
                <li><strong>Patient register:</strong> name, phone number, national ID number, age, sex and patient code.</li>
                <li><strong>Care records:</strong> visits, triage readings, lab tests and their steps, result values, notes and prescriptions.</li>
                <li><strong>Payments:</strong> the test, its price, the payment method and time. No card or M-Pesa PIN details.</li>
                <li><strong>Staff accounts:</strong> name, sign-in details and role.</li>
                <li><strong>The access log:</strong> who opened which record, when, and whether it was allowed.</li>
              </ul>
            </Part>

            <Part id="why" title="3. Why it is used">
              <p>
                Only to provide care at the hospital: to track each lab test from order to release, to tell staff
                which tests are old or missing, and to let patients follow their own tests. It is not sold, not used
                for advertising, and not used to make decisions about a patient without a person involved.
              </p>
            </Part>

            <Part id="who" title="4. Who can see what">
              <p>
                Access is need-to-know and is checked on the server every time, not just hidden on the screen. The
                step a test has reached is visible to the staff who need it. The result value reaches only the care
                team, the lab while it records and verifies it, and the patient once the doctor releases it.
                Reception and accounts never see a value. There is no administrator role that can read results.
                Sensitive tests show only as &ldquo;Confidential test&rdquo; outside the care team. The full table is on the{" "}
                <Link href="/#privacy">home page</Link>.
              </p>
            </Part>

            <Part id="security" title="5. How it is protected">
              <ul>
                <li><strong>Encryption in transit:</strong> all traffic between your device, the app and the database uses TLS (HTTPS). The database refuses unencrypted connections.</li>
                <li><strong>Encryption at rest:</strong> the database provider encrypts all stored data with AES-256.</li>
                <li><strong>Sign-in:</strong> handled by a dedicated identity provider; Naya Health never stores passwords.</li>
                <li><strong>Result codes:</strong> the one-time code that opens a released result is stored only as a hash, expires after 10 minutes, and locks after 5 wrong tries.</li>
                <li><strong>Every view is logged,</strong> including attempts that were refused.</li>
                <li><strong>A tamper-evident chain over the access log</strong> (next section).</li>
              </ul>
            </Part>

            <Part id="chain" title="6. The access log chain">
              <p>
                The access log is protected with the technique at the heart of a blockchain. Entries are sealed into
                blocks, and each block carries a cryptographic fingerprint (a SHA-256 hash) of its entries and of the
                block before it. Changing, deleting or inserting a sealed entry changes its block&apos;s fingerprint
                and breaks every block after it, so the change shows up the next time the chain is checked. Staff can
                recompute the whole chain at any time from their dashboard.
              </p>
              <p>
                The chain is private to the hospital&apos;s own database. It holds fingerprints, counts, and the id and time of the last entry in each block: no
                names, no results, and nothing is published to a public blockchain. That is deliberate. Data written
                to a public chain can never be corrected or erased, which would take away rights the law gives
                patients. A chain proves that records were not altered; it does not encrypt them. Encryption is done
                by the measures in section 5.
              </p>
              <p>
                The chain has limits. New entries are not protected until they are sealed, and because the chain is
                kept in the same database as the log, someone with full control of that database could rewrite
                both. Keeping a copy of the latest fingerprint outside the database is a step still to take before
                real use.
              </p>
            </Part>

            <Part id="rights" title="7. Your rights as a patient">
              <p>Under the Data Protection Act you have the right to:</p>
              <ul>
                <li>be told how your information is used;</li>
                <li>see the information held about you;</li>
                <li>object to its use;</li>
                <li>have information that is wrong or misleading corrected;</li>
                <li>have information that is false or misleading deleted.</li>
              </ul>
              <p>
                In the app you can already see your own tests, your released results and who has viewed your record.
                For anything else, ask the hospital&apos;s records office. If you are not satisfied you may complain to
                the Office of the Data Protection Commissioner (<a href="https://www.odpc.go.ke">odpc.go.ke</a>).
              </p>
            </Part>

            <Part id="others" title="8. Other services that handle data">
              <p>
                Naya Health runs on cloud services for hosting, the database, sign-in, and the Ask Naya assistant
                (which sends the question, and the status information needed to answer it, to an AI model, within the
                same access rules as the person asking). In this demonstration those services are hosted outside
                Kenya.
              </p>
            </Part>

            <Part id="before" title="9. Before real use">
              <p>These are not yet settled and must be before any real patient information is entered:</p>
              <ul>
                <li>registration with the Office of the Data Protection Commissioner, and a data protection impact assessment;</li>
                <li>where data is hosted, and the safeguards the Act requires for any transfer outside Kenya;</li>
                <li>how long each kind of record is kept, in line with health-records rules;</li>
                <li>a named data protection contact at the hospital;</li>
                <li>written agreements with each service provider.</li>
              </ul>
            </Part>

            <Part id="breach" title="10. If something goes wrong">
              <p>
                If personal data is accessed or disclosed without authorisation and there is a real risk of harm, the
                hospital will notify the Data Protection Commissioner within 72 hours of becoming aware, and tell the
                people affected, as the Act requires.
              </p>
            </Part>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
