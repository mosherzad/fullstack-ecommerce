import { getStripe } from "../utils/stripe.js";
import AppError from "../utils/appError.js";
import prisma from "../lib/prisma.js";
import type Stripe from "stripe";

type CreateCheckoutSessionData = {
  orderId: string;
  total: string;
  customerEmail: string;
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
  total,
  customerEmail,
}: CreateCheckoutSessionData) => {
  const stripe = getStripe();

  const clientUrl = process.env.CLIENT_URL?.replace(/\/+$/, "");

  if (!clientUrl) {
    throw new AppError("CLIENT_URL is missing", 500);
  }

  const amountInCents = convertToCents(total);

  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      customer_email: customerEmail,
      client_reference_id: orderId,

      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Order #${orderId}`,
            },
            unit_amount: amountInCents,
          },
          quantity: 1,
        },
      ],

      metadata: {
        orderId,
      },

      payment_intent_data: {
        metadata: {
          orderId,
        },
      },

      success_url: `${clientUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/checkout/cancel?orderId=${orderId}`,
    },
    {
      idempotencyKey: `checkout-${orderId}`,
    },
  );

  if (!session.url) {
    throw new AppError("Stripe Checkout URL was not generated", 500);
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

    // Verify the session is the one associated with this order.
    if (order.stripeSessionId !== session.id) {
      throw new AppError("Stripe session does not match the order", 400);
    }

    // Verify the actual amount and currency received from Stripe.
    const expectedAmount = order.total.mul(100).toNumber();

    if (session.currency !== "usd" || session.amount_total !== expectedAmount) {
      throw new AppError("Stripe payment amount does not match the order", 400);
    }

    // Only one webhook delivery can perform this transition.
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
      // Stripe may deliver the same event more than once.
      const currentOrder = await tx.order.findUnique({
        where: { id: order.id },
      });

      if (
        currentOrder?.paymentStatus === "PAID" &&
        currentOrder.stripeSessionId === session.id
      ) {
        return { processed: false, reason: "Already processed" };
      }

      // A different state may require payment reconciliation.
      return { processed: false, reason: "Order is no longer payable" };
    }

    // Coupon usage is counted only after successful payment.
    if (order.couponId) {
      await tx.coupon.update({
        where: { id: order.couponId },
        data: {
          usedCount: { increment: 1 },
        },
      });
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

    // Restore reserved stock only after the conditional update succeeds.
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
