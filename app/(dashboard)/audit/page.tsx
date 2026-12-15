import { CircleAlert, Link2, ShieldCheck } from "lucide-react";
import { forbidden } from "next/navigation";
import { Suspense } from "react";
import { sealNow } from "@/app/audit-actions";
import { PageSkeleton } from "@/components/page-skeleton";
import { getViewer } from "@/lib/access";
import { auditStatus } from "@/lib/audit-chain-store";

const short = (hash: string) => `${hash.slice(0, 12)}…${hash.slice(-6)}`;
const when = new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Nairobi" });

async function AuditContent() {
  const viewer = await getViewer();
  // The chain shows hashes and counts only, so every staff role may check it; patients have "who viewed my record".
  if (!viewer.role || viewer.role === "patient") forbidden();
  const { check, waiting, recent } = await auditStatus();

  return (
    <>
      <h1 className="text-2xl font-bold">Access log chain</h1>
      <p className="mt-2 max-w-[65ch] text-muted">
        Every entry in the access log is sealed into a block, and each block is locked to the one before it. If anyone
        changed or removed a sealed entry, the check below would fail.
      </p>

      {check.ok ? (
        <div role="status" className="mt-6 flex items-start gap-3 rounded-2xl border border-ok/40 bg-ok-soft p-5">
          <ShieldCheck aria-hidden className="mt-0.5 size-6 shrink-0 text-ok" />
          <p>
            <strong>The chain is intact.</strong> {check.entries.toLocaleString("en-KE")} entries in {check.blocks.toLocaleString("en-KE")}{" "}
            {check.blocks === 1 ? "block" : "blocks"} were recomputed just now and all match.
          </p>
        </div>
      ) : (
        <div role="alert" className="mt-6 flex items-start gap-3 rounded-2xl border border-sentback/40 bg-sentback-soft p-5">
          <CircleAlert aria-hidden className="mt-0.5 size-6 shrink-0 text-sentback" />
          <p>
            <strong>The chain is broken at block {check.brokenAt}.</strong>{" "}
            {check.reason === "entries"
              ? "The access-log entries in that block no longer match what was sealed."
              : "That block is not linked to the block before it."}{" "}
            Tell the person responsible for data protection.
          </p>
        </div>
      )}

      <form action={sealNow} className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 font-bold text-accent-ink hover:bg-accent-strong">
          <Link2 aria-hidden className="size-5" />
          Seal new entries
        </button>
        <p className="text-muted">
          {waiting.toLocaleString("en-KE")} {waiting === 1 ? "entry is" : "entries are"} waiting. Entries are sealed once they are a minute old.
        </p>
      </form>

      {recent.length > 0 && (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-raised">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Latest blocks</caption>
            <thead className="bg-sunken">
              <tr>
                <th scope="col" className="px-4 py-3">Block</th>
                <th scope="col" className="px-4 py-3">Entries</th>
                <th scope="col" className="px-4 py-3">Sealed</th>
                <th scope="col" className="px-4 py-3">Hash</th>
                <th scope="col" className="px-4 py-3">Previous hash</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((b) => (
                <tr key={b.index} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 tabular-nums">{b.index}</th>
                  <td className="px-4 py-3 tabular-nums">{b.entryCount}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{when.format(b.sealedAt)}</td>
                  <td className="px-4 py-3 font-mono">{short(b.hash)}</td>
                  <td className="px-4 py-3 font-mono text-muted">{short(b.prevHash)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function AuditPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AuditContent />
    </Suspense>
  );
}
