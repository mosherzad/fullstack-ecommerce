# Clean development database setup

This is a review plan. A development reset is a separate destructive operation and requires explicit approval for the exact database. The production deployment path requires its own review.

## Approved development rehearsal sequence

1. Identify the exact development database and verify it is disposable and isolated from production or shared environments. Obtain explicit reset approval. Stop web instances, workers and other writers. Take a protected backup only if useful for investigation or rollback.
2. Before reset, inventory the Stripe test account and webhook destinations used by the old environment. Reconcile outstanding payments, refunds and sessions, or retire the test environment and quarantine its events. Expire eligible open sessions through approved test procedures. A database reset cannot cancel a remote payment. Keep live Stripe credentials and destinations out of the rehearsal.
3. On an isolated empty development database, replay checked-in migration history without changing its files. Propose one new migration after that history, taking the empty-schema guard from 00-audit.sql, target DDL from 01-expand.sql and database triggers from 04-contract.sql. Keep the guard and DDL in one transaction. Inline review SQL into the future Prisma migration. The numbered filenames are retained for review continuity. There is no intermediate inventory schema or backfill.
4. The review-cutover.psql harness is an alternative for disposable SQL rehearsal only. It assumes existing history was replayed and runs the same pieces in one session. It does not record Prisma migration history. Use a fresh database for the later real migration-history rehearsal. Review the catalog output from 03-validate.sql.
5. Deploy compatible application code and regenerate the client from the then-approved active schema before enabling reads or writes. Seed fresh users and categories, SIMPLE products with exactly one default, CLOTHING products with several combinations, zero-stock and inactive variants, and orders created through checkout. Create each product and its variants in one transaction. Do not start the old application on the target schema.
6. Run the verification below. Enable test traffic after the schema, application and Stripe test isolation checks pass.

## Verification and release gates

- Rehearse the preflight against both an empty replay and a nonempty database. Verify that a failing guard leaves the schema unchanged.
- Check the catalog definitions and flags for named indexes, triggers, functions, constraints, foreign keys and deferral. Verify global SKU uniqueness, duplicate combination rejection, nonnegative stock, rejection of incomplete options, and rejection of missing/extra SIMPLE defaults or null CLOTHING options. Test legal product creation in one transaction, immutable type and variant identity, restrictive FKs and deactivation. Restrict runtime DDL and TRUNCATE privileges.
- Verify variant-specific cart quantities and ownership, shared pricing, purchase-time snapshots, an inventory boundary under concurrent checkout, and rollback of stock, order and cart changes on failure. Cancel and replay each stock-restoring path, including an injected failure halfway through restoration. A cancelled order must stay terminal.
- Exercise the checkout-attempt design with mocks or approved isolated Stripe test mode in the later rehearsal. Cover timeout after remote creation, lost database acknowledgment, expired lease and stale worker, duplicate creation and delivery, cancellation racing dispatch or payment, asynchronous settlement, old-generation expiry, abandoned orders and late-payment refunds. Verify a refund by itself never adds stock.
- Keep custom SQL in committed migration history after approval. Review future generated SQL and compare catalog definitions before and after replaying a representative subsequent migration. Check partial predicates, trigger definitions and enabled flags, validation flags and FK actions with 03-validate.sql. Prisma schema comparisons alone do not establish preservation.

## Rollback and production

If the approved development rehearsal fails before its DDL transaction commits, inspect the error and verify rollback. After commit, stop incompatible binaries and writers. Discard and recreate the isolated database with the approved prior schema or restore the optional backup if needed. Coordinate any Stripe test sessions or deliveries created after that backup before starting workers.

For production, use the normal migration review, recovery and payment reconciliation process. This empty-database migration must fail against a populated target. A populated production database would require a separately approved migration design. Confirm production target, data disposition, backups, credentials, endpoints and rollback before any production release.

## Open decisions

Confirm reset target and timing before execution. Agree on SKU and option normalization, the Stripe test environment retirement procedure, retry margin and abandonment deadline, who owns unresolved remote attempts, and whether an expired order can receive a replacement session. This draft makes type immutable and proposes fresh checkout after expiry.
