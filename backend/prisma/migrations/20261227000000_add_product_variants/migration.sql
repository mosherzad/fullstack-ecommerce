BEGIN;

LOCK TABLE "Product", "CartItem", "OrderItem" IN ACCESS EXCLUSIVE MODE;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM "Product")
       OR EXISTS (SELECT 1 FROM "CartItem")
       OR EXISTS (SELECT 1 FROM "OrderItem") THEN
        RAISE EXCEPTION 'Product variant migration requires empty Product, CartItem, and OrderItem tables';
    END IF;
END;
$$;

CREATE TYPE "ProductType" AS ENUM ('SIMPLE', 'CLOTHING');

ALTER TABLE "Product"
    DROP COLUMN "stock",
    ADD COLUMN "type" "ProductType" NOT NULL DEFAULT 'SIMPLE';

CREATE TABLE "ProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "size" TEXT,
    "color" TEXT,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId")
        REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductVariant_stock_nonnegative" CHECK ("stock" >= 0),
    CONSTRAINT "ProductVariant_sku_nonblank" CHECK ("sku" ~ '[^[:space:]]'),
    CONSTRAINT "ProductVariant_options_valid" CHECK (
        ("size" IS NULL AND "color" IS NULL)
        OR ("size" IS NOT NULL AND "color" IS NOT NULL
            AND "size" ~ '[^[:space:]]' AND "color" ~ '[^[:space:]]')
    )
);

CREATE UNIQUE INDEX "ProductVariant_sku_key" ON "ProductVariant"("sku");
CREATE UNIQUE INDEX "ProductVariant_productId_size_color_key"
    ON "ProductVariant"("productId", "size", "color");
CREATE UNIQUE INDEX "ProductVariant_default_unique" ON "ProductVariant"("productId")
    WHERE "size" IS NULL AND "color" IS NULL;

ALTER TABLE "CartItem"
    DROP COLUMN "productId",
    ADD COLUMN "variantId" TEXT NOT NULL,
    ADD CONSTRAINT "CartItem_variantId_fkey" FOREIGN KEY ("variantId")
        REFERENCES "ProductVariant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "OrderItem"
    DROP COLUMN "productId",
    ADD COLUMN "variantId" TEXT NOT NULL,
    ADD COLUMN "productName" TEXT NOT NULL,
    ADD COLUMN "productImage" TEXT,
    ADD COLUMN "variantSku" TEXT NOT NULL,
    ADD COLUMN "size" TEXT,
    ADD COLUMN "color" TEXT,
    ADD CONSTRAINT "OrderItem_variantId_fkey" FOREIGN KEY ("variantId")
        REFERENCES "ProductVariant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE UNIQUE INDEX "CartItem_cartId_variantId_key" ON "CartItem"("cartId", "variantId");
CREATE UNIQUE INDEX "OrderItem_orderId_variantId_key" ON "OrderItem"("orderId", "variantId");
CREATE INDEX "CartItem_variantId_idx" ON "CartItem"("variantId");
CREATE INDEX "OrderItem_variantId_idx" ON "OrderItem"("variantId");

CREATE FUNCTION product_variant_protect_identity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'Product variants must be deactivated instead of deleted' USING ERRCODE = '23514';
    END IF;
    IF ROW(NEW."id", NEW."productId", NEW."size", NEW."color")
        IS DISTINCT FROM ROW(OLD."id", OLD."productId", OLD."size", OLD."color") THEN
        RAISE EXCEPTION 'Product variant identity is immutable' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER "ProductVariant_identity_guard"
    BEFORE UPDATE OR DELETE ON "ProductVariant"
    FOR EACH ROW EXECUTE FUNCTION product_variant_protect_identity();

CREATE FUNCTION product_protect_type() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW."id" IS DISTINCT FROM OLD."id" THEN
        RAISE EXCEPTION 'Product ID is immutable' USING ERRCODE = '23514';
    END IF;
    IF NEW."type" IS DISTINCT FROM OLD."type" THEN
        RAISE EXCEPTION 'Product type is immutable' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER "Product_type_guard"
    BEFORE UPDATE OF "id", "type" ON "Product"
    FOR EACH ROW EXECUTE FUNCTION product_protect_type();

CREATE FUNCTION product_check_variant_shape() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    parent_id TEXT;
    product_type "ProductType";
BEGIN
    IF TG_TABLE_NAME = 'Product' THEN
        parent_id := NEW."id";
    ELSE
        parent_id := NEW."productId";
    END IF;

    SELECT "type" INTO product_type FROM "Product" WHERE "id" = parent_id;
    IF NOT FOUND THEN
        -- A product inserted and removed in this transaction needs no variants.
        RETURN NULL;
    END IF;

    IF product_type = 'SIMPLE' AND (
        (SELECT count(*) FROM "ProductVariant" WHERE "productId" = parent_id) <> 1
        OR EXISTS (SELECT 1 FROM "ProductVariant" WHERE "productId" = parent_id AND "size" IS NOT NULL)
    ) THEN
        RAISE EXCEPTION 'SIMPLE products require exactly one default variant' USING ERRCODE = '23514';
    ELSIF product_type = 'CLOTHING' AND (
        NOT EXISTS (SELECT 1 FROM "ProductVariant" WHERE "productId" = parent_id AND "size" IS NOT NULL)
        OR EXISTS (SELECT 1 FROM "ProductVariant" WHERE "productId" = parent_id AND "size" IS NULL)
    ) THEN
        RAISE EXCEPTION 'CLOTHING products require at least one variant and all variants need size and color'
            USING ERRCODE = '23514';
    END IF;
    RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER "Product_variant_shape"
    AFTER INSERT ON "Product" DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION product_check_variant_shape();

CREATE CONSTRAINT TRIGGER "ProductVariant_product_shape"
    AFTER INSERT ON "ProductVariant" DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION product_check_variant_shape();

COMMIT;
