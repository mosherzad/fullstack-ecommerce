import { getStripe } from "../utils/stripe.js";
import AppError from "../utils/appError.js";
import prisma from "../lib/prisma.js";
import type Stripe from "stripe";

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

  const idempotencyKey = `checkout-${order.id}-${
    order.stripeSessionId ?? "initial"
  }`;

  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      customer_email: order.user.email,
      client_reference_id: order.id,

      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Order #${order.id}`,
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],

      metadata: {
        orderId: order.id,
      },

      payment_intent_data: {
        metadata: {
          orderId: order.id,
        },
      },

      success_url: `${clientUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/checkout/cancel?orderId=${order.id}`,
    },
    {
      idempotencyKey,
    },
  );

  if (!session.url) {
    throw new AppError("Stripe Checkout URL was not generated", 500);
  }

  const updated = await prisma.order.updateMany({
    where: {
      id: order.id,
      userId,
      status: "PENDING",
      paymentMethod: "STRIPE",
      paymentStatus: "UNPAID",
      stripeSessionId: order.stripeSessionId,
    },
    data: {
      stripeSessionId: session.id,
    },
  });

  if (updated.count === 0) {
    const latestOrder = await prisma.order.findUnique({
      where: { id: order.id },
    });

    if (
      latestOrder?.stripeSessionId === session.id &&
      latestOrder.status === "PENDING" &&
      latestOrder.paymentMethod === "STRIPE" &&
      latestOrder.paymentStatus === "UNPAID"
    ) {
      return {
        sessionId: session.id,
        checkoutUrl: session.url,
      };
    }

    throw new AppError("Order is no longer available for payment", 409);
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
  const orderId = session.metadata?.orderId;

  if (!orderId) {
    throw new AppError("Stripe session has no order ID", 400);
  }

  if (session.payment_status !== "paid") {
    return { processed: false, reason: "Payment is not complete" };
  }

  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new AppError("Order not found for Stripe session", 404);
    }

    if (order.stripeSessionId !== session.id) {
      throw new AppError("Stripe session does not match the order", 400);
    }

    const expectedAmount = order.total.mul(100).toNumber();

    if (session.currency !== "usd" || session.amount_total !== expectedAmount) {
      throw new AppError("Stripe payment amount does not match the order", 400);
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
        stripeSessionId: session.id,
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
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: "CANCELLED",
            paymentStatus: "REFUND_PENDING",
          },
        });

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

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new AppError("Order not found for Stripe session", 404);
    }

    if (order.stripeSessionId !== session.id) {
      throw new AppError("Stripe session does not match the order", 400);
    }

    const updated = await tx.order.updateMany({
      where: {
        id: order.id,
        stripeSessionId: session.id,
        status: "PENDING",
        paymentMethod: "STRIPE",
        paymentStatus: "UNPAID",
      },
      data: {
        status: "CANCELLED",
        paymentStatus: reason === "FAILED" ? "FAILED" : "UNPAID",
      },
    });

    if (updated.count === 0) {
      return { processed: false, reason: "Order already changed" };
    }

    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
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
      paymentStatus: true,
      stripeRefundId: true,
    },
  });

  if (!order || order.paymentStatus !== "REFUND_PENDING") {
    throw new AppError("Order is not awaiting a refund", 409);
  }

  // Reuse an existing refund instead of creating another one.
  if (order.stripeRefundId) {
    const existingRefund = await stripe.refunds.retrieve(order.stripeRefundId);

    if (existingRefund.payment_intent !== paymentIntentId) {
      throw new AppError("Refund does not match the payment", 409);
    }

    return existingRefund;
  }

  const refund = await stripe.refunds.create(
    {
      payment_intent: paymentIntentId,
      metadata: { orderId },
    },
    {
      idempotencyKey: `refund-order-${orderId}`,
    },
  );

  // Save the refund ID without changing payment status.
  const saved = await prisma.order.updateMany({
    where: {
      id: orderId,
      paymentStatus: "REFUND_PENDING",
      stripeRefundId: null,
    },
    data: {
      stripeRefundId: refund.id,
    },
  });

  if (saved.count === 0) {
    const latestOrder = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        stripeRefundId: true,
        paymentStatus: true,
      },
    });

    if (
      latestOrder?.stripeRefundId !== refund.id &&
      latestOrder?.paymentStatus !== "REFUNDED"
    ) {
      throw new AppError("Could not save Stripe refund ID", 409);
    }
  }

  return refund;
};

export const completeStripeRefundService = async (refund: Stripe.Refund) => {
  const orderId = refund.metadata?.orderId;

  if (!orderId) {
    throw new AppError("Refund has no order ID", 400);
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      stripeRefundId: true,
      paymentStatus: true,
    },
  });

  if (!order) {
    throw new AppError("Order not found for refund", 404);
  }

  // Ignore duplicate events after finalization.
  if (
    order.stripeRefundId === refund.id &&
    (order.paymentStatus === "REFUNDED" ||
      order.paymentStatus === "REFUND_FAILED")
  ) {
    return {
      processed: false,
      reason: "Refund already finalized",
    };
  }

  if (order.stripeRefundId !== refund.id) {
    throw new AppError("Refund does not match the order", 409);
  }

  let paymentStatus: "REFUNDED" | "REFUND_FAILED";

  if (refund.status === "succeeded") {
    paymentStatus = "REFUNDED";
  } else if (refund.status === "failed" || refund.status === "canceled") {
    paymentStatus = "REFUND_FAILED";
  } else {
    return {
      processed: false,
      reason: `Refund is not finalized: ${refund.status}`,
    };
  }

  const updated = await prisma.order.updateMany({
    where: {
      id: orderId,
      stripeRefundId: refund.id,
      paymentStatus: "REFUND_PENDING",
    },
    data: {
      paymentStatus,
    },
  });

  return {
    processed: updated.count === 1,
    paymentStatus,
  };
};
