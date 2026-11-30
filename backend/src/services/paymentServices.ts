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

    const expectedAmount = order.total.mul(100).toNumber();

    if (session.currency !== "usd" || session.amount_total !== expectedAmount) {
      throw new AppError("Stripe payment amount does not match the order", 400);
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
      const currentOrder = await tx.order.findUnique({
        where: { id: order.id },
      });

      if (
        currentOrder?.paymentStatus === "PAID" &&
        currentOrder.stripeSessionId === session.id
      ) {
        return { processed: false, reason: "Already processed" };
      }

      return { processed: false, reason: "Order is no longer payable" };
    }

    if (order.couponId) {
      const coupon = await tx.coupon.findUnique({
        where: { id: order.couponId },
        select: {
          isActive: true,
          usageLimit: true,
        },
      });

      if (!coupon || !coupon.isActive) {
        throw new AppError("Coupon is no longer available", 409);
      }

      const couponUpdate = await tx.coupon.updateMany({
        where: {
          id: order.couponId,
          isActive: true,
          ...(coupon.usageLimit !== null
            ? { usedCount: { lt: coupon.usageLimit } }
            : {}),
        },
        data: {
          usedCount: {
            increment: 1,
          },
        },
      });

      if (couponUpdate.count === 0) {
        throw new AppError("Coupon usage limit has been reached", 409);
      }
    }

    return { processed: true };
  });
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
