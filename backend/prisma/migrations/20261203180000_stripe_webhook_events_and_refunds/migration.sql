-- CreateEnum
CREATE TYPE "RefundOperationStatus" AS ENUM (
    'REQUESTED',
    'IN_FLIGHT',
    'UNKNOWN',
    'RECONCILIATION_REQUIRED',
    'SUCCEEDED',
    'FAILED'
);

-- CreateEnum
CREATE TYPE "StripeWebhookEventStatus" AS ENUM (
    'RECEIVED',
    'PROCESSING',
    'PROCESSED',
    'FAILED',
    'DEAD_LETTER'
);

-- CreateTable
CREATE TABLE "RefundOperation" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "stripePaymentIntentId" TEXT NOT NULL,
    "stripeRefundId" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "status" "RefundOperationStatus" NOT NULL DEFAULT 'REQUESTED',
    "leaseToken" TEXT,
    "leaseUntil" TIMESTAMP(3),
    "attemptStartedAt" TIMESTAMP(3),
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RefundOperation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StripeWebhookEvent" (
    "id" TEXT NOT NULL,
    "stripeEventId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "orderId" TEXT,
    "checkoutSessionId" TEXT,
    "paymentIntentId" TEXT,
    "refundId" TEXT,
    "payload" JSONB,
    "status" "StripeWebhookEventStatus" NOT NULL DEFAULT 'RECEIVED',
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastAttemptedAt" TIMESTAMP(3),
    "processedAt" TIMESTAMP(3),
    "leaseToken" TEXT,
    "leaseUntil" TIMESTAMP(3),
    "nextAttemptAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StripeWebhookEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RefundOperation_orderId_key" ON "RefundOperation"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "RefundOperation_stripeRefundId_key" ON "RefundOperation"("stripeRefundId");

-- CreateIndex
CREATE UNIQUE INDEX "RefundOperation_idempotencyKey_key" ON "RefundOperation"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "StripeWebhookEvent_stripeEventId_key" ON "StripeWebhookEvent"("stripeEventId");

-- CreateIndex
CREATE INDEX "StripeWebhookEvent_status_nextAttemptAt_idx" ON "StripeWebhookEvent"("status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "StripeWebhookEvent_status_leaseUntil_idx" ON "StripeWebhookEvent"("status", "leaseUntil");

-- CreateIndex
CREATE INDEX "StripeWebhookEvent_orderId_receivedAt_idx" ON "StripeWebhookEvent"("orderId", "receivedAt");

-- CreateIndex
CREATE INDEX "StripeWebhookEvent_eventType_receivedAt_idx" ON "StripeWebhookEvent"("eventType", "receivedAt");

-- AddForeignKey
ALTER TABLE "RefundOperation"
ADD CONSTRAINT "RefundOperation_orderId_fkey"
FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StripeWebhookEvent"
ADD CONSTRAINT "StripeWebhookEvent_orderId_fkey"
FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;
