import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations use the direct (unpooled) Neon connection; the app uses the pooled one (lib/db.ts).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx scripts/seed.ts" },
  // Read loosely: `prisma generate` runs on install (CI, Vercel) and needs no database, so a missing URL must not fail it.
  datasource: { url: process.env.DATABASE_URL_UNPOOLED ?? "" },
});
