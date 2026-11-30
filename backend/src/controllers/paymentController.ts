import type { Request, Response } from "express";
import {
  cancelUnpaidStripeOrderService,
  completeCheckoutSessionService,
  createCheckoutSessionService,
} from "../services/paymentServices.js";
import AppError from "../utils/appError.js";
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

  const session = await createCheckoutSessionService({
    orderId,
    userId,
  });

  res.status(200).json({
    success: true,
    message: "Checkout session retrieved or created successfully",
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
