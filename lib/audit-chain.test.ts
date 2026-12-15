import { describe, expect, it } from "vitest";
import { GENESIS, sealBlock, verifyChain, type ChainEntry } from "./audit-chain";

const entry = (n: number, over: Partial<ChainEntry> = {}): ChainEntry => ({
  id: `log${n}`,
  actorUserId: "user_1",
  actorRole: "doctor",
  patientId: "pat_1",
  labTestId: null,
  action: "view_value",
  outcome: "allowed",
  at: new Date(Date.UTC(2026, 11, 15, 8, 0, n)),
  ...over,
});

function chain(groups: ChainEntry[][]) {
  let prev = GENESIS;
  return groups.map((entries, index) => {
    const block = sealBlock(index, prev, entries);
    prev = block.hash;
    return { block, entries };
  });
}

describe("audit chain", () => {
  it("links each block to the one before it", () => {
    const [a, b] = chain([[entry(1), entry(2)], [entry(3)]]);
    expect(a.block.prevHash).toBe(GENESIS);
    expect(b.block.prevHash).toBe(a.block.hash);
    expect(a.block.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(a.block).toMatchObject({ index: 0, entryCount: 2, lastEntryId: "log2" });
  });

  it("verifies an untouched chain", () => {
    expect(verifyChain(chain([[entry(1), entry(2)], [entry(3)], [entry(4)]]))).toEqual({ ok: true, blocks: 3, entries: 4 });
  });

  it("verifies an empty chain", () => {
    expect(verifyChain([])).toEqual({ ok: true, blocks: 0, entries: 0 });
  });

  it.each([
    ["an outcome was changed", (e: ChainEntry): ChainEntry => ({ ...e, outcome: "denied" })],
    ["the actor was changed", (e: ChainEntry): ChainEntry => ({ ...e, actorUserId: "user_2" })],
    ["the time was changed", (e: ChainEntry): ChainEntry => ({ ...e, at: new Date(e.at.getTime() + 1) })],
  ])("catches it when %s", (_, tamper) => {
    const c = chain([[entry(1), entry(2)], [entry(3)]]);
    c[0].entries[1] = tamper(c[0].entries[1]);
    expect(verifyChain(c)).toEqual({ ok: false, brokenAt: 0, reason: "entries" });
  });

  it("catches a deleted entry", () => {
    const c = chain([[entry(1), entry(2)], [entry(3)]]);
    c[1].entries = [];
    expect(verifyChain(c)).toEqual({ ok: false, brokenAt: 1, reason: "entries" });
  });

  it("catches an entry slipped into a sealed block", () => {
    const c = chain([[entry(1), entry(3)]]);
    c[0].entries.splice(1, 0, entry(2));
    expect(verifyChain(c)).toEqual({ ok: false, brokenAt: 0, reason: "entries" });
  });

  it("catches a rewritten block, even when its own hash is recomputed", () => {
    const c = chain([[entry(1)], [entry(2)], [entry(3)]]);
    const forged = [entry(2, { outcome: "denied" })];
    c[1] = { block: sealBlock(1, c[0].block.hash, forged), entries: forged };
    expect(verifyChain(c)).toEqual({ ok: false, brokenAt: 2, reason: "link" });
  });

  it("catches a removed block", () => {
    const c = chain([[entry(1)], [entry(2)], [entry(3)]]);
    c.splice(1, 1);
    expect(verifyChain(c)).toMatchObject({ ok: false, brokenAt: 1 });
  });
});
