# Checkout Session Attempt

Order retains its financial state and compatibility session pointer. Each attempt owns one immutable generation, Stripe account context, idempotency key, exact create payload, and any discovered session ID. Put order and attempt IDs in remote metadata. Persist an expiry deadline on new Stripe orders. A development reset removes local attempt records but does not revoke remote payment sessions. Quarantine deliveries belonging to the retired test environment.

| State | Transition and evidence |
|---|---|
| READY | Persist under the order lock. Cancel as CANCELLED_UNSENT only before any dispatch claim. |
| DISPATCHING | Commit token, lease and first possible dispatch time before network I/O. A verified session moves to OPEN, AWAITING_PAYMENT or PAID. A proven unsent or definitively rejected request may become FAILED_NO_SESSION. |
| UNKNOWN | Timeout, lost database acknowledgment or lease expiry. Re-read local association, retrieve known session, use verified webhook evidence, or replay the exact request within the safe horizon. |
| OPEN | Return URL only while payable and cancellation is absent. Cancellation requests expiration and verifies unpaid expiration. A payment winning that race follows settlement. |
| AWAITING_PAYMENT | Completed but unsettled. Keep reservation until verified success or terminal failure. |
| RECONCILIATION_REQUIRED | Conflicting matches, unresolved outcome beyond retry horizon or ambiguous remote state. Block replacement and stock release. Require documented resolution. |
| PAID, EXPIRED, FAILED, FAILED_NO_SESSION, CANCELLED_UNSENT | Terminal attempt evidence. Only an eligible guarded order cancellation restores inventory. |

All writers lock Order first, then CheckoutSessionAttempt, then affected product and variant rows in stable order where required. Never hold a database lock across network I/O. Claim and schedule using database time. Fenced writes match order eligibility, generation, expected attempt state and lease token. A stale result cannot overwrite association or clear cancellation intent. An expired lease cannot stop a remote request. Once dispatch is possible, keep inventory reserved until terminal evidence and a guarded order transition are committed together. A late verified result can serve as reconciliation evidence through the normal locked path.

Persist first-dispatch time and retry deadline before sending. Choose a conservative deadline below Stripe API v1's documented minimum 24-hour key retention, with a margin covering clock skew, process pauses and the HTTP timeout. Recheck claim and deadline before dispatch. Retry identical parameters and account context with the same key. Beyond the deadline, retrieve or reconcile without creating. Never infer absence from a negative listing query or a cached server error. Re-read after a lost commit acknowledgment before considering session expiration.

Webhook workers verify account, order, attempt metadata, session, amount, currency, mode and payment evidence. Early webhooks can associate the same generation. Deduplicate delivery by event ID and business effects by guarded state. Old-generation expiry cannot cancel a replacement. Old-generation payment requires financial reconciliation. The default rollout policy is to cancel an expired order and start a fresh checkout. Replacement on the same order requires explicit approval and proof that stock stays reserved.

For a new abandoned order, cancellation and first claim use the same order lock. No attempt or a still-undispatched READY attempt permits guarded cancellation. UNKNOWN and AWAITING_PAYMENT orders retain stock. Refunds settle money. Physical return credit requires independent confirmed receipt and inspection. Test that all three qualifying restoration paths roll back together with the order transition on a failed variant increment and that CANCELLED cannot reopen.

