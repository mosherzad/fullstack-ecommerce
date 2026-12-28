CREATE FUNCTION protect_variant_identity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Deactivate variant'; END IF;
 IF ROW(OLD.id,OLD."productId",OLD.size,OLD.color) IS DISTINCT FROM ROW(NEW.id,NEW."productId",NEW.size,NEW.color)
 THEN RAISE EXCEPTION 'Variant identity is immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER variant_identity BEFORE UPDATE OR DELETE ON "ProductVariant" FOR EACH ROW EXECUTE FUNCTION protect_variant_identity();
CREATE FUNCTION check_variant_shape() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE parent_id text; kind "ProductType";
BEGIN
 IF TG_TABLE_NAME='Product' THEN parent_id:=NEW.id; ELSE parent_id:=NEW."productId"; END IF;
 SELECT type INTO kind FROM "Product" WHERE id=parent_id FOR UPDATE;
 IF kind='SIMPLE' AND (SELECT count(*)<>1 OR count(size)>0 FROM "ProductVariant" WHERE "productId"=parent_id)
 THEN RAISE EXCEPTION 'Simple product requires exactly one default variant'; END IF;
 IF kind='CLOTHING' AND (NOT EXISTS(SELECT FROM "ProductVariant" WHERE "productId"=parent_id AND size IS NOT NULL)
 OR EXISTS(SELECT FROM "ProductVariant" WHERE "productId"=parent_id AND size IS NULL))
 THEN RAISE EXCEPTION 'Invalid clothing variant set'; END IF;
 RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER product_shape AFTER INSERT ON "Product" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_variant_shape();
CREATE CONSTRAINT TRIGGER variant_shape AFTER INSERT ON "ProductVariant" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION check_variant_shape();



CREATE FUNCTION protect_product_type() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF OLD.type IS DISTINCT FROM NEW.type THEN RAISE EXCEPTION 'Product type is immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER product_type_identity BEFORE UPDATE OF type ON "Product" FOR EACH ROW EXECUTE FUNCTION protect_product_type();
