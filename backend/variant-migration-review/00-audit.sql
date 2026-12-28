-- Run against the replayed prior schema before the new migration, never against live data.
DO $$ BEGIN
 IF to_regclass('"ProductVariant"') IS NOT NULL OR to_regclass('"CheckoutSessionAttempt"') IS NOT NULL
 THEN RAISE EXCEPTION 'Expected the pre-variant schema'; END IF;
 IF EXISTS (SELECT FROM "User") OR EXISTS (SELECT FROM "Category")
 OR EXISTS (SELECT FROM "Product") OR EXISTS (SELECT FROM "Cart")
 OR EXISTS (SELECT FROM "CartItem") OR EXISTS (SELECT FROM "Order")
 OR EXISTS (SELECT FROM "OrderItem") OR EXISTS (SELECT FROM "RefundOperation")
 OR EXISTS (SELECT FROM "StripeWebhookEvent")
 THEN RAISE EXCEPTION 'Expected an empty development database'; END IF;
END $$;
