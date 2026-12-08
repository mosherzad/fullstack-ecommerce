import { randomUUID } from "node:crypto";
import type Stripe from "stripe";
import type { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import AppError from "../utils/appError.js";
import { getStripe } from "../utils/stripe.js";
import {
  cancelUnpaidStripeOrderService,
  completeCheckoutSessionService,
  completeStripeRefundService,
  refundLateCancelledOrderService,
  refundStripePaymentService,
} from "./paymentServices.js";

const EVENT_LEASE_MS = 5 * 60 * 1000;
const EVENT_MAX_ATTEMPTS = 10;
const EVENT_MAX_BACKOFF_MS = 60 * 60 * 1000;
const EVENT_RECOVERY_BATCH_SIZE = 25;

type ExtractedEvent = {
  stripeEventId: string;
  eventType: string;
  orderId: string | null;
  checkoutSessionId: string | null;
  paymentIntentId: string | null;
  refundId: string | null;
  payload: Prisma.InputJsonValue;
};

const asObject = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object"
    ? value as Record<string, unknown>
    : null;

const stringId = (value: unknown): string | null => {
  if (typeof value === "string") return value;
  const expanded = asObject(value);
  return typeof expanded?.id === "string" ? expanded.id : null;
};

const stripeMetadata = (value: unknown): Record<string, unknown> =>
  asObject(value) ?? {};

const extractEvent = (event: Stripe.Event): ExtractedEvent => {
  const object = asObject(event.data.object) ?? {};
  const objectId = typeof object.id === "string" ? object.id : null;
  const objectType = typeof object.object === "string" ? object.object : null;
  const metadata = stripeMetadata(object.metadata);
  const paymentIntentId = stringId(object.payment_intent);
  const checkoutSessionId = objectType === "checkout.session" || event.type.startsWith("checkout.session.")
    ? objectId
    : null;
  const refundId = objectType === "refund" || event.type.startsWith("refund.")
    ? objectId
    : null;

  // Persist only fields needed to identify, diagnose, and replay the verified event.
  // Customer details, addresses, payment method details, and secrets are omitted.
  const payloadObject: Record<string, Prisma.InputJsonValue | null> = {
    id: objectId,
    object: objectType,
  };
  for (const key of [
    "mode",
    "status",
    "payment_status",
    "currency",
    "amount",
    "amount_total",
  ]) {
    const value = object[key];
    if (typeof value === "string" || typeof value === "number" || value === null) {
      payloadObject[key] = value;
    }
  }
  if (paymentIntentId) payloadObject.payment_intent = paymentIntentId;
  const safeMetadata: Record<string, Prisma.InputJsonValue> = {};
  for (const key of ["orderId", "refundOperationId", "purpose"]) {
    if (typeof metadata[key] === "string") safeMetadata[key] = metadata[key] as string;
  }
  if (Object.keys(safeMetadata).length > 0) payloadObject.metadata = safeMetadata;

  const payload = {
    id: event.id,
    type: event.type,
    created: event.created,
    api_version: event.api_version,
    livemode: event.livemode,
    data: { object: payloadObject },
  } as Prisma.InputJsonValue;

  return {
    stripeEventId: event.id,
    eventType: event.type,
    // Do not trust Stripe metadata as a foreign key. It is linked after the
    // business service verifies the resource against the stored Order.
    orderId: null,
    checkoutSessionId,
    paymentIntentId,
    refundId,
    payload,
  };
};

const processPaymentEvent = async (record: {
  eventType: string;
  checkoutSessionId: string | null;
  refundId: string | null;
}) => {
  if (
    record.eventType === "checkout.session.completed" ||
    record.eventType === "checkout.session.async_payment_succeeded"
  ) {
    if (!record.checkoutSessionId) throw new AppError("Webhook event has no Checkout Session ID", 400);
    const session = await getStripe().checkout.sessions.retrieve(record.checkoutSessionId);
    const result = await completeCheckoutSessionService(session);
    if (result.refundRequired === true) {
      if (result.latePayment === true && result.refundOperationId) {
        await refundLateCancelledOrderService(
          session,
          result.orderId,
          result.refundOperationId,
        );
      } else {
        await refundStripePaymentService(session, result.orderId);
      }
    }
    return;
  }

  if (
    record.eventType === "checkout.session.expired" ||
    record.eventType === "checkout.session.async_payment_failed"
  ) {
    if (!record.checkoutSessionId) throw new AppError("Webhook event has no Checkout Session ID", 400);
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(record.checkoutSessionId);
    const paymentIntentId = stringId(session.payment_intent);
    if (session.payment_status === "paid") {
      const result = await completeCheckoutSessionService(session);
      if (result.refundRequired === true) {
        if (result.latePayment === true && result.refundOperationId) {
          await refundLateCancelledOrderService(session, result.orderId, result.refundOperationId);
        } else {
          await refundStripePaymentService(session, result.orderId);
        }
      }
      return;
    }
    if (record.eventType === "checkout.session.async_payment_failed" && paymentIntentId) {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      if (paymentIntent.status === "succeeded") {
        const result = await completeCheckoutSessionService(session);
        if (result.refundRequired === true) {
          if (result.latePayment === true && result.refundOperationId) {
            await refundLateCancelledOrderService(session, result.orderId, result.refundOperationId);
          } else {
            await refundStripePaymentService(session, result.orderId);
          }
        }
        return;
      }
    }

    if (
      record.eventType === "checkout.session.expired" &&
      session.status === "expired" && session.payment_status === "unpaid"
    ) {
      await cancelUnpaidStripeOrderService(session, "EXPIRED");
    } else if (
      record.eventType === "checkout.session.async_payment_failed" &&
      session.status === "complete" && session.payment_status === "unpaid"
    ) {
      await cancelUnpaidStripeOrderService(session, "FAILED");
    }
    return;
  }

  if (record.eventType.startsWith("refund.")) {
    if (!record.refundId) throw new AppError("Webhook event has no Refund ID", 400);
    await completeStripeRefundService({ id: record.refundId } as Stripe.Refund);
  }
};

/**
 * Existing business services persist the Stripe resource association only after
 * validating it against the Order. Resolve the event relation from that stored
 * association rather than from untrusted event metadata.
 */
const findValidatedAssociatedOrderId = async (record: {
  eventType: string;
  checkoutSessionId: string | null;
  refundId: string | null;
}) => {
  if (
    record.checkoutSessionId &&
    [
      "checkout.session.completed",
      "checkout.session.async_payment_succeeded",
      "checkout.session.expired",
      "checkout.session.async_payment_failed",
    ].includes(record.eventType)
  ) {
    const order = await prisma.order.findUnique({
      where: { stripeSessionId: record.checkoutSessionId },
      select: { id: true },
    });
    return order?.id ?? null;
  }
  if (record.refundId && record.eventType.startsWith("refund.")) {
    const order = await prisma.order.findUnique({
      where: { stripeRefundId: record.refundId },
      select: { id: true },
    });
    return order?.id ?? null;
  }
  return null;
};

const retryableError = (error: unknown) => {
  const value = asObject(error);
  const prismaCode = typeof value?.code === "string" && /^P\d{4}$/.test(value.code)
    ? value.code
    : null;
  if (prismaCode) {
    // Connection/pool/transaction conflicts are transient; known data and
    // constraint errors are permanent and should be reviewed rather than retried.
    return new Set(["P1001", "P1002", "P1008", "P1017", "P2024", "P2028", "P2034"])
      .has(prismaCode);
  }

  const stripeType = typeof value?.type === "string" ? value.type : null;
  const stripeCode = typeof value?.code === "string" ? value.code : null;
  if (stripeType?.startsWith("Stripe")) {
    if (["StripeConnectionError", "StripeAPIError", "StripeRateLimitError"].includes(stripeType)) {
      return true;
    }
    if (stripeCode === "lock_timeout" || stripeCode === "idempotency_key_in_use") return true;
    return false;
  }

  if (error instanceof AppError) {
    if (error.statusCode >= 500 || error.statusCode === 429) return true;
    if (error.statusCode !== 409) return false;

    // These messages represent state races/active leases that can settle on a
    // later attempt. Other conflicts describe invalid or mismatched resources.
    const cause = error.message.toLowerCase();
    return [
      "already being processed",
      "changed during",
      "changed before",
      "state has changed",
      "payment state changed",
      "payment state has changed",
      "lease changed",
      "order changed",
      "operation changed",
      "association changed during",
      "association changed before",
      "could not associate",
      "could not cancel order after coupon validation failed",
      "cancelled order payment state changed",
      "could not recover stripe checkout session association",
      "could not recover refund association",
      "could not recover refund operation association",
    ].some((marker) => cause.includes(marker));
  }

  // Unknown transport/adapter failures are retried conservatively.
  return true;
};

const errorMessage = (error: unknown) =>
  (error instanceof Error ? error.message : "Unknown webhook processing error").slice(0, 2000);

const claimAndProcess = async (
  eventRecordId: string,
  allowDeadLetterReplay: boolean,
) => {
  const record = await prisma.stripeWebhookEvent.findUnique({ where: { id: eventRecordId } });
  if (!record) throw new AppError("Stripe webhook event not found", 404);
  if (record.status === "PROCESSED") {
    return { status: "PROCESSED" as const, duplicate: true };
  }
  if (record.status === "DEAD_LETTER" && !allowDeadLetterReplay) {
    return { status: "DEAD_LETTER" as const, duplicate: true };
  }

  const now = new Date();
  const leaseToken = randomUUID();
  const claimOr: Prisma.StripeWebhookEventWhereInput[] = [
    { status: "RECEIVED" },
    {
      status: "FAILED",
      OR: [
        { nextAttemptAt: null },
        { nextAttemptAt: { lte: now } },
      ],
    },
    {
      status: "PROCESSING",
      OR: [
        { leaseUntil: null },
        { leaseUntil: { lt: now } },
      ],
    },
  ];
  if (allowDeadLetterReplay) {
    claimOr.push({ status: "DEAD_LETTER" });
    claimOr.push({ status: "FAILED" });
  }

  const claimed = await prisma.stripeWebhookEvent.updateMany({
    where: { id: record.id, OR: claimOr },
    data: {
      status: "PROCESSING",
      attemptCount: { increment: 1 },
      lastAttemptedAt: now,
      leaseToken,
      leaseUntil: new Date(now.getTime() + EVENT_LEASE_MS),
      nextAttemptAt: null,
      lastError: null,
    },
  });
  if (claimed.count !== 1) {
    const current = await prisma.stripeWebhookEvent.findUnique({ where: { id: record.id } });
    if (current?.status === "PROCESSED") {
      return { status: "PROCESSED" as const, duplicate: true };
    }
    if (current?.status === "DEAD_LETTER") {
      return { status: "DEAD_LETTER" as const, duplicate: true };
    }
    throw new AppError("Stripe event is already processing or is not yet retryable", 503);
  }

  const attempt = record.attemptCount + 1;
  try {
    await processPaymentEvent(record);
    const validatedOrderId = await findValidatedAssociatedOrderId(record);
    const associationSaved = await prisma.stripeWebhookEvent.updateMany({
      where: { id: record.id, status: "PROCESSING", leaseToken },
      data: { orderId: validatedOrderId },
    });
    if (associationSaved.count !== 1) {
      throw new AppError("Stripe event lease changed before association", 503);
    }
    const completed = await prisma.stripeWebhookEvent.updateMany({
      where: {
        id: record.id,
        status: "PROCESSING",
        leaseToken,
      },
      data: {
        status: "PROCESSED",
        processedAt: new Date(),
        leaseToken: null,
        leaseUntil: null,
        nextAttemptAt: null,
        lastError: null,
      },
    });
    if (completed.count !== 1) {
      const current = await prisma.stripeWebhookEvent.findUnique({ where: { id: record.id } });
      if (current?.status === "PROCESSED") {
        return { status: "PROCESSED" as const, duplicate: true };
      }
      throw new AppError("Stripe event lease changed before completion", 503);
    }
    return { status: "PROCESSED" as const, duplicate: false };
  } catch (error) {
    const retryable = retryableError(error);
    const deadLetter = !retryable || attempt >= EVENT_MAX_ATTEMPTS;
    const delay = Math.min(EVENT_MAX_BACKOFF_MS, 30_000 * 2 ** Math.min(attempt - 1, 7));
    let failureState: "FAILED" | "DEAD_LETTER" | "PROCESSED" | null = null;
    try {
      const failed = await prisma.stripeWebhookEvent.updateMany({
        where: {
          id: record.id,
          status: "PROCESSING",
          leaseToken,
        },
        data: {
          status: deadLetter ? "DEAD_LETTER" : "FAILED",
          lastError: errorMessage(error),
          leaseToken: null,
          leaseUntil: null,
          nextAttemptAt: deadLetter ? null : new Date(Date.now() + delay),
        },
      });
      if (failed.count === 1) failureState = deadLetter ? "DEAD_LETTER" : "FAILED";
    } catch {
      // Confirm below whether a newer worker completed this event. Never ack an
      // unrecorded failure merely because a terminal state was intended.
    }
    if (failureState === null) {
      try {
        const current = await prisma.stripeWebhookEvent.findUnique({ where: { id: record.id } });
        if (current?.status === "PROCESSED") {
          return { status: "PROCESSED" as const, duplicate: true };
        }
        if (current?.status === "DEAD_LETTER") failureState = "DEAD_LETTER";
      } catch {
        // The caller must receive a retryable error if durable state cannot be confirmed.
      }
      if (failureState === null) {
        throw new AppError("Could not durably record Stripe event failure", 503);
      }
    }
    if (deadLetter) {
      if (failureState !== "DEAD_LETTER") {
        throw new AppError("Stripe event failure state changed before acknowledgement", 503);
      }
      return { status: "DEAD_LETTER" as const, duplicate: false };
    }
    if (failureState !== "FAILED") {
      throw new AppError("Stripe event failure state changed before retry response", 503);
    }
    throw new AppError("Stripe webhook processing failed and can be retried", 503);
  }
};

export const persistAndProcessStripeWebhookEvent = async (event: Stripe.Event) => {
  const extracted = extractEvent(event);
  const record = await prisma.stripeWebhookEvent.upsert({
    where: { stripeEventId: extracted.stripeEventId },
    create: extracted,
    update: {},
  });
  return claimAndProcess(record.id, false);
};

export const replayStripeWebhookEvent = async (stripeEventId: string) => {
  const record = await prisma.stripeWebhookEvent.findUnique({
    where: { stripeEventId },
  });
  if (!record) throw new AppError("Stripe webhook event not found", 404);
  return claimAndProcess(record.id, true);
};

/** Reclaims one event through the same atomic lease path used by webhook delivery and admin replay. */
export const recoverStripeWebhookEvent = async (eventRecordId: string) =>
  claimAndProcess(eventRecordId, false);

/** Polls a bounded set; database conditional claims arbitrate across instances. */
export const recoverDueStripeWebhookEvents = async () => {
  const now = new Date();
  const due = await prisma.stripeWebhookEvent.findMany({
    where: {
      OR: [
        { status: "RECEIVED" },
        { status: "FAILED", OR: [{ nextAttemptAt: null }, { nextAttemptAt: { lte: now } }] },
        { status: "PROCESSING", OR: [{ leaseUntil: null }, { leaseUntil: { lt: now } }] },
      ],
    },
    select: { id: true },
    orderBy: { receivedAt: "asc" },
    take: EVENT_RECOVERY_BATCH_SIZE,
  });

  for (const event of due) {
    try {
      await recoverStripeWebhookEvent(event.id);
    } catch (error) {
      // One bad event must not prevent the rest of the bounded batch from running.
      console.error("Stripe webhook recovery attempt failed", {
        eventRecordId: event.id,
        message: errorMessage(error),
      });
    }
  }
  return due.length;
};
