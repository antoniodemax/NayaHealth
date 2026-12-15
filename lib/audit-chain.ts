import { createHash } from "node:crypto";

// The access log as a hash chain (D86): entries are sealed into blocks, and each block's hash covers
// its entries and the block before it. Changing, removing or inserting a sealed entry breaks every
// later link. The chain holds hashes only, so no patient data leaves the access log.

export const GENESIS = "0".repeat(64);

export type ChainEntry = {
  id: string;
  actorUserId: string;
  actorRole: string | null;
  patientId: string | null;
  labTestId: string | null;
  action: string;
  outcome: string;
  at: Date;
};

export type ChainBlock = {
  index: number;
  prevHash: string;
  entriesHash: string;
  entryCount: number;
  lastEntryId: string;
  lastAt: Date;
  hash: string;
};

export type ChainCheck =
  | { ok: true; blocks: number; entries: number }
  | { ok: false; brokenAt: number; reason: "link" | "entries" };

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

// JSON keeps null apart from the empty string and can't be confused by a separator inside a value.
const entryDigest = (e: ChainEntry) =>
  sha256(JSON.stringify([e.id, e.actorUserId, e.actorRole, e.patientId, e.labTestId, e.action, e.outcome, e.at.toISOString()]));

export function sealBlock(index: number, prevHash: string, entries: ChainEntry[]): ChainBlock {
  const last = entries.at(-1);
  if (!last) throw new Error("a block needs at least one entry");
  const entriesHash = sha256(entries.map(entryDigest).join(""));
  const hash = sha256(JSON.stringify([index, prevHash, entriesHash, entries.length, last.id, last.at.toISOString()]));
  return { index, prevHash, entriesHash, entryCount: entries.length, lastEntryId: last.id, lastAt: last.at, hash };
}

/** Recomputes every block from the entries now in the log and reports the first block that no longer matches. */
export function verifyChain(chain: { block: ChainBlock; entries: ChainEntry[] }[]): ChainCheck {
  let prev = GENESIS;
  let entries = 0;
  for (const [position, { block, entries: current }] of chain.entries()) {
    if (block.index !== position || block.prevHash !== prev) return { ok: false, brokenAt: position, reason: "link" };
    if (current.length === 0 || sealBlock(block.index, block.prevHash, current).hash !== block.hash)
      return { ok: false, brokenAt: position, reason: "entries" };
    prev = block.hash;
    entries += current.length;
  }
  return { ok: true, blocks: chain.length, entries };
}
