import { getStripe } from "../utils/stripe.js";
import AppError from "../utils/appError.js";
import prisma from "../lib/prisma.js";
import type Stripe from "stripe";
import { randomUUID } from "node:crypto";

type CreateCheckoutSessionData = {
  orderId: string;
  userId: string;
};

const convertToCents = (total: string): number => {
  if (!/^\d+(\.\d{1,2})?$/.test(total)) {
    throw new AppError("Invalid order total", 400);
  }

  const [whole, fraction = ""] = total.split(".");

  const amountInCents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  if (!Number.isSafeInteger(amountInCents) || amountInCents <= 0) {
    throw new AppError("Invalid order total", 400);
  }

  return amountInCents;
};

type CheckoutSessionOrder = {
  id: string;
  createdAt: Date;
  user: { email: string };
};

const findMatchingCheckoutSession = async (
  order: CheckoutSessionOrder,
  amountInCents: number,
) => {
  const stripe = getStripe();
  const matchingSessions: Stripe.Checkout.Session[] = [];
  for (const status of ["open", "complete"] as const) {
    let page = await stripe.checkout.sessions.list({
      customer_details: { email: order.user.email },
      status,
      created: { gte: Math.floor(order.createdAt.getTime() / 1000) - 300 },
      limit: 100,
    });
    while (true) {
      matchingSessions.push(...page.data.filter((candidate) =>
        candidate.metadata?.orderId === order.id ||
        candidate.client_reference_id === order.id,
      ));
      if (matchingSessions.length > 1 || !page.has_more || page.data.length === 0) break;
      page = await stripe.checkout.sessions.list({
        customer_details: { email: order.user.email },
        status,
        created: { gte: Math.floor(order.createdAt.getTime() / 1000) - 300 },
        limit: 100,
        starting_after: page.data[page.data.length - 1]!.id,
      });
    }
    if (matchingSessions.length > 1) break;
  }
  if (matchingSessions.length > 1) {
    throw new AppError("Multiple Stripe sessions match this order; reconciliation is required", 409);
  }
  const candidate = matchingSessions[0];
  if (!candidate) return null;
  if (
    candidate.metadata?.orderId !== order.id ||
    candidate.client_reference_id !== order.id ||
    candidate.mode !== "payment" ||
    candidate.amount_total !== amountInCents ||
    candidate.currency !== "usd" ||
    (candidate.status === "open" &&
      (candidate.payment_status !== "unpaid" || !candidate.url)) ||
    (candidate.status === "complete" && candidate.payment_status !== "paid")
  ) {
    throw new AppError("Stripe session does not match the order", 409);
  }
  return candidate;
};

export const findCheckoutSessionForOrderService = async (orderId: string) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      total: true,
      createdAt: true,
      user: { select: { email: true } },
    },
  });
  if (!order) throw new AppError("Order not found", 404);
  return findMatchingCheckoutSession(
    order,
    order.total.mul(100).toNumber(),
  );
};

const resolveCheckoutSessionAfterOrderRace = async (
  sessionId: string,
  orderId: string,
): Promise<never> => {
  let session = await retrieveCheckoutSessionService(sessionId);
  if (session.status === "open") {
    try {
      session = await expireCheckoutSessionService(sessionId);
    } catch {
      session = await retrieveCheckoutSessionService(sessionId);
    }
  }

  if (session.status === "complete" && session.payment_status === "paid") {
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
    throw new AppError(
      `Order ${orderId} changed while Checkout Session ${sessionId} was being created`,
      409,
    );
  }

  if (session.status === "expired" && session.payment_status === "unpaid") {
    throw new AppError(
      `Order ${orderId} changed while Checkout Session ${sessionId} was being created`,
      409,
    );
  }

  throw new AppError(
    `Checkout Session ${sessionId} for order ${orderId} remains unresolved; retry reconciliation`,
    503,
  );
};

export const createCheckoutSessionService = async ({
  orderId,
  userId,
}: CreateCheckoutSessionData) => {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      userId,
      status: "PENDING",
      paymentMethod: "STRIPE",
      paymentStatus: "UNPAID",
    },
    include: {
      user: {
        select: {
          email: true,
        },
      },
    },
  });

  if (!order) {
    throw new AppError("Order not found or unavailable", 404);
  }

  const amountInCents = convertToCents(order.total.toString());

  if (order.stripeSessionId) {
    const existingSession = await retrieveCheckoutSessionService(
      order.stripeSessionId,
    );

    if (
      existingSession.metadata?.orderId !== order.id ||
      existingSession.client_reference_id !== order.id
    ) {
      throw new AppError("Stripe session does not match the order", 409);
    }

    if (
      existingSession.amount_total !== amountInCents ||
      existingSession.currency !== "usd"
    ) {
      throw new AppError("Stripe session amount does not match the order", 409);
    }

    if (
      existingSession.status === "open" &&
      existingSession.payment_status === "unpaid" &&
      existingSession.url
    ) {
      return {
        sessionId: existingSession.id,
        checkoutUrl: existingSession.url,
      };
    }

    if (existingSession.status === "complete") {
      throw new AppError("Checkout session is already completed", 409);
    }

    if (existingSession.status !== "expired") {
      throw new AppError("Checkout session cannot be reused", 409);
    }

    if (existingSession.mode !== "payment") {
      throw new AppError("Invalid Stripe session mode", 409);
    }
  }

  const clientUrl = process.env.CLIENT_URL?.replace(/\/+$/, "");

  if (!clientUrl) {
    throw new AppError("CLIENT_URL is missing", 500);
  }

  const stripe = getStripe();
  const idempotencyKey = `checkout-${order.id}-${order.stripeSessionId ?? "initial"}`;
  let session: Stripe.Checkout.Session | undefined;

  session = await findMatchingCheckoutSession(order, amountInCents) ?? undefined;

  if (!session) {
    try {
      session = await stripe.checkout.sessions.create(
        {
          mode: "payment",
          customer_email: order.user.email,
          client_reference_id: order.id,
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: { name: `Order #${order.id}` },
                unit_amount: amountInCents,
              },
              quantity: 1,
            },
          ],
          metadata: { orderId: order.id },
          payment_intent_data: {
            metadata: { orderId: order.id },
          },
          success_url: `${clientUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${clientUrl}/checkout/cancel?orderId=${order.id}`,
        },
        { idempotencyKey },
      );
    } catch (error) {
      console.error("Stripe Checkout Session creation outcome is uncertain", {
        orderId: order.id,
        idempotencyKey,
      });
      throw error;
    }
  }

  let updated;
  try {
    updated = await prisma.order.updateMany({
      where: {
        id: order.id,
        userId,
        status: "PENDING",
        paymentMethod: "STRIPE",
        paymentStatus: "UNPAID",
        stripeSessionId: order.stripeSessionId,
      },
      data: { stripeSessionId: session.id },
    });
  } catch (error) {
    console.error("Stripe Checkout Session created but Order save failed", {
      orderId: order.id,
      checkoutSessionId: session.id,
    });
    await resolveCheckoutSessionAfterOrderRace(session.id, order.id);
  }

  if (!updated) {
    throw new AppError("Checkout Session association could not be confirmed", 503);
  }

  if (updated.count === 0) {
    let latestOrder;
    try {
      latestOrder = await prisma.order.findUnique({ where: { id: order.id } });
    } catch {
      console.error("Stripe Checkout Session association could not be checked", {
        orderId: order.id,
        checkoutSessionId: session.id,
      });
      await resolveCheckoutSessionAfterOrderRace(session.id, order.id);
    }

    if (latestOrder?.stripeSessionId !== session.id) {
      console.error("Stripe Checkout Session could not be associated with Order", {
        orderId: order.id,
        checkoutSessionId: session.id,
      });
      await resolveCheckoutSessionAfterOrderRace(session.id, order.id);
    }
  }

  if (
    session.status !== "open" ||
    session.payment_status !== "unpaid" ||
    !session.url
  ) {
    throw new AppError(
      `Checkout Session ${session.id} for order ${order.id} is not open; payment reconciliation is required`,
      409,
    );
  }

  return {
    sessionId: session.id,
    checkoutUrl: session.url,
  };
};

export const retrieveCheckoutSessionService = async (sessionId: string) => {
  const stripe = getStripe();

  return stripe.checkout.sessions.retrieve(sessionId);
};

export const expireCheckoutSessionService = async (sessionId: string) => {
  const stripe = getStripe();

  return stripe.checkout.sessions.expire(sessionId);
};

export const completeCheckoutSessionService = async (
  session: Stripe.Checkout.Session,
) => {
  const stripe = getStripe();
  const verifiedSession = await stripe.checkout.sessions.retrieve(session.id);
  const orderId = verifiedSession.metadata?.orderId;

  if (!orderId) {
    throw new AppError("Stripe session has no order ID", 400);
  }
  if (
    verifiedSession.id !== session.id ||
    verifiedSession.payment_status !== "paid" ||
    verifiedSession.mode !== "payment" ||
    verifiedSession.client_reference_id !== orderId
  ) {
    return { processed: false, reason: "Payment is not complete" };
  }

  const paymentIntentId =
    typeof verifiedSession.payment_intent === "string"
      ? verifiedSession.payment_intent
      : verifiedSession.payment_intent?.id;
  if (!paymentIntentId) {
    throw new AppError("Stripe payment intent not found", 400);
  }
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
  if (paymentIntent.status !== "succeeded") {
    return { processed: false, reason: "Payment intent is not successful" };
  }

  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { refundOperation: true, items: true },
    });

    if (!order) {
      throw new AppError("Order not found for Stripe session", 404);
    }

    if (
      order.paymentMethod !== "STRIPE" ||
      (order.stripeSessionId !== null && order.stripeSessionId !== verifiedSession.id)
    ) {
      throw new AppError("Stripe session does not match the order", 400);
    }

    const expectedAmount = order.total.mul(100).toNumber();

    if (
      verifiedSession.currency !== "usd" ||
      verifiedSession.amount_total !== expectedAmount
    ) {
      throw new AppError("Stripe payment amount does not match the order", 400);
    }

    if (!order.stripeSessionId) {
      const canRecoverSession =
        (order.status === "PENDING" && order.paymentStatus === "UNPAID") ||
        (order.status === "CANCELLED" &&
          (order.paymentStatus === "UNPAID" || order.paymentStatus === "FAILED"));
      if (!canRecoverSession) {
        throw new AppError("Order state cannot accept a recovered Checkout Session", 409);
      }
      const associated = await tx.order.updateMany({
        where: {
          id: order.id,
          status: order.status,
          paymentMethod: "STRIPE",
          paymentStatus: order.paymentStatus,
          stripeSessionId: null,
        },
        data: { stripeSessionId: verifiedSession.id },
      });
      if (associated.count !== 1) {
        throw new AppError("Could not recover Stripe Checkout Session association", 409);
      }
    }

    if (order.status === "CANCELLED" && order.paymentStatus !== "REFUNDED") {
      if (order.paymentStatus === "REFUND_PENDING" && order.refundOperation) {
        if (order.refundOperation.stripePaymentIntentId !== paymentIntentId) {
          throw new AppError("Refund operation does not match payment", 409);
        }
        if (!order.refundOperation.idempotencyKey.startsWith("late-refund-")) {
          return {
            processed: false,
            refundRequired: true,
            orderId: order.id,
          };
        }
        return {
          processed: false,
          refundRequired: true,
          latePayment: true,
          orderId: order.id,
          refundOperationId: order.refundOperation.id,
        };
      }

      if (order.paymentStatus === "UNPAID" || order.paymentStatus === "FAILED") {
        const changed = await tx.order.updateMany({
          where: {
            id: order.id,
            status: "CANCELLED",
            paymentMethod: "STRIPE",
            paymentStatus: order.paymentStatus,
            stripeSessionId: verifiedSession.id,
          },
          data: { paymentStatus: "REFUND_PENDING" },
        });
        if (changed.count !== 1) {
          throw new AppError("Cancelled order payment state changed", 409);
        }

        const operation = await tx.refundOperation.upsert({
          where: { orderId: order.id },
          create: {
            orderId: order.id,
            stripePaymentIntentId: paymentIntentId,
            idempotencyKey: `late-refund-${order.id}`,
          },
          update: {},
        });
        if (operation.stripePaymentIntentId !== paymentIntentId) {
          throw new AppError("Refund operation does not match payment", 409);
        }
        return {
          processed: false,
          refundRequired: true,
          latePayment: true,
          orderId: order.id,
          refundOperationId: operation.id,
        };
      }
    }

    if (order.paymentStatus === "REFUND_PENDING") {
      return {
        processed: false,
        refundRequired: true,
        orderId: order.id,
      };
    }

    if (order.paymentStatus === "PAID" || order.paymentStatus === "REFUNDED") {
      return { processed: false, reason: "Already processed" };
    }

    const updated = await tx.order.updateMany({
      where: {
        id: order.id,
        stripeSessionId: verifiedSession.id,
        status: "PENDING",
        paymentStatus: "UNPAID",
      },
      data: {
        status: "PROCESSING",
        paymentStatus: "PAID",
      },
    });

    if (updated.count === 0) {
      return {
        processed: false,
        reason: "Order is no longer payable",
      };
    }

    if (order.couponId) {
      const coupon = await tx.coupon.findUnique({
        where: { id: order.couponId },
        select: {
          isActive: true,
          usageLimit: true,
        },
      });

      let couponAvailable = false;

      if (coupon?.isActive) {
        const couponUpdate = await tx.coupon.updateMany({
          where: {
            id: order.couponId,
            isActive: true,
            ...(coupon.usageLimit !== null
              ? { usedCount: { lt: coupon.usageLimit } }
              : {}),
          },
          data: {
            usedCount: { increment: 1 },
          },
        });

        couponAvailable = couponUpdate.count === 1;
      }

      if (!couponAvailable) {
        const cancelled = await tx.order.updateMany({
          where: {
            id: order.id,
            stripeSessionId: verifiedSession.id,
            status: "PROCESSING",
            paymentStatus: "PAID",
          },
          data: {
            status: "CANCELLED",
            paymentStatus: "REFUND_PENDING",
          },
        });
        if (cancelled.count !== 1) {
          throw new AppError("Could not cancel order after coupon validation failed", 409);
        }
        for (const item of [...order.items].sort((a, b) => a.variantId.localeCompare(b.variantId))) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
        }

        return {
          processed: false,
          refundRequired: true,
          orderId: order.id,
        };
      }
    }

    return { processed: true };
  });

  return result;
};

type FailedPaymentReason = "EXPIRED" | "FAILED";

export const cancelUnpaidStripeOrderService = async (
  session: Stripe.Checkout.Session,
  reason: FailedPaymentReason,
) => {
  const orderId = session.metadata?.orderId;

  if (!orderId) {
    throw new AppError("Stripe session has no order ID", 400);
  }
  if (session.client_reference_id !== orderId) {
    throw new AppError("Stripe session does not reference its order", 400);
  }

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new AppError("Order not found for Stripe session", 404);
    }

    if (order.stripeSessionId && order.stripeSessionId !== session.id) {
      throw new AppError("Stripe session does not match the order", 400);
    }

    const updated = await tx.order.updateMany({
      where: {
        id: order.id,
        stripeSessionId: order.stripeSessionId,
        status: "PENDING",
        paymentMethod: "STRIPE",
        paymentStatus: "UNPAID",
      },
      data: {
        stripeSessionId: session.id,
        status: "CANCELLED",
        paymentStatus: reason === "FAILED" ? "FAILED" : "UNPAID",
      },
    });

    if (updated.count === 0) {
      return { processed: false, reason: "Order already changed" };
    }

    for (const item of [...order.items].sort((a, b) => a.variantId.localeCompare(b.variantId))) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: {
          stock: { increment: item.quantity },
        },
      });
    }

    return { processed: true };
  });
};

export const refundStripePaymentService = async (
  session: Stripe.Checkout.Session,
  orderId: string,
) => {
  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;

  if (!paymentIntentId) {
    throw new AppError("Stripe payment intent not found", 400);
  }

  const stripe = getStripe();

  // Verify the order is still waiting for a refund.
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      total: true,
      status: true,
      paymentMethod: true,
      paymentStatus: true,
      stripeRefundId: true,
      stripeSessionId: true,
    },
  });

  if (
    !order || order.status !== "CANCELLED" || order.paymentMethod !== "STRIPE" ||
    order.paymentStatus !== "REFUND_PENDING" || !order.stripeSessionId ||
    order.stripeSessionId !== session.id
  ) {
    throw new AppError("Order is not awaiting a refund", 409);
  }
  const verifiedSession = await stripe.checkout.sessions.retrieve(session.id);
  const verifiedPaymentIntentId = typeof verifiedSession.payment_intent === "string"
    ? verifiedSession.payment_intent
    : verifiedSession.payment_intent?.id;
  if (
    verifiedSession.id !== order.stripeSessionId ||
    verifiedSession.metadata?.orderId !== orderId ||
    verifiedSession.payment_status !== "paid" ||
    verifiedPaymentIntentId !== paymentIntentId
  ) {
    throw new AppError("Paid Checkout Session does not match refund order", 409);
  }

  const operation = await prisma.refundOperation.upsert({
    where: { orderId },
    create: {
      orderId,
      stripePaymentIntentId: paymentIntentId,
      idempotencyKey: `refund-order-${orderId}`,
    },
    update: {},
  });
  if (
    operation.stripePaymentIntentId !== paymentIntentId ||
    operation.idempotencyKey.startsWith("late-refund-")
  ) {
    throw new AppError("Refund operation does not match coupon refund", 409);
  }

  const expectedAmount = order.total.mul(100).toNumber();
  const validateRefund = (refund: Stripe.Refund) => {
    const refundPi = typeof refund.payment_intent === "string"
      ? refund.payment_intent
      : refund.payment_intent?.id;
    if (
      refundPi !== paymentIntentId || refund.amount !== expectedAmount ||
      refund.currency !== "usd" || refund.metadata?.orderId !== orderId ||
      (refund.metadata?.refundOperationId && refund.metadata.refundOperationId !== operation.id) ||
      (refund.metadata?.purpose && refund.metadata.purpose !== "coupon_limit_failure")
    ) {
      throw new AppError("Existing Stripe refund does not match coupon refund operation", 409);
    }
  };
  const knownRefundId = operation.stripeRefundId ?? order.stripeRefundId;
  if (knownRefundId) {
    const refund = await stripe.refunds.retrieve(knownRefundId);
    validateRefund(refund);
    await prisma.$transaction(async (tx) => {
      const operationSaved = await tx.refundOperation.updateMany({
        where: {
          id: operation.id,
          OR: [{ stripeRefundId: null }, { stripeRefundId: refund.id }],
          status: { not: "SUCCEEDED" },
        },
        data: {
          stripeRefundId: refund.id,
          status: refund.status === "succeeded"
            ? "SUCCEEDED"
            : refund.status === "failed" || refund.status === "canceled"
              ? "FAILED"
              : "IN_FLIGHT",
          leaseToken: null,
          leaseUntil: null,
        },
      });
      if (operationSaved.count !== 1 && operation.status !== "SUCCEEDED") {
        throw new AppError("Could not associate existing Stripe refund with operation", 409);
      }
      const orderSaved = await tx.order.updateMany({
        where: {
          id: orderId,
          paymentStatus: "REFUND_PENDING",
          OR: [{ stripeRefundId: null }, { stripeRefundId: refund.id }],
        },
        data: { stripeRefundId: refund.id },
      });
      if (orderSaved.count !== 1) {
        const current = await tx.order.findUnique({ where: { id: orderId }, select: { stripeRefundId: true } });
        if (current?.stripeRefundId !== refund.id) {
          throw new AppError("Could not associate existing Stripe refund with order", 409);
        }
      }
    });
    await completeStripeRefundService(refund);
    return refund;
  }

  const now = new Date();
  const leaseToken = randomUUID();
  const claimed = await prisma.refundOperation.updateMany({
    where: {
      id: operation.id,
      OR: [
        { status: "REQUESTED" },
        { status: "UNKNOWN" },
        { status: "RECONCILIATION_REQUIRED" },
        { status: "IN_FLIGHT", leaseUntil: { lt: now } },
      ],
    },
    data: {
      status: "IN_FLIGHT",
      leaseToken,
      leaseUntil: new Date(now.getTime() + REFUND_LEASE_MS),
      attemptStartedAt: operation.attemptStartedAt ?? now,
      attemptCount: { increment: 1 },
      lastError: null,
    },
  });
  if (claimed.count !== 1) throw new AppError("Refund operation is already being processed", 503);

  const markUnknown = async (error: unknown) => {
    await prisma.refundOperation.updateMany({
      where: { id: operation.id, leaseToken },
      data: {
        status: "UNKNOWN",
        leaseToken: null,
        leaseUntil: null,
        lastError: error instanceof Error ? error.message.slice(0, 500) : "Unknown Stripe error",
      },
    });
  };

  let matched: Stripe.Refund[] = [];
  try {
    let page = await stripe.refunds.list({ payment_intent: paymentIntentId, limit: 100 });
    while (true) {
      matched.push(...page.data.filter((candidate) =>
        candidate.metadata?.orderId === orderId &&
        (!candidate.metadata?.refundOperationId || candidate.metadata.refundOperationId === operation.id) &&
        (!candidate.metadata?.purpose || candidate.metadata.purpose === "coupon_limit_failure"),
      ));
      if (matched.length > 1 || !page.has_more || page.data.length === 0) break;
      page = await stripe.refunds.list({
        payment_intent: paymentIntentId,
        limit: 100,
        starting_after: page.data[page.data.length - 1]!.id,
      });
    }
  } catch (error) {
    await markUnknown(error);
    throw error;
  }
  if (matched.length > 1) {
    await prisma.refundOperation.updateMany({
      where: { id: operation.id, leaseToken },
      data: { status: "RECONCILIATION_REQUIRED", leaseToken: null, leaseUntil: null, lastError: "Multiple Stripe refunds match coupon operation" },
    });
    throw new AppError("Multiple Stripe refunds match coupon operation", 409);
  }
  let refund = matched[0];
  if (refund) {
    try { validateRefund(refund); } catch (error) {
      await prisma.refundOperation.updateMany({
        where: { id: operation.id, leaseToken },
        data: { status: "RECONCILIATION_REQUIRED", leaseToken: null, leaseUntil: null, lastError: "Matching refund has unexpected payment details" },
      });
      throw error;
    }
  } else if (
    operation.attemptStartedAt &&
    now.getTime() - operation.attemptStartedAt.getTime() >= IDEMPOTENCY_SAFE_WINDOW_MS
  ) {
    await prisma.refundOperation.updateMany({
      where: { id: operation.id, leaseToken },
      data: { status: "RECONCILIATION_REQUIRED", leaseToken: null, leaseUntil: null, lastError: "No matching refund found after safe retry window" },
    });
    throw new AppError("Refund requires reconciliation before retry", 503);
  } else {
    try {
      refund = await stripe.refunds.create(
        {
          payment_intent: paymentIntentId,
          metadata: {
            orderId,
            refundOperationId: operation.id,
            purpose: "coupon_limit_failure",
          },
        },
        { idempotencyKey: operation.idempotencyKey },
      );
    } catch (error) {
      await markUnknown(error);
      throw error;
    }
  }

  if (!refund) throw new AppError("Refund could not be recovered", 503);
  await prisma.$transaction(async (tx) => {
    const operationSaved = await tx.refundOperation.updateMany({
      where: { id: operation.id, leaseToken },
      data: {
        stripeRefundId: refund.id,
        status: refund.status === "succeeded"
          ? "SUCCEEDED"
          : refund.status === "failed" || refund.status === "canceled"
            ? "FAILED"
            : "IN_FLIGHT",
        leaseToken: null,
        leaseUntil: null,
        lastError: null,
      },
    });
    if (operationSaved.count !== 1) throw new AppError("Refund lease changed before persistence", 409);
    const orderSaved = await tx.order.updateMany({
      where: {
        id: orderId,
        status: "CANCELLED",
        paymentMethod: "STRIPE",
        paymentStatus: "REFUND_PENDING",
        OR: [{ stripeRefundId: null }, { stripeRefundId: refund.id }],
      },
      data: { stripeRefundId: refund.id },
    });
    if (orderSaved.count !== 1) throw new AppError("Could not associate Stripe refund with order", 409);
  });
  await completeStripeRefundService(refund);
  return refund;
};

const REFUND_LEASE_MS = 3 * 60 * 1000;
const IDEMPOTENCY_SAFE_WINDOW_MS = 20 * 60 * 60 * 1000;

/** Processes the durable refund operation created for a late payment. */
export const refundLateCancelledOrderService = async (
  session: Stripe.Checkout.Session,
  orderId: string,
  refundOperationId: string,
) => {
  const stripe = getStripe();
  const verifiedSession = await stripe.checkout.sessions.retrieve(session.id);
  const operation = await prisma.refundOperation.findUnique({
    where: { id: refundOperationId },
    include: { order: true },
  });
  if (
    !operation ||
    operation.orderId !== orderId ||
    operation.order.status !== "CANCELLED" ||
    operation.order.paymentMethod !== "STRIPE" ||
    operation.order.paymentStatus !== "REFUND_PENDING"
  ) {
    throw new AppError("Late payment refund operation is unavailable", 409);
  }

  const paymentIntentId =
    typeof verifiedSession.payment_intent === "string"
      ? verifiedSession.payment_intent
      : verifiedSession.payment_intent?.id;

  const paymentIntent = paymentIntentId
    ? await stripe.paymentIntents.retrieve(paymentIntentId)
    : null;
  if (
    !paymentIntentId ||
    verifiedSession.id !== session.id ||
    paymentIntent?.status !== "succeeded" ||
    paymentIntentId !== operation.stripePaymentIntentId ||
    verifiedSession.id !== operation.order.stripeSessionId ||
    verifiedSession.metadata?.orderId !== orderId ||
    verifiedSession.client_reference_id !== orderId ||
    verifiedSession.mode !== "payment" ||
    verifiedSession.payment_status !== "paid" ||
    verifiedSession.currency !== "usd" ||
    verifiedSession.amount_total !== operation.order.total.mul(100).toNumber()
  ) {
    throw new AppError("Paid Checkout Session does not match refund order", 409);
  }

  const knownRefundId = operation.stripeRefundId ?? operation.order.stripeRefundId;
  if (knownRefundId) {
    const savedRefund = await stripe.refunds.retrieve(knownRefundId);
    const expectedAmount = operation.order.total.mul(100).toNumber();
    if (
      savedRefund.payment_intent !== paymentIntentId ||
      savedRefund.metadata?.orderId !== orderId ||
      savedRefund.metadata?.refundOperationId !== operation.id ||
      savedRefund.amount !== expectedAmount ||
      savedRefund.currency !== "usd"
    ) {
      throw new AppError("Stored refund does not match the operation", 409);
    }
    if (!operation.stripeRefundId) {
      await prisma.$transaction(async (tx) => {
        const operationUpdate = await tx.refundOperation.updateMany({
          where: { id: operation.id, stripeRefundId: null },
          data: {
            stripeRefundId: savedRefund.id,
            status: savedRefund.status === "succeeded"
              ? "SUCCEEDED"
              : savedRefund.status === "failed" || savedRefund.status === "canceled"
                ? "FAILED"
                : "IN_FLIGHT",
          },
        });
        if (operationUpdate.count !== 1) {
          throw new AppError("Refund operation changed before refund association", 409);
        }
        const orderUpdate = await tx.order.updateMany({
          where: {
            id: orderId,
            paymentStatus: "REFUND_PENDING",
            OR: [{ stripeRefundId: null }, { stripeRefundId: savedRefund.id }],
          },
          data: { stripeRefundId: savedRefund.id },
        });
        if (orderUpdate.count !== 1) {
          throw new AppError("Order changed before refund association", 409);
        }
      });
    }
    await completeStripeRefundService(savedRefund);
    return savedRefund;
  }

  const now = new Date();
  const leaseToken = randomUUID();
  const claimed = await prisma.refundOperation.updateMany({
    where: {
      id: operation.id,
      OR: [
        { status: "REQUESTED" },
        { status: "UNKNOWN" },
        { status: "RECONCILIATION_REQUIRED" },
        { status: "IN_FLIGHT", leaseUntil: { lt: now } },
      ],
    },
    data: {
      status: "IN_FLIGHT",
      leaseToken,
      leaseUntil: new Date(now.getTime() + REFUND_LEASE_MS),
      attemptStartedAt: operation.attemptStartedAt ?? now,
      attemptCount: { increment: 1 },
      lastError: null,
    },
  });
  if (claimed.count !== 1) {
    throw new AppError("Refund operation is already being processed", 503);
  }

  const markUnknown = async (error: unknown) => {
    await prisma.refundOperation.updateMany({
      where: { id: operation.id, leaseToken },
      data: {
        status: "UNKNOWN",
        leaseToken: null,
        leaseUntil: null,
        lastError: error instanceof Error ? error.message.slice(0, 500) : "Unknown Stripe error",
      },
    });
  };

  let matchedRefund: Stripe.Refund | undefined;
  try {
    let page = await stripe.refunds.list({ payment_intent: paymentIntentId, limit: 100 });
    while (true) {
      matchedRefund = page.data.find(
        (refund) =>
          refund.metadata?.orderId === orderId &&
          refund.metadata?.refundOperationId === operation.id &&
          refund.metadata?.purpose === "late_payment_after_cancellation",
      );
      if (matchedRefund || !page.has_more || page.data.length === 0) break;
      page = await stripe.refunds.list({
        payment_intent: paymentIntentId,
        limit: 100,
        starting_after: page.data[page.data.length - 1]!.id,
      });
    }
  } catch (error) {
    await markUnknown(error);
    throw error;
  }

  const expectedAmount = operation.order.total.mul(100).toNumber();
  if (
    matchedRefund &&
    (matchedRefund.payment_intent !== paymentIntentId ||
      matchedRefund.amount !== expectedAmount ||
      matchedRefund.currency !== "usd")
  ) {
    await prisma.refundOperation.updateMany({
      where: { id: operation.id, leaseToken },
      data: {
        status: "RECONCILIATION_REQUIRED",
        leaseToken: null,
        leaseUntil: null,
        lastError: "Matching refund metadata found with unexpected payment details",
      },
    });
    throw new AppError("Existing Stripe refund needs reconciliation", 409);
  }

  if (
    !matchedRefund &&
    operation.attemptStartedAt &&
    now.getTime() - operation.attemptStartedAt.getTime() >= IDEMPOTENCY_SAFE_WINDOW_MS
  ) {
    await prisma.refundOperation.updateMany({
      where: { id: operation.id, leaseToken },
      data: {
        status: "RECONCILIATION_REQUIRED",
        leaseToken: null,
        leaseUntil: null,
        lastError: "No matching refund found after the safe idempotency retry window",
      },
    });
    throw new AppError("Refund requires reconciliation before retry", 503);
  }

  let refund: Stripe.Refund;
  if (matchedRefund) {
    refund = matchedRefund;
  } else {
    try {
      refund = await stripe.refunds.create(
        {
          payment_intent: paymentIntentId,
          metadata: {
            orderId,
            refundOperationId: operation.id,
            purpose: "late_payment_after_cancellation",
          },
        },
        { idempotencyKey: operation.idempotencyKey },
      );
    } catch (error) {
      await markUnknown(error);
      throw error;
    }
  }

  await prisma.$transaction(async (tx) => {
    const operationUpdate = await tx.refundOperation.updateMany({
      where: { id: operation.id, leaseToken },
      data: {
        stripeRefundId: refund.id,
        status: refund.status === "succeeded"
          ? "SUCCEEDED"
          : refund.status === "failed" || refund.status === "canceled"
            ? "FAILED"
            : "IN_FLIGHT",
        leaseToken: null,
        leaseUntil: null,
        lastError: null,
      },
    });
    if (operationUpdate.count !== 1) {
      throw new AppError("Refund lease changed before persistence", 409);
    }
    const orderUpdate = await tx.order.updateMany({
      where: {
        id: orderId,
        status: "CANCELLED",
        paymentMethod: "STRIPE",
        paymentStatus: "REFUND_PENDING",
        OR: [{ stripeRefundId: null }, { stripeRefundId: refund.id }],
      },
      data: { stripeRefundId: refund.id },
    });
    if (orderUpdate.count !== 1) {
      throw new AppError("Could not associate refund with cancelled order", 409);
    }
    if (refund.status === "succeeded") {
      await tx.order.updateMany({
        where: { id: orderId, paymentStatus: "REFUND_PENDING", stripeRefundId: refund.id },
        data: { paymentStatus: "REFUNDED" },
      });
    }
  });
  await completeStripeRefundService(refund);
  return refund;
};

export const completeStripeRefundService = async (eventRefund: Stripe.Refund) => {
  const stripe = getStripe();
  const refund = await stripe.refunds.retrieve(eventRefund.id);
  const orderId = refund.metadata?.orderId;
  if (!orderId) {
    throw new AppError("Retrieved refund has no order ID", 409);
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      total: true,
      paymentMethod: true,
      paymentStatus: true,
      stripeRefundId: true,
      stripeSessionId: true,
    },
  });
  if (!order) throw new AppError("Order not found for refund", 404);
  if (
    order.paymentMethod !== "STRIPE" ||
    (order.stripeRefundId !== null && order.stripeRefundId !== refund.id)
  ) {
    throw new AppError("Refund does not match the order", 409);
  }

  const operation = await prisma.refundOperation.findUnique({
    where: { orderId },
  });
  if (operation && (
    (operation.stripeRefundId !== null && operation.stripeRefundId !== refund.id) ||
    operation.orderId !== order.id ||
    (refund.metadata?.refundOperationId !== undefined && refund.metadata.refundOperationId !== operation.id)
  )) {
    throw new AppError("Refund does not match the durable operation", 409);
  }
  if (
    refund.metadata?.refundOperationId &&
    (!operation || refund.metadata.refundOperationId !== operation.id)
  ) {
    throw new AppError("Refund operation metadata does not match", 409);
  }
  if (
    operation &&
    !refund.metadata?.refundOperationId &&
    order.stripeRefundId !== refund.id &&
    operation.stripeRefundId !== refund.id
  ) {
    throw new AppError("Unassociated refund is missing its operation metadata", 409);
  }

  let paymentIntentId = operation?.stripePaymentIntentId;
  if (!paymentIntentId && order.stripeSessionId) {
    const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
    paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;
  }
  const refundPaymentIntentId = typeof refund.payment_intent === "string"
    ? refund.payment_intent
    : refund.payment_intent?.id;
  const expectedAmount = order.total.mul(100).toNumber();
  const expectedPurpose = operation?.idempotencyKey.startsWith("late-refund-")
    ? "late_payment_after_cancellation"
    : "coupon_limit_failure";
  if (
    !paymentIntentId ||
    refundPaymentIntentId !== paymentIntentId ||
    refund.amount !== expectedAmount ||
    refund.currency !== "usd" ||
    refund.metadata?.orderId !== order.id ||
    (refund.metadata?.refundOperationId !== undefined &&
      (!operation || refund.metadata.refundOperationId !== operation.id)) ||
    (operation?.idempotencyKey.startsWith("late-refund-") &&
      (refund.metadata?.refundOperationId !== operation.id || refund.metadata?.purpose !== expectedPurpose)) ||
    (refund.metadata?.purpose !== undefined && refund.metadata.purpose !== expectedPurpose)
  ) {
    throw new AppError("Retrieved refund details do not match the order", 409);
  }

  if (order.stripeRefundId !== refund.id || operation?.stripeRefundId !== refund.id) {
    try {
      await prisma.$transaction(async (tx) => {
        const currentOrder = await tx.order.findUnique({
          where: { id: order.id },
          select: { stripeRefundId: true },
        });
        if (!currentOrder || (currentOrder.stripeRefundId !== null && currentOrder.stripeRefundId !== refund.id)) {
          throw new AppError("Refund association changed during recovery", 409);
        }
        if (currentOrder.stripeRefundId === null) {
          const attachedOrder = await tx.order.updateMany({
            where: { id: order.id, stripeRefundId: null },
            data: { stripeRefundId: refund.id },
          });
          if (attachedOrder.count !== 1) {
            throw new AppError("Could not recover refund association with Order", 409);
          }
        }
        if (operation) {
          const currentOperation = await tx.refundOperation.findUnique({
            where: { id: operation.id },
          });
          if (!currentOperation || (currentOperation.stripeRefundId !== null && currentOperation.stripeRefundId !== refund.id)) {
            throw new AppError("Refund operation association changed during recovery", 409);
          }
          if (currentOperation.stripeRefundId === null) {
            const attachedOperation = await tx.refundOperation.updateMany({
              where: { id: operation.id, stripeRefundId: null },
              data: { stripeRefundId: refund.id },
            });
            if (attachedOperation.count !== 1) {
              throw new AppError("Could not recover refund association with operation", 409);
            }
          }
        }
      });
    } catch (error) {
      const [latestOrder, latestOperation] = await Promise.all([
        prisma.order.findUnique({ where: { id: order.id }, select: { stripeRefundId: true } }),
        operation ? prisma.refundOperation.findUnique({ where: { id: operation.id } }) : null,
      ]);
      if (
        latestOrder?.stripeRefundId !== refund.id ||
        (operation && latestOperation?.stripeRefundId !== refund.id)
      ) throw error;
    }
  }

  let paymentStatus: "REFUNDED" | "REFUND_FAILED";
  if (refund.status === "succeeded") paymentStatus = "REFUNDED";
  else if (refund.status === "failed" || refund.status === "canceled") {
    paymentStatus = "REFUND_FAILED";
  } else {
    return { processed: false, reason: `Refund is not finalized: ${refund.status}` };
  }

  const operationStatus = paymentStatus === "REFUNDED" ? "SUCCEEDED" : "FAILED";
  try {
    const transactionResult = await prisma.$transaction(async (tx) => {
      const currentOrder = await tx.order.findUnique({
        where: { id: order.id },
        select: { paymentStatus: true, stripeRefundId: true },
      });
      const currentOperation = operation
        ? await tx.refundOperation.findUnique({ where: { id: operation.id } })
        : null;
      if (!currentOrder || currentOrder.stripeRefundId !== refund.id) {
        throw new AppError("Refund association changed during reconciliation", 409);
      }
      if (
        currentOrder.paymentStatus === paymentStatus &&
        (!operation || currentOperation?.status === operationStatus)
      ) return "already-reconciled" as const;
      if (
        currentOrder.paymentStatus === "REFUNDED" &&
        paymentStatus === "REFUND_FAILED" &&
        (!operation || currentOperation?.status === "SUCCEEDED")
      ) return "success-preserved" as const;
      if (paymentStatus === "REFUND_FAILED" && currentOperation?.status === "SUCCEEDED") {
        throw new AppError("Successful refund operation cannot regress", 409);
      }
      const allowedOrderStates = paymentStatus === "REFUNDED"
        ? ["REFUND_PENDING", "REFUND_FAILED"]
        : ["REFUND_PENDING"];
      if (!allowedOrderStates.includes(currentOrder.paymentStatus)) {
        throw new AppError("Order state conflicts with refund reconciliation", 409);
      }
      const orderUpdate = await tx.order.updateMany({
        where: {
          id: order.id,
          stripeRefundId: refund.id,
          paymentStatus: currentOrder.paymentStatus,
        },
        data: { paymentStatus },
      });
      if (orderUpdate.count !== 1) {
        throw new AppError("Order changed during refund reconciliation", 409);
      }
      if (operation) {
        if (!currentOperation || currentOperation.stripeRefundId !== refund.id) {
          throw new AppError("Refund operation association changed", 409);
        }
        const operationUpdate = await tx.refundOperation.updateMany({
          where: {
            id: operation.id,
            stripeRefundId: refund.id,
            status: currentOperation.status,
          },
          data: {
            status: operationStatus,
            leaseToken: null,
            leaseUntil: null,
            lastError: null,
          },
        });
        if (operationUpdate.count !== 1) {
          throw new AppError("Refund operation changed during reconciliation", 409);
        }
      }
      return "updated" as const;
    });
    if (transactionResult === "success-preserved") {
      return { processed: false, reason: "Successful refund cannot regress" };
    }
    if (transactionResult === "already-reconciled") {
      return { processed: false, reason: "Refund already reconciled" };
    }
    return { processed: true, paymentStatus };
  } catch (error) {
    // The transaction rolled back; distinguish a concurrent duplicate/success from a real conflict.
    const [latestOrder, latestOperation] = await Promise.all([
      prisma.order.findUnique({
        where: { id: order.id },
        select: { paymentStatus: true, stripeRefundId: true },
      }),
      operation ? prisma.refundOperation.findUnique({ where: { id: operation.id } }) : null,
    ]);
    const operationIsConsistent = !operation || latestOperation?.stripeRefundId === refund.id;
    if (
      latestOrder?.stripeRefundId === refund.id &&
      operationIsConsistent &&
      latestOrder.paymentStatus === paymentStatus &&
      (!operation || latestOperation?.status === operationStatus)
    ) return { processed: false, reason: "Refund already reconciled" };
    if (
      paymentStatus === "REFUND_FAILED" &&
      latestOrder?.stripeRefundId === refund.id &&
      latestOrder.paymentStatus === "REFUNDED" &&
      (!operation || latestOperation?.status === "SUCCEEDED")
    ) return { processed: false, reason: "Successful refund cannot regress" };
    throw error;
  }
};
