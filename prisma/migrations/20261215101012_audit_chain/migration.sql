-- CreateTable
CREATE TABLE "AuditBlock" (
    "index" INTEGER NOT NULL,
    "prevHash" TEXT NOT NULL,
    "entriesHash" TEXT NOT NULL,
    "entryCount" INTEGER NOT NULL,
    "lastEntryId" TEXT NOT NULL,
    "lastAt" TIMESTAMP(3) NOT NULL,
    "hash" TEXT NOT NULL,
    "sealedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditBlock_pkey" PRIMARY KEY ("index")
);

-- CreateIndex
CREATE UNIQUE INDEX "AuditBlock_hash_key" ON "AuditBlock"("hash");
