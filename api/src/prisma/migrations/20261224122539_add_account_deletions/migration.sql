-- CreateTable
CREATE TABLE "account_deletions" (
    "firebaseUid" TEXT NOT NULL,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_deletions_pkey" PRIMARY KEY ("firebaseUid")
);

-- CreateIndex
CREATE INDEX "account_deletions_completedAt_nextAttemptAt_idx" ON "account_deletions"("completedAt", "nextAttemptAt");
