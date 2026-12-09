ALTER TABLE "Order"
ADD COLUMN "refundedAt" TIMESTAMP(3),
ADD COLUMN "refundAmount" INTEGER,
ADD COLUMN "refundReason" TEXT,
ADD COLUMN "refundRef" TEXT,
ADD COLUMN "refundReference" TEXT,
ADD COLUMN "refundStatus" TEXT,
ADD COLUMN "refundFailureCode" TEXT;

CREATE UNIQUE INDEX "Order_refundRef_key" ON "Order"("refundRef");
CREATE UNIQUE INDEX "Order_refundReference_key" ON "Order"("refundReference");

ALTER TABLE "EmailLog"
ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'PAYMENT_RECEIPT',
ADD COLUMN "dedupeKey" TEXT;
CREATE UNIQUE INDEX "EmailLog_dedupeKey_key" ON "EmailLog"("dedupeKey");
