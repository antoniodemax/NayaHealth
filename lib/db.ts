import "server-only";
import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "./generated/prisma/client";

// Node tries IPv6 then IPv4 and gives each attempt 250 ms. On a slow link with no IPv6 that drops the
// first connection to Neon ("ErrorEvent"), which showed up as "Couldn't load this" on every dashboard.
setDefaultAutoSelectFamilyAttemptTimeout(2000);

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  return new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
}

export const db = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
