BEGIN;

-- Keep legacy orders intact. Their provider identifiers and terms require reconciliation.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "Order" o
    WHERE o.status IN ('PENDING', 'PAID')
      AND (
        o."planId" IS NULL
        OR o."purchaseTypeSnapshot" IS NULL
        OR (o."purchaseTypeSnapshot" = 'SUBSCRIPTION' AND o."subscriptionId" IS NULL)
        OR NOT EXISTS (
          SELECT 1 FROM "Payment" p
          WHERE p."orderId" = o.id AND p.provider = 'XENDIT'
            AND p.amount = o.amount AND p.currency = 'IDR'
            AND (
              (o.status = 'PENDING' AND p.status = 'PENDING' AND p."providerRequestId" IS NOT NULL)
              OR (o.status = 'PAID' AND p.status = 'SUCCEEDED' AND p."providerPaymentId" IS NOT NULL)
            )
        )
      )
  ) THEN
    RAISE EXCEPTION 'Payment cutover blocked by unreconciled PENDING or PAID orders. See README.';
  END IF;
END $$;

UPDATE "ProductPlan" plan
SET active = false, "updatedAt" = CURRENT_TIMESTAMP
FROM "Product" product
WHERE product.id = plan."productId"
  AND plan.code = 'monthly' AND plan."priceIdr" = 1000 AND plan.active
  AND product.slug IN ('riskipso', 'mini-fw-ai-hospital', 'mini-fw-ai-financial',
    'mini-fw-ai-legal', 'mini-fw-ai-government', 'mini-fw-ai-school', 'mini-fw-ai-establishments');

-- Preserve delivery history while keeping only one receipt eligible for automated delivery.
WITH ranked AS (
  SELECT id, "orderId", row_number() OVER (
    PARTITION BY "orderId"
    ORDER BY CASE status WHEN 'SENT' THEN 0 WHEN 'PENDING' THEN 1 ELSE 2 END,
      ("dedupeKey" IS NOT NULL) DESC, "createdAt", id
  ) AS position
  FROM "EmailLog"
  WHERE kind = 'PAYMENT_RECEIPT'
)
UPDATE "EmailLog" log
SET "dedupeKey" = NULL,
    status = CASE WHEN log.status = 'PENDING' THEN 'SKIPPED' ELSE log.status END,
    "nextRetryAt" = NULL
FROM ranked
WHERE log.id = ranked.id AND ranked.position > 1;

WITH canonical AS (
  SELECT DISTINCT ON ("orderId") id, "orderId"
  FROM "EmailLog"
  WHERE kind = 'PAYMENT_RECEIPT'
  ORDER BY "orderId", CASE status WHEN 'SENT' THEN 0 WHEN 'PENDING' THEN 1 ELSE 2 END,
    ("dedupeKey" IS NOT NULL) DESC, "createdAt", id
)
UPDATE "EmailLog" log
SET "dedupeKey" = 'receipt:' || canonical."orderId"
FROM canonical
WHERE log.id = canonical.id;

UPDATE "EmailLog"
SET "nextRetryAt" = CURRENT_TIMESTAMP
WHERE status = 'PENDING' AND "nextRetryAt" IS NULL;

COMMIT;
