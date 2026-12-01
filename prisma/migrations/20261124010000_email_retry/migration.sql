-- Email receipt retry support (issue #07)
--
-- EmailLog previously recorded a single terminal outcome per send attempt
-- (SENT | FAILED) and nothing ever read the FAILED rows, so a receipt lost to
-- a transient SMTP failure was lost forever.
--
-- This migration turns EmailLog into a small work queue:
--   * `attempts`     how many delivery attempts have been made
--   * `nextRetryAt`  when the retry cron should try again (NULL = terminal)
--   * `sentAt`       now nullable, because a row is created before delivery
--   * `createdAt`    row creation time, independent of delivery time
--   * index on (status, nextRetryAt) so the cron query stays cheap
--
-- Existing rows are preserved. Rows written before this migration already
-- have a `sentAt` value, which is kept as-is; `attempts` defaults to 0 and
-- `nextRetryAt` stays NULL, so historical FAILED rows are NOT retried
-- automatically. That is intentional: they are older than the retry window
-- and re-sending them could surprise customers.

-- AlterTable
ALTER TABLE "EmailLog" ADD COLUMN     "attempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "nextRetryAt" TIMESTAMP(3),
ALTER COLUMN "sentAt" DROP NOT NULL,
ALTER COLUMN "sentAt" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "EmailLog_status_nextRetryAt_idx" ON "EmailLog"("status", "nextRetryAt");
