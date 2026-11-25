import type { Request, Response } from "express";
import {
  cancelUnpaidStripeOrderService,
  completeCheckoutSessionService,
  createCheckoutSessionService,
} from "../services/paymentServices.js";
import AppError from "../utils/appError.js";
import prisma from "../lib/prisma.js";
import type Stripe from "stripe";
import { getStripe } from "../utils/stripe.js";

export const createCheckoutSessionHandler = async (
  req: Request,
  res: Response,
) => {
  const { orderId } = req.body;
  const userId = req.user!.userId;

  if (!orderId || typeof orderId !== "string") {
    throw new AppError("Valid order ID is required", 400);
  }

  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      userId,
      status: "PENDING",
      paymentStatus: "UNPAID",
      paymentMethod: "STRIPE",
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

  // Avoid creating another session if one is already associated
  // with this order. We will improve this to retrieve/reuse the
  // existing session in a later step.
  if (order.stripeSessionId) {
    throw new AppError("A checkout session already exists for this order", 409);
  }

  const session = await createCheckoutSessionService({
    orderId: order.id,
    total: order.total.toString(),
    customerEmail: order.user.email,
  });

  // Save the Stripe session ID only while the order is still eligible.
  const updated = await prisma.order.updateMany({
    where: {
      id: order.id,
      userId,
      status: "PENDING",
      paymentStatus: "UNPAID",
      stripeSessionId: null,
    },
    data: {
      stripeSessionId: session.sessionId,
    },
  });

  if (updated.count === 0) {
    throw new AppError("Order is no longer available for payment", 409);
  }

  res.status(200).json({
    success: true,
    message: "Checkout session created successfully",
    data: session,
  });
};

export const stripeWebhookHandler = async (req: Request, res: Response) => {
  const signature = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (typeof signature !== "string" || !webhookSecret) {
    throw new AppError("Invalid Stripe webhook configuration", 400);
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      req.body,
      signature,
      webhookSecret,
    );
  } catch {
    throw new AppError("Invalid Stripe webhook signature", 400);
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;

      if (session.payment_status === "paid") {
        await completeCheckoutSessionService(session);
      }

      break;
    }

    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object as Stripe.Checkout.Session;

      await completeCheckoutSessionService(session);
      break;
    }

    case "checkout.session.expired": {
      const session = event.data.object as Stripe.Checkout.Session;

      await cancelUnpaidStripeOrderService(session, "EXPIRED");
      break;
    }

    case "checkout.session.async_payment_failed": {
      const session = event.data.object as Stripe.Checkout.Session;

      await cancelUnpaidStripeOrderService(session, "FAILED");
      break;
    }

    default:
      break;
  }

  res.status(200).json({ received: true });
};
