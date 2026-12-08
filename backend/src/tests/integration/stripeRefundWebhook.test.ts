import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  constructEvent: vi.fn(),
  persistAndProcess: vi.fn(),
}));

vi.mock("../../utils/stripe.js", () => ({
  getStripe: () => ({ webhooks: { constructEvent: mocks.constructEvent } }),
}));
vi.mock("../../services/paymentServices.js", () => ({
  createCheckoutSessionService: vi.fn(),
}));
vi.mock("../../services/stripeWebhookEventServices.js", () => ({
  persistAndProcessStripeWebhookEvent: mocks.persistAndProcess,
}));

import { stripeWebhookHandler } from "../../controllers/paymentController.js";

describe("Stripe refund webhook routing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  });

  it.each(["refund.succeeded", "refund.updated", "refund.failed"])(
    "%s is durably recorded and delegated to the unified event processor",
    async (type) => {
      const event = { id: `evt_${type}`, type, data: { object: { id: "re_test", status: "failed" } } };
      mocks.constructEvent.mockReturnValue(event);
      const request: any = { headers: { "stripe-signature": "signature" }, body: Buffer.from("event") };
      const response: any = { status: vi.fn().mockReturnThis(), json: vi.fn() };

      await stripeWebhookHandler(request, response);

      expect(mocks.persistAndProcess).toHaveBeenCalledWith(event);
      expect(response.status).toHaveBeenCalledWith(200);
      expect(response.json).toHaveBeenCalledWith({ received: true });
    },
  );

  it("does not persist or process an event when signature verification fails", async () => {
    mocks.constructEvent.mockImplementation(() => {
      throw new Error("invalid signature");
    });
    const request: any = { headers: { "stripe-signature": "invalid" }, body: Buffer.from("event") };
    const response: any = { status: vi.fn().mockReturnThis(), json: vi.fn() };

    await expect(stripeWebhookHandler(request, response)).rejects.toMatchObject({ statusCode: 400 });

    expect(mocks.persistAndProcess).not.toHaveBeenCalled();
    expect(response.status).not.toHaveBeenCalled();
  });

  it("does not send a success response when event processing rejects", async () => {
    const event = { id: "evt_refund", type: "refund.failed", data: { object: { id: "re_test" } } };
    mocks.constructEvent.mockReturnValue(event);
    mocks.persistAndProcess.mockRejectedValue(new Error("durable state could not be recorded"));
    const request: any = { headers: { "stripe-signature": "signature" }, body: Buffer.from("event") };
    const response: any = { status: vi.fn().mockReturnThis(), json: vi.fn() };

    await expect(stripeWebhookHandler(request, response)).rejects.toThrow("durable state could not be recorded");

    expect(response.status).not.toHaveBeenCalled();
    expect(response.json).not.toHaveBeenCalled();
  });
});
