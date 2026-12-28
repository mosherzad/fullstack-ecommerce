-- Post-DDL catalog verification. Compare these definitions with the reviewed migration.
SELECT relname, indexrelid::regclass AS index_name, indisvalid, indisready, pg_get_indexdef(indexrelid)
FROM pg_index JOIN pg_class ON oid=indrelid
WHERE indrelid IN ('"ProductVariant"'::regclass,'"CheckoutSessionAttempt"'::regclass,
 '"CartItem"'::regclass,'"OrderItem"'::regclass)
ORDER BY 1,2;
SELECT conrelid::regclass AS relation, conname, convalidated, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid IN ('"ProductVariant"'::regclass,'"CheckoutSessionAttempt"'::regclass,
 '"CartItem"'::regclass,'"OrderItem"'::regclass)
ORDER BY 1,2;
SELECT tgrelid::regclass AS relation, tgname, tgenabled, pg_get_triggerdef(oid), pg_get_functiondef(tgfoid)
FROM pg_trigger WHERE NOT tgisinternal AND tgrelid IN ('"Product"'::regclass,'"ProductVariant"'::regclass)
ORDER BY 1,2;
DO $$ BEGIN
 IF EXISTS (SELECT FROM pg_attribute WHERE NOT attisdropped AND
  ((attrelid='"Product"'::regclass AND attname='stock') OR
   (attrelid IN ('"CartItem"'::regclass,'"OrderItem"'::regclass) AND attname='productId')))
 THEN RAISE EXCEPTION 'Unexpected obsolete inventory columns'; END IF;
END $$;
