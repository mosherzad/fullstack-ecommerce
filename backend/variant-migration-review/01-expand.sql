-- Target schema DDL for an empty database after existing migration history.
CREATE TYPE "ProductType" AS ENUM ('SIMPLE','CLOTHING');
ALTER TABLE "Product" ADD COLUMN type "ProductType" NOT NULL DEFAULT 'SIMPLE';
CREATE TABLE "ProductVariant" (
 id text PRIMARY KEY, "productId" text NOT NULL REFERENCES "Product"(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 sku text NOT NULL UNIQUE, size text, color text, stock integer NOT NULL DEFAULT 0 CHECK(stock>=0),
 "isActive" boolean NOT NULL DEFAULT true, "createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updatedAt" timestamp(3) NOT NULL,
 CHECK(length(trim(sku))>0), CHECK ((size IS NULL)=(color IS NULL)),
 CHECK(length(trim(size))>0 AND length(trim(color))>0),
 UNIQUE("productId",size,color)
);
CREATE UNIQUE INDEX "ProductVariant_default_unique" ON "ProductVariant"("productId") WHERE size IS NULL AND color IS NULL;
ALTER TABLE "CartItem" DROP COLUMN "productId",
 ADD COLUMN "variantId" text NOT NULL REFERENCES "ProductVariant"(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 ADD UNIQUE ("cartId","variantId");
ALTER TABLE "OrderItem" DROP COLUMN "productId",
 ADD COLUMN "variantId" text NOT NULL REFERENCES "ProductVariant"(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 ADD COLUMN "productName" text NOT NULL, ADD COLUMN "productImage" text,
 ADD COLUMN "variantSku" text NOT NULL, ADD COLUMN size text, ADD COLUMN color text,
 ADD UNIQUE ("orderId","variantId"),
 ADD CONSTRAINT "OrderItem_snapshot_options_check" CHECK (
   (size IS NULL AND color IS NULL) OR
   (size IS NOT NULL AND color IS NOT NULL AND length(trim(size))>0 AND length(trim(color))>0)
 );
ALTER TABLE "Product" DROP COLUMN stock;
CREATE INDEX "CartItem_variantId_idx" ON "CartItem"("variantId");
CREATE INDEX "OrderItem_variantId_idx" ON "OrderItem"("variantId");
ALTER TABLE "Order" ADD COLUMN "checkoutExpiresAt" timestamp(3);
CREATE TYPE "CheckoutSessionAttemptStatus" AS ENUM (
 'READY','DISPATCHING','UNKNOWN','OPEN','AWAITING_PAYMENT','RECONCILIATION_REQUIRED',
 'PAID','EXPIRED','FAILED','FAILED_NO_SESSION','CANCELLED_UNSENT'
);
CREATE TABLE "CheckoutSessionAttempt" (
 id text PRIMARY KEY, "orderId" text NOT NULL REFERENCES "Order"(id) ON DELETE RESTRICT ON UPDATE CASCADE,
 generation integer NOT NULL CHECK (generation>0), "idempotencyKey" text NOT NULL UNIQUE,
 "stripeSessionId" text UNIQUE, status "CheckoutSessionAttemptStatus" NOT NULL DEFAULT 'READY',
 "requestPayload" jsonb NOT NULL, "stripeAccountContext" text NOT NULL,
 "cancelRequestedAt" timestamp(3), "firstDispatchAt" timestamp(3), "retryCreateBefore" timestamp(3),
 "leaseToken" text, "leaseUntil" timestamp(3), "nextAttemptAt" timestamp(3),
 "attemptCount" integer NOT NULL DEFAULT 0 CHECK ("attemptCount">=0), "lastError" text,
 "createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" timestamp(3) NOT NULL,
 UNIQUE ("orderId",generation), CHECK (("leaseToken" IS NULL)=("leaseUntil" IS NULL))
);
CREATE UNIQUE INDEX "CheckoutSessionAttempt_one_unresolved" ON "CheckoutSessionAttempt"("orderId")
 WHERE status IN ('READY','DISPATCHING','UNKNOWN','OPEN','AWAITING_PAYMENT','RECONCILIATION_REQUIRED');
CREATE INDEX "CheckoutSessionAttempt_status_nextAttemptAt_idx" ON "CheckoutSessionAttempt"(status,"nextAttemptAt");
CREATE INDEX "CheckoutSessionAttempt_status_leaseUntil_idx" ON "CheckoutSessionAttempt"(status,"leaseUntil");

