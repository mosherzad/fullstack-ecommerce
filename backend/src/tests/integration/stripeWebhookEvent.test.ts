import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const row: any = {};
  const prisma: any = {
    order: { findUnique: vi.fn() },
    stripeWebhookEvent: {
      upsert: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      updateMany: vi.fn(),
    },
  };
  const payment = {
    cancelUnpaidStripeOrderService: vi.fn(),
    completeCheckoutSessionService: vi.fn(),
    completeStripeRefundService: vi.fn(),
    refundLateCancelledOrderService: vi.fn(),
    refundStripePaymentService: vi.fn(),
  };
  const stripe = {
    checkout: { sessions: { retrieve: vi.fn() } },
    paymentIntents: { retrieve: vi.fn() },
  };
  return { row, prisma, payment, stripe };
});

vi.mock("../../lib/prisma.js", () => ({ default: mocks.prisma }));
vi.mock("../../utils/stripe.js", () => ({ getStripe: () => mocks.stripe }));
vi.mock("../../services/paymentServices.js", () => mocks.payment);

import { persistAndProcessStripeWebhookEvent, replayStripeWebhookEvent } from "../../services/stripeWebhookEventServices.js";

const createEvent = (overrides: Record<string, unknown> = {}) => ({
  id: "evt_1",
  type: "refund.updated",
  created: 123,
  api_version: "2025-01-01",
  livemode: false,
  data: {
    object: {
      id: "re_1",
      object: "refund",
      status: "failed",
      amount: 2500,
      currency: "usd",
      payment_intent: "pi_1",
      metadata: {
        orderId: "order_1",
        refundOperationId: "refund_op_1",
        purpose: "ORDER_REFUND",
        email: "private@example.test",
      },
      customer: "cus_1",
      client_reference_id: "unneeded-reference",
      ...overrides,
    },
  },
} as any);

describe("durable Stripe webhook event processing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    for (const service of Object.values(mocks.payment)) service.mockReset();
    mocks.prisma.stripeWebhookEvent.updateMany.mockReset();
    Object.assign(mocks.row, {
      id: "db_event_1",
      stripeEventId: "evt_1",
      eventType: "refund.updated",
      checkoutSessionId: null,
      refundId: "re_1",
      paymentIntentId: "pi_1",
      attemptCount: 0,
      status: "RECEIVED",
      nextAttemptAt: null,
    });
    mocks.prisma.stripeWebhookEvent.upsert.mockResolvedValue(mocks.row);
    mocks.prisma.stripeWebhookEvent.findUnique.mockResolvedValue(mocks.row);
    mocks.prisma.order.findUnique.mockResolvedValue(null);
    mocks.prisma.stripeWebhookEvent.findMany.mockResolvedValue([]);
    mocks.prisma.stripeWebhookEvent.updateMany.mockImplementation(async (args: any) => {
      if (args.where.status === "PROCESSING" && args.where.leaseToken) {
        return { count: 1 };
      }
      if (args.where.id === "db_event_1" && args.where.OR) {
        return { count: 1 };
      }
      return { count: 0 };
    });
  });

  it("persists a sanitized verified envelope before processing a refund", async () => {
    const event = createEvent();
    await persistAndProcessStripeWebhookEvent(event);

    expect(mocks.prisma.stripeWebhookEvent.upsert).toHaveBeenCalledWith(expect.objectContaining({
      where: { stripeEventId: "evt_1" },
      create: expect.objectContaining({
        eventType: "refund.updated",
        orderId: null,
        refundId: "re_1",
        paymentIntentId: "pi_1",
      }),
    }));
    const writes = mocks.prisma.stripeWebhookEvent.upsert.mock.invocationCallOrder[0];
    const business = mocks.payment.completeStripeRefundService.mock.invocationCallOrder[0];
    expect(writes!).toBeLessThan(business!);
    const saved = mocks.prisma.stripeWebhookEvent.upsert.mock.calls[0][0].create.payload;
    expect(saved.data.object.metadata).toEqual({
      orderId: "order_1",
      refundOperationId: "refund_op_1",
      purpose: "ORDER_REFUND",
    });
    expect(JSON.stringify(saved)).not.toContain("private@example.test");
    expect(JSON.stringify(saved)).not.toContain("cus_1");
    expect(JSON.stringify(saved)).not.toContain("unneeded-reference");
    expect(mocks.prisma.stripeWebhookEvent.upsert.mock.calls[0][0].create.orderId).toBeNull();
    expect(mocks.payment.completeStripeRefundService).toHaveBeenCalledWith({ id: "re_1" });
  });

  it("does not process a duplicate event already marked PROCESSED", async () => {
    mocks.row.status = "PROCESSED";
    await expect(persistAndProcessStripeWebhookEvent(createEvent())).resolves.toEqual({
      status: "PROCESSED",
      duplicate: true,
    });
    expect(mocks.payment.completeStripeRefundService).not.toHaveBeenCalled();
    expect(mocks.prisma.stripeWebhookEvent.updateMany).not.toHaveBeenCalled();
  });

  it("records a retryable processing failure under the current lease token", async () => {
    mocks.payment.completeStripeRefundService.mockRejectedValue(new Error("temporary failure"));
    mocks.prisma.stripeWebhookEvent.updateMany.mockImplementation(async (args: any) => {
      if (args.where.OR) return { count: 1 };
      return { count: 1 };
    });

    await expect(persistAndProcessStripeWebhookEvent(createEvent())).rejects.toMatchObject({ statusCode: 503 });
    const failure = mocks.prisma.stripeWebhookEvent.updateMany.mock.calls.at(-1)[0];
    expect(failure.where).toMatchObject({ id: "db_event_1", status: "PROCESSING" });
    expect(failure.where.leaseToken).toEqual(expect.any(String));
    expect(failure.data).toMatchObject({ status: "FAILED", lastError: "temporary failure" });
    expect(failure.data.nextAttemptAt).toBeInstanceOf(Date);
  });

  it("uses the same conditional lease claim for an admin replay", async () => {
    mocks.row.status = "FAILED";
    await replayStripeWebhookEvent("evt_1");
    expect(mocks.prisma.stripeWebhookEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: "db_event_1", OR: expect.any(Array) }),
      data: expect.objectContaining({ status: "PROCESSING", leaseToken: expect.any(String) }),
    }));
    expect(mocks.payment.completeStripeRefundService).toHaveBeenCalledWith({ id: "re_1" });
  });

  it("does not overwrite a newer worker result when the lease is lost", async () => {
    mocks.prisma.stripeWebhookEvent.updateMany.mockImplementation(async (args: any) =>
      args.where.OR || Object.hasOwn(args.data, "orderId") ? { count: 1 } : { count: 0 },
    );
    mocks.prisma.stripeWebhookEvent.findUnique
      .mockResolvedValueOnce(mocks.row)
      .mockResolvedValueOnce({ ...mocks.row, status: "PROCESSING", leaseToken: "new-worker" })
      .mockResolvedValueOnce({ ...mocks.row, status: "PROCESSING", leaseToken: "new-worker" });

    await expect(persistAndProcessStripeWebhookEvent(createEvent())).rejects.toMatchObject({ statusCode: 503 });
    const completion = mocks.prisma.stripeWebhookEvent.updateMany.mock.calls
      .find(([args]: any[]) => args.where.status === "PROCESSING" && args.data.status === "PROCESSED");
    expect(completion?.[0].where.leaseToken).toEqual(expect.any(String));
    expect(mocks.payment.completeStripeRefundService).toHaveBeenCalledTimes(1);
  });

  it("allows only one concurrent request to claim and process the same event", async () => {
    let resolveBusiness!: () => void;
    mocks.payment.completeStripeRefundService.mockImplementationOnce(() => new Promise<void>((resolve) => {
      resolveBusiness = resolve;
    }));
    mocks.prisma.stripeWebhookEvent.updateMany.mockImplementation(async (args: any) => {
      if (args.where.OR) {
        if (mocks.row.status !== "RECEIVED") return { count: 0 };
        Object.assign(mocks.row, {
          status: "PROCESSING",
          leaseToken: args.data.leaseToken,
          leaseUntil: new Date(Date.now() + 60_000),
        });
        return { count: 1 };
      }
      if (Object.hasOwn(args.data, "orderId")) return { count: 1 };
      if (args.data.status === "PROCESSED") {
        mocks.row.status = "PROCESSED";
        return { count: 1 };
      }
      return { count: 0 };
    });

    const first = persistAndProcessStripeWebhookEvent(createEvent());
    const second = persistAndProcessStripeWebhookEvent(createEvent());
    await expect(second).rejects.toMatchObject({ statusCode: 503 });
    resolveBusiness();
    await expect(first).resolves.toMatchObject({ status: "PROCESSED" });
    expect(mocks.payment.completeStripeRefundService).toHaveBeenCalledTimes(1);
  });

  it("leaves a completed business operation retryable if marking PROCESSED fails", async () => {
    mocks.prisma.stripeWebhookEvent.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 1 })
      .mockRejectedValueOnce(new Error("database write failed"))
      .mockResolvedValueOnce({ count: 1 });

    await expect(persistAndProcessStripeWebhookEvent(createEvent())).rejects.toMatchObject({ statusCode: 503 });
    const completion = mocks.prisma.stripeWebhookEvent.updateMany.mock.calls[2][0];
    const retryState = mocks.prisma.stripeWebhookEvent.updateMany.mock.calls[3][0];
    expect(completion.where.leaseToken).toEqual(expect.any(String));
    expect(retryState.where.leaseToken).toBe(completion.where.leaseToken);
    expect(retryState.data.status).toBe("FAILED");
  });

  it("returns a retryable error if both PROCESSED and fallback FAILED persistence fail", async () => {
    mocks.prisma.stripeWebhookEvent.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 1 })
      .mockRejectedValueOnce(new Error("processed write failed"))
      .mockRejectedValueOnce(new Error("failure write failed"));
    mocks.prisma.stripeWebhookEvent.findUnique
      .mockResolvedValueOnce(mocks.row)
      .mockResolvedValueOnce({ ...mocks.row, status: "PROCESSING", leaseToken: "current-token" });

    await expect(persistAndProcessStripeWebhookEvent(createEvent())).rejects.toMatchObject({ statusCode: 503 });
  });

  it("does not return a dead-letter acknowledgement if the failure update throws", async () => {
    mocks.row.attemptCount = 9;
    mocks.payment.completeStripeRefundService.mockRejectedValue(new Error("temporary Stripe outage"));
    mocks.prisma.stripeWebhookEvent.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockRejectedValueOnce(new Error("database unavailable"));

    await expect(persistAndProcessStripeWebhookEvent(createEvent())).rejects.toMatchObject({ statusCode: 503 });
  });

  it("does not return a dead-letter acknowledgement if its conditional update affects zero rows", async () => {
    mocks.row.attemptCount = 9;
    mocks.payment.completeStripeRefundService.mockRejectedValue(new Error("temporary Stripe outage"));
    mocks.prisma.stripeWebhookEvent.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });
    mocks.prisma.stripeWebhookEvent.findUnique.mockResolvedValue({ ...mocks.row, status: "PROCESSING" });

    await expect(persistAndProcessStripeWebhookEvent(createEvent())).rejects.toMatchObject({ statusCode: 503 });
  });

  it("acknowledges a permanent failure only after DEAD_LETTER is durably written", async () => {
    const { default: AppError } = await import("../../utils/appError.js");
    mocks.payment.completeStripeRefundService.mockRejectedValue(new AppError("invalid association", 400));
    mocks.prisma.stripeWebhookEvent.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 1 });

    await expect(persistAndProcessStripeWebhookEvent(createEvent())).resolves.toMatchObject({
      status: "DEAD_LETTER",
      duplicate: false,
    });
    expect(mocks.prisma.stripeWebhookEvent.updateMany.mock.calls[1][0].data.status).toBe("DEAD_LETTER");
  });

  it.each([
    ["database serialization conflict", Object.assign(new Error("serialization conflict"), { code: "P2034" }), "FAILED"],
    ["Stripe rate limit", Object.assign(new Error("rate limited"), { type: "StripeRateLimitError" }), "FAILED"],
    ["permanent refund mismatch", Object.assign(new Error("mismatch"), { statusCode: 409 }), "DEAD_LETTER"],
    ["recoverable Order race", Object.assign(new Error("Order changed during refund reconciliation"), { statusCode: 409 }), "FAILED"],
  ])("classifies %s by its cause", async (_label, error, expectedStatus) => {
    if (typeof (error as any).statusCode === "number") {
      const { default: AppError } = await import("../../utils/appError.js");
      error = new AppError((error as Error).message, (error as any).statusCode);
    }
    mocks.payment.completeStripeRefundService.mockRejectedValue(error);
    if (expectedStatus === "FAILED") {
      await expect(persistAndProcessStripeWebhookEvent(createEvent())).rejects.toMatchObject({ statusCode: 503 });
    } else {
      await expect(persistAndProcessStripeWebhookEvent(createEvent())).resolves.toMatchObject({ status: expectedStatus });
    }
    expect(mocks.prisma.stripeWebhookEvent.updateMany.mock.calls.at(-1)?.[0].data.status)
      .toBe(expectedStatus);
  });

  it("does not persist an Order relation from event metadata without a business-validated association", async () => {
    const event = createEvent({ metadata: { orderId: "nonexistent-order" } });
    await persistAndProcessStripeWebhookEvent(event);

    expect(mocks.prisma.stripeWebhookEvent.upsert.mock.calls[0][0].create.orderId).toBeNull();
    expect(mocks.prisma.order.findUnique).toHaveBeenCalledWith({
      where: { stripeRefundId: "re_1" },
      select: { id: true },
    });
    expect(mocks.prisma.stripeWebhookEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ leaseToken: expect.any(String) }),
      data: { orderId: null },
    }));
  });

  it("links a refund event only through the Order's validated stored refund association", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({ id: "validated-order" });
    await persistAndProcessStripeWebhookEvent(createEvent({ metadata: { orderId: "unrelated-order" } }));

    expect(mocks.prisma.stripeWebhookEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: "db_event_1", status: "PROCESSING", leaseToken: expect.any(String) }),
      data: { orderId: "validated-order" },
    }));
  });

  it.each([
    "checkout.session.completed",
    "checkout.session.async_payment_succeeded",
    "checkout.session.expired",
    "checkout.session.async_payment_failed",
  ])("replays %s by retrieving its stored Checkout Session ID", async (type) => {
    const paymentPaid = type === "checkout.session.completed" ||
      type === "checkout.session.async_payment_succeeded";
    const event = {
      id: `evt_${type}`,
      type,
      data: { object: {
        id: "cs_replay",
        object: "checkout.session",
        status: type === "checkout.session.expired" ? "expired" : "complete",
        payment_status: paymentPaid ? "paid" : "unpaid",
        payment_intent: "pi_replay",
        metadata: { orderId: "order_1" },
      } },
    } as any;
    mocks.prisma.stripeWebhookEvent.upsert.mockImplementationOnce(async ({ create }: any) => {
      Object.assign(mocks.row, create, {
        id: "db_event_1",
        attemptCount: 0,
        status: "RECEIVED",
        nextAttemptAt: null,
      });
      return mocks.row;
    });
    mocks.stripe.checkout.sessions.retrieve.mockResolvedValue(event.data.object);
    mocks.stripe.paymentIntents.retrieve.mockResolvedValue({ status: "requires_payment_method" });
    mocks.payment.completeCheckoutSessionService.mockResolvedValue({ processed: true });
    mocks.payment.cancelUnpaidStripeOrderService.mockResolvedValue({ processed: true });

    await persistAndProcessStripeWebhookEvent(event);

    expect(mocks.prisma.stripeWebhookEvent.upsert.mock.calls.at(-1)?.[0].create.checkoutSessionId)
      .toBe("cs_replay");
    expect(mocks.stripe.checkout.sessions.retrieve).toHaveBeenCalledWith("cs_replay");
  });

  it("polls only due failures and expired processing records in a bounded batch", async () => {
    const { recoverDueStripeWebhookEvents } = await import("../../services/stripeWebhookEventServices.js");
    mocks.prisma.stripeWebhookEvent.findMany.mockResolvedValue([]);
    await recoverDueStripeWebhookEvents();

    expect(mocks.prisma.stripeWebhookEvent.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { OR: expect.arrayContaining([
        { status: "FAILED", OR: [{ nextAttemptAt: null }, { nextAttemptAt: { lte: expect.any(Date) } }] },
        { status: "PROCESSING", OR: [{ leaseUntil: null }, { leaseUntil: { lt: expect.any(Date) } }] },
      ]) },
      take: 25,
    }));
  });

  it("picks up selected due events through the normal claim and processing path", async () => {
    const { recoverDueStripeWebhookEvents } = await import("../../services/stripeWebhookEventServices.js");
    mocks.prisma.stripeWebhookEvent.findMany.mockResolvedValue([{ id: "db_event_1" }]);
    await expect(recoverDueStripeWebhookEvents()).resolves.toBe(1);

    expect(mocks.prisma.stripeWebhookEvent.findUnique).toHaveBeenCalledWith({ where: { id: "db_event_1" } });
    expect(mocks.payment.completeStripeRefundService).toHaveBeenCalledWith({ id: "re_1" });
  });
});
