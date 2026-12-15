import "server-only";
import { GENESIS, sealBlock, verifyChain, type ChainBlock, type ChainCheck } from "./audit-chain";
import { db } from "./db";

const BLOCK_SIZE = 500;
const MAX_BLOCKS_PER_RUN = 40;
// An entry's time is set when its write starts, so a slow write can land with an earlier time than
// entries already stored. Sealing waits a minute so a block never closes over a gap that is still filling.
const SETTLE_MS = 60_000;

type Boundary = Pick<ChainBlock, "lastAt" | "lastEntryId">;

const ORDER = [{ at: "asc" }, { id: "asc" }] as const;
const SELECT = { id: true, actorUserId: true, actorRole: true, patientId: true, labTestId: true, action: true, outcome: true, at: true } as const;
const after = (b: Boundary | null) => (b ? { OR: [{ at: { gt: b.lastAt } }, { at: b.lastAt, id: { gt: b.lastEntryId } }] } : {});
const upTo = (b: Boundary) => ({ OR: [{ at: { lt: b.lastAt } }, { at: b.lastAt, id: { lte: b.lastEntryId } }] });

/** Seals access-log entries that are not yet in a block. Returns how many entries were sealed. */
export async function sealPending(now = new Date()): Promise<number> {
  const settled = { at: { lte: new Date(now.getTime() - SETTLE_MS) } };
  let sealed = 0;
  for (let run = 0; run < MAX_BLOCKS_PER_RUN; run++) {
    const last = await db.auditBlock.findFirst({ orderBy: { index: "desc" } });
    const entries = await db.accessLog.findMany({ where: { AND: [settled, after(last)] }, orderBy: [...ORDER], take: BLOCK_SIZE, select: SELECT });
    if (entries.length === 0) break;
    try {
      await db.auditBlock.create({ data: sealBlock(last ? last.index + 1 : 0, last?.hash ?? GENESIS, entries) });
    } catch (error) {
      // Someone else sealed this block first; theirs stands.
      if ((error as { code?: string }).code === "P2002") break;
      throw error;
    }
    sealed += entries.length;
  }
  return sealed;
}

export type AuditStatus = { check: ChainCheck; waiting: number; recent: (ChainBlock & { sealedAt: Date })[] };

/** Recomputes the whole chain from the access log as it is now. */
export async function auditStatus(): Promise<AuditStatus> {
  const blocks = await db.auditBlock.findMany({ orderBy: { index: "asc" } });
  const chain = [];
  let prev: Boundary | null = null;
  for (const block of blocks) {
    chain.push({ block, entries: await db.accessLog.findMany({ where: { AND: [after(prev), upTo(block)] }, orderBy: [...ORDER], select: SELECT }) });
    prev = block;
  }
  const waiting = await db.accessLog.count({ where: after(prev) });
  return { check: verifyChain(chain), waiting, recent: blocks.slice(-6).reverse() };
}
