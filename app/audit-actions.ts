"use server";

import { refresh } from "next/cache";
import { readViewer } from "@/lib/access";
import { sealPending } from "@/lib/audit-chain-store";

// Staff only. Sealing reads no patient data and returns nothing; it only closes log entries into blocks.
export async function sealNow(): Promise<void> {
  const viewer = await readViewer();
  if (!viewer?.role || viewer.role === "patient") return;
  await sealPending();
  refresh();
}
