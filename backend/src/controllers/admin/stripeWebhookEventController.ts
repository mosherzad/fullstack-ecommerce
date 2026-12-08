import type { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import AppError from "../../utils/appError.js";
import { replayStripeWebhookEvent } from "../../services/stripeWebhookEventServices.js";

export const replayStripeWebhookEventHandler = catchAsync(
  async (req: Request, res: Response) => {
    const stripeEventId = req.params.stripeEventId;
    if (typeof stripeEventId !== "string" || !/^evt_[A-Za-z0-9_]+$/.test(stripeEventId)) {
      throw new AppError("Valid Stripe event ID is required", 400);
    }

    const result = await replayStripeWebhookEvent(stripeEventId);
    res.status(200).json({ status: "success", data: result });
  },
);
