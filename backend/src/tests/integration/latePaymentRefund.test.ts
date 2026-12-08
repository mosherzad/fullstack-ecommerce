import { beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";

const mocks = vi.hoisted(() => {
  const prisma: any = {
    $transaction: vi.fn(),
    order: { findUnique: vi.fn(), findFirst: vi.fn(), updateMany: vi.fn() },
    coupon: { findUnique: vi.fn(), updateMany: vi.fn() },
    product: { update: vi.fn() },
    refundOperation: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
      upsert: vi.fn(),
    },
  };
  const stripe: any = {
    checkout: { sessions: { retrieve: vi.fn(), list: vi.fn(), create: vi.fn() } },
    paymentIntents: { retrieve: vi.fn() },
    refunds: { list: vi.fn(), create: vi.fn(), retrieve: vi.fn() },
  };
  return { prisma, stripe };
});

vi.mock("../../lib/prisma.js", () => ({ default: mocks.prisma }));
vi.mock("../../utils/stripe.js", () => ({ getStripe: () => mocks.stripe }));

import {
  completeCheckoutSessionService,
  completeStripeRefundService,
  cancelUnpaidStripeOrderService,
  createCheckoutSessionService,
  refundStripePaymentService,
  refundLateCancelledOrderService,
} from "../../services/paymentServices.js";

const session = {
  id: "cs_test_order",
  metadata: { orderId: "order-1" },
  client_reference_id: "order-1",
  mode: "payment",
  payment_status: "paid",
  payment_intent: "pi_test_order",
  amount_total: 2599,
  currency: "usd",
} as unknown as Stripe.Checkout.Session;

const order = {
  id: "order-1",
  status: "CANCELLED",
  paymentMethod: "STRIPE",
  paymentStatus: "UNPAID",
  stripeSessionId: "cs_test_order",
  stripeRefundId: null,
  total: { mul: () => ({ toNumber: () => 2599 }) },
  refundOperation: null,
};

const operation = {
  id: "refund-op-1",
  orderId: "order-1",
  stripePaymentIntentId: "pi_test_order",
  stripeRefundId: null,
  idempotencyKey: "late-refund-order-1",
  status: "REQUESTED",
  attemptStartedAt: null,
  order: { ...order, paymentStatus: "REFUND_PENDING" },
};

const refund = {
  id: "re_test_order",
  payment_intent: "pi_test_order",
  amount: 2599,
  currency: "usd",
  status: "pending",
  metadata: {
    orderId: "order-1",
    refundOperationId: "refund-op-1",
    purpose: "late_payment_after_cancellation",
  },
} as unknown as Stripe.Refund;

describe("late Stripe payment refunds", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.prisma.$transaction.mockImplementation((callback: any) =>
      callback(mocks.prisma),
    );
    mocks.stripe.checkout.sessions.retrieve.mockResolvedValue(session);
    mocks.stripe.paymentIntents.retrieve.mockResolvedValue({
      id: "pi_test_order",
      status: "succeeded",
    });
    mocks.stripe.refunds.retrieve.mockResolvedValue(refund);
    mocks.prisma.order.findUnique.mockResolvedValue(order);
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });
    mocks.prisma.refundOperation.upsert.mockResolvedValue(operation);
  });

  it("records a verified late payment as refund pending without restoring stock", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order);
    mocks.prisma.refundOperation.upsert.mockResolvedValue({ ...operation });

    const result = await completeCheckoutSessionService(session);

    expect(result).toMatchObject({
      refundRequired: true,
      latePayment: true,
      orderId: "order-1",
      refundOperationId: "refund-op-1",
    });
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: "CANCELLED" }),
        data: { paymentStatus: "REFUND_PENDING" },
      }),
    );
    expect(mocks.prisma.refundOperation.upsert).toHaveBeenCalled();
    expect(mocks.prisma.product.update).not.toHaveBeenCalled();
  });

  it("resumes the durable operation for a duplicate successful webhook", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({
      ...order,
      paymentStatus: "REFUND_PENDING",
      refundOperation: { ...operation },
    });

    const result = await completeCheckoutSessionService(session);

    expect(result).toMatchObject({
      latePayment: true,
      refundRequired: true,
      refundOperationId: operation.id,
    });
    expect(mocks.prisma.refundOperation.upsert).not.toHaveBeenCalled();
  });

  it("reuses an existing refund instead of creating another", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({
      ...order,
      paymentMethod: "STRIPE",
      paymentStatus: "REFUND_PENDING",
      stripeRefundId: refund.id,
      total: { mul: () => ({ toNumber: () => 2599 }) },
    });
    mocks.prisma.refundOperation.findUnique.mockResolvedValue({
      ...operation,
      stripeRefundId: refund.id,
    });
    mocks.stripe.refunds.retrieve.mockResolvedValue(refund);

    const result = await refundLateCancelledOrderService(
      session,
      "order-1",
      operation.id,
    );

    expect(result.id).toBe(refund.id);
    expect(mocks.stripe.refunds.create).not.toHaveBeenCalled();
  });

  it("uses one claimed lease and attaches identifying refund metadata", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({
      ...order,
      paymentMethod: "STRIPE",
      paymentStatus: "REFUND_PENDING",
      stripeRefundId: refund.id,
      total: { mul: () => ({ toNumber: () => 2599 }) },
    });
    mocks.prisma.refundOperation.findUnique.mockResolvedValue(operation);
    mocks.prisma.refundOperation.updateMany.mockResolvedValue({ count: 1 });
    mocks.stripe.refunds.list.mockResolvedValue({ data: [], has_more: false });
    mocks.stripe.refunds.create.mockResolvedValue(refund);
    mocks.prisma.refundOperation.updateMany.mockResolvedValue({ count: 1 });
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });

    await refundLateCancelledOrderService(session, "order-1", operation.id);

    expect(mocks.stripe.refunds.create).toHaveBeenCalledWith(
      expect.objectContaining({
        payment_intent: "pi_test_order",
        metadata: expect.objectContaining({
          orderId: "order-1",
          refundOperationId: "refund-op-1",
          purpose: "late_payment_after_cancellation",
        }),
      }),
      { idempotencyKey: operation.idempotencyKey },
    );
  });

  it("reconciles an abandoned lease before creating a refund", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({
      ...order,
      paymentMethod: "STRIPE",
      paymentStatus: "REFUND_PENDING",
      stripeRefundId: refund.id,
      total: { mul: () => ({ toNumber: () => 2599 }) },
    });
    mocks.prisma.refundOperation.findUnique.mockResolvedValue({
      ...operation,
      status: "IN_FLIGHT",
      leaseUntil: new Date(Date.now() - 1000),
    });
    mocks.prisma.refundOperation.updateMany.mockResolvedValue({ count: 1 });
    mocks.stripe.refunds.list.mockResolvedValue({ data: [refund], has_more: false });
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });

    await refundLateCancelledOrderService(session, "order-1", operation.id);

    expect(mocks.stripe.refunds.create).not.toHaveBeenCalled();
    expect(mocks.prisma.refundOperation.updateMany).toHaveBeenCalled();
  });

  it("recovers a Stripe-accepted refund after the database save failed", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({
      ...order,
      paymentMethod: "STRIPE",
      paymentStatus: "REFUND_PENDING",
      stripeRefundId: refund.id,
      total: { mul: () => ({ toNumber: () => 2599 }) },
    });
    mocks.prisma.refundOperation.findUnique
      .mockResolvedValueOnce(operation)
      .mockResolvedValueOnce({
        ...operation,
        status: "IN_FLIGHT",
        leaseUntil: new Date(Date.now() - 1000),
        attemptStartedAt: new Date(),
      });
    mocks.prisma.refundOperation.updateMany.mockResolvedValue({ count: 1 });
    mocks.stripe.refunds.list
      .mockResolvedValueOnce({ data: [], has_more: false })
      .mockResolvedValueOnce({ data: [refund], has_more: false });
    mocks.stripe.refunds.create.mockResolvedValue(refund);
    mocks.prisma.$transaction
      .mockRejectedValueOnce(new Error("database unavailable"))
      .mockImplementationOnce((callback: any) => callback(mocks.prisma));
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });

    await expect(
      refundLateCancelledOrderService(session, "order-1", operation.id),
    ).rejects.toThrow("database unavailable");
    await refundLateCancelledOrderService(session, "order-1", operation.id);

    expect(mocks.stripe.refunds.create).toHaveBeenCalledTimes(1);
    expect(mocks.stripe.refunds.list).toHaveBeenCalledTimes(2);
  });

  it("does not issue a refund when another worker holds the active lease", async () => {
    mocks.prisma.refundOperation.findUnique.mockResolvedValue(operation);
    mocks.prisma.refundOperation.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      refundLateCancelledOrderService(session, "order-1", operation.id),
    ).rejects.toThrow("Refund operation is already being processed");
    expect(mocks.stripe.refunds.create).not.toHaveBeenCalled();
  });

  it("does not create another refund after the safe idempotency window", async () => {
    mocks.prisma.refundOperation.findUnique.mockResolvedValue({
      ...operation,
      attemptStartedAt: new Date(Date.now() - 21 * 60 * 60 * 1000),
    });
    mocks.prisma.refundOperation.updateMany.mockResolvedValue({ count: 1 });
    mocks.stripe.refunds.list.mockResolvedValue({ data: [], has_more: false });

    await expect(
      refundLateCancelledOrderService(session, "order-1", operation.id),
    ).rejects.toThrow("Refund requires reconciliation before retry");
    expect(mocks.stripe.refunds.create).not.toHaveBeenCalled();
  });
});

describe("Stripe refund reconciliation", () => {
  const regularOrder = {
    id: "order-1",
    total: { mul: () => ({ toNumber: () => 2599 }) },
    paymentMethod: "STRIPE",
    paymentStatus: "REFUND_PENDING",
    stripeRefundId: "re_test_order",
    stripeSessionId: "cs_test_order",
  };
  const regularRefund = (status: string) => ({
    id: "re_test_order",
    payment_intent: "pi_test_order",
    amount: 2599,
    currency: "usd",
    status,
    metadata: { orderId: "order-1" },
  }) as unknown as Stripe.Refund;

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.prisma.$transaction.mockImplementation((callback: any) => callback(mocks.prisma));
    mocks.prisma.order.findUnique.mockResolvedValue(regularOrder);
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });
    mocks.prisma.refundOperation.findUnique.mockResolvedValue(null);
    mocks.prisma.refundOperation.updateMany.mockResolvedValue({ count: 1 });
    mocks.stripe.checkout.sessions.retrieve.mockResolvedValue(session);
  });

  it("retrieves the current Stripe refund and finalizes confirmed success", async () => {
    mocks.stripe.refunds.retrieve.mockResolvedValue(regularRefund("succeeded"));
    const result = await completeStripeRefundService(regularRefund("failed"));
    expect(mocks.stripe.refunds.retrieve).toHaveBeenCalledWith("re_test_order");
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      data: { paymentStatus: "REFUNDED" },
    }));
    expect(mocks.stripe.refunds.create).not.toHaveBeenCalled();
    expect(result.paymentStatus).toBe("REFUNDED");
  });

  it("finalizes a confirmed failure from Stripe", async () => {
    mocks.stripe.refunds.retrieve.mockResolvedValue(regularRefund("failed"));
    const result = await completeStripeRefundService(regularRefund("succeeded"));
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      data: { paymentStatus: "REFUND_FAILED" },
    }));
    expect(result.paymentStatus).toBe("REFUND_FAILED");
  });

  it("recovers missing Order and RefundOperation IDs from refund metadata", async () => {
    let currentOrder: any = { ...regularOrder, stripeRefundId: null };
    let currentOperation: any = {
      ...operation,
      idempotencyKey: "refund-order-order-1",
      stripeRefundId: null,
      status: "IN_FLIGHT",
    };
    mocks.prisma.order.findUnique.mockImplementation(async () => ({ ...currentOrder }));
    mocks.prisma.order.updateMany.mockImplementation(async ({ where, data }: any) => {
      if (
        where.id !== currentOrder.id ||
        where.stripeRefundId !== currentOrder.stripeRefundId ||
        (where.paymentStatus && where.paymentStatus !== currentOrder.paymentStatus)
      ) return { count: 0 };
      currentOrder = { ...currentOrder, ...data };
      return { count: 1 };
    });
    mocks.prisma.refundOperation.findUnique.mockImplementation(async () => ({ ...currentOperation }));
    mocks.prisma.refundOperation.updateMany.mockImplementation(async ({ where, data }: any) => {
      if (
        where.id !== currentOperation.id ||
        where.stripeRefundId !== currentOperation.stripeRefundId ||
        (where.status && where.status !== currentOperation.status)
      ) return { count: 0 };
      currentOperation = { ...currentOperation, ...data };
      return { count: 1 };
    });
    mocks.stripe.refunds.retrieve.mockResolvedValue({
      ...regularRefund("succeeded"),
      metadata: {
        orderId: "order-1",
        refundOperationId: operation.id,
        purpose: "coupon_limit_failure",
      },
    });

    await completeStripeRefundService(regularRefund("pending"));

    expect(currentOrder.stripeRefundId).toBe("re_test_order");
    expect(currentOrder.paymentStatus).toBe("REFUNDED");
    expect(currentOperation.stripeRefundId).toBe("re_test_order");
    expect(currentOperation.status).toBe("SUCCEEDED");
  });

  it("repairs REFUND_FAILED to REFUNDED and updates the durable operation", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({ ...regularOrder, paymentStatus: "REFUND_FAILED" });
    mocks.prisma.refundOperation.findUnique.mockResolvedValue({
      ...operation,
      stripeRefundId: "re_test_order",
      status: "FAILED",
    });
    mocks.stripe.refunds.retrieve.mockResolvedValue({
      ...regularRefund("succeeded"),
      metadata: { orderId: "order-1", refundOperationId: operation.id, purpose: "late_payment_after_cancellation" },
    });

    await completeStripeRefundService(regularRefund("failed"));
    expect(mocks.prisma.refundOperation.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ status: "SUCCEEDED" }),
    }));
  });

  it("does not regress a successful refund after a stale failure event", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({ ...regularOrder, paymentStatus: "REFUNDED" });
    mocks.stripe.refunds.retrieve.mockResolvedValue(regularRefund("failed"));
    const result = await completeStripeRefundService(regularRefund("failed"));
    expect(result.reason).toBe("Successful refund cannot regress");
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();
  });

  it.each(["pending", "processing"])("leaves %s refunds pending", async (status) => {
    mocks.stripe.refunds.retrieve.mockResolvedValue(regularRefund(status));
    const result = await completeStripeRefundService(regularRefund("succeeded"));
    expect(result.processed).toBe(false);
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();
  });

  it("rejects mismatched PaymentIntent and does not write", async () => {
    mocks.stripe.refunds.retrieve.mockResolvedValue({
      ...regularRefund("succeeded"), payment_intent: "pi_other",
    });
    await expect(completeStripeRefundService(regularRefund("succeeded"))).rejects.toThrow(
      "Retrieved refund details do not match the order",
    );
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();
  });

  it("rejects amount and currency mismatches", async () => {
    mocks.stripe.refunds.retrieve.mockResolvedValue({ ...regularRefund("succeeded"), amount: 1, currency: "eur" });
    await expect(completeStripeRefundService(regularRefund("succeeded"))).rejects.toThrow(
      "Retrieved refund details do not match the order",
    );
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();
  });

  it("rejects mismatched order and operation metadata", async () => {
    mocks.prisma.order.findUnique.mockResolvedValueOnce(null);
    mocks.stripe.refunds.retrieve.mockResolvedValue({
      ...regularRefund("succeeded"), metadata: { orderId: "another-order" },
    });
    await expect(completeStripeRefundService(regularRefund("succeeded"))).rejects.toThrow(
      "Order not found for refund",
    );
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();

    mocks.stripe.refunds.retrieve.mockResolvedValue({
      ...regularRefund("succeeded"),
      metadata: { orderId: "order-1", refundOperationId: "another-operation" },
    });
    await expect(completeStripeRefundService(regularRefund("succeeded"))).rejects.toThrow(
      "Refund operation metadata does not match",
    );
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();
  });

  it("treats a duplicate event as idempotent after re-reading finalized state", async () => {
    mocks.stripe.refunds.retrieve.mockResolvedValue(regularRefund("succeeded"));
    mocks.prisma.order.findUnique
      .mockResolvedValueOnce(regularOrder)
      .mockResolvedValueOnce({ ...regularOrder, paymentStatus: "REFUNDED" })
      .mockResolvedValueOnce({ ...regularOrder, paymentStatus: "REFUNDED" });
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 0 });

    const result = await completeStripeRefundService(regularRefund("succeeded"));
    expect(result.reason).toBe("Refund already reconciled");
  });

  it("propagates Stripe retrieval errors without database writes", async () => {
    mocks.stripe.refunds.retrieve.mockRejectedValue(new Error("Stripe unavailable"));
    await expect(completeStripeRefundService(regularRefund("succeeded"))).rejects.toThrow("Stripe unavailable");
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();
  });

  it("rolls back on transaction failure and propagates the error", async () => {
    mocks.stripe.refunds.retrieve.mockResolvedValue(regularRefund("succeeded"));
    mocks.prisma.$transaction.mockRejectedValue(new Error("database unavailable"));
    await expect(completeStripeRefundService(regularRefund("succeeded"))).rejects.toThrow("database unavailable");
  });

  it("rejects a refund ID that is not associated with the retrieved order", async () => {
    mocks.stripe.refunds.retrieve.mockResolvedValue({
      ...regularRefund("succeeded"), id: "re_other",
    });
    await expect(completeStripeRefundService(regularRefund("succeeded"))).rejects.toThrow(
      "Refund does not match the order",
    );
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();
  });
});

describe("Stripe inventory and API recovery", () => {
  const paidSession = {
    ...session,
    url: "https://checkout.stripe.test/session",
    amount_total: 2599,
    currency: "usd",
  } as unknown as Stripe.Checkout.Session;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CLIENT_URL = "https://shop.test";
    mocks.prisma.$transaction.mockImplementation((callback: any) => callback(mocks.prisma));
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });
    mocks.prisma.order.findUnique.mockResolvedValue(couponOrder);
    mocks.prisma.refundOperation.updateMany.mockResolvedValue({ count: 1 });
    mocks.prisma.refundOperation.upsert.mockResolvedValue(couponOperation);
    mocks.prisma.refundOperation.findUnique.mockResolvedValue({
      ...couponOperation,
      stripeRefundId: couponRefund.id,
      status: "IN_FLIGHT",
    });
    mocks.prisma.product.update.mockResolvedValue({});
    mocks.prisma.coupon.findUnique.mockResolvedValue({ isActive: true, usageLimit: 1 });
    mocks.prisma.coupon.updateMany.mockResolvedValue({ count: 0 });
    mocks.stripe.checkout.sessions.retrieve.mockResolvedValue({
      ...paidSession,
      payment_intent: "pi_test_order",
    });
    mocks.stripe.paymentIntents.retrieve.mockResolvedValue({ status: "succeeded" });
    mocks.stripe.refunds.retrieve.mockResolvedValue(couponRefund);
  });

  it("restores reserved stock once when coupon capacity fails, including duplicate webhooks", async () => {
    const pendingOrder = {
      ...order,
      status: "PENDING",
      paymentMethod: "STRIPE",
      paymentStatus: "UNPAID",
      couponId: "coupon-1",
      stripeSessionId: "cs_test_order",
      items: [{ productId: "product-1", quantity: 2 }],
      refundOperation: null,
    };
    mocks.prisma.order.findUnique
      .mockResolvedValueOnce(pendingOrder)
      .mockResolvedValueOnce({
        ...pendingOrder,
        status: "CANCELLED",
        paymentStatus: "REFUND_PENDING",
      });

    const first = await completeCheckoutSessionService(paidSession);
    const duplicate = await completeCheckoutSessionService(paidSession);

    expect(first).toMatchObject({ refundRequired: true, orderId: "order-1" });
    expect(duplicate).toMatchObject({ refundRequired: true, orderId: "order-1" });
    expect(mocks.prisma.product.update).toHaveBeenCalledTimes(1);
    expect(mocks.prisma.product.update).toHaveBeenCalledWith({
      where: { id: "product-1" },
      data: { stock: { increment: 2 } },
    });
  });

  it("does not restore stock when an unpaid cancellation transition loses its conditional update", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({
      ...order,
      status: "PENDING",
      paymentMethod: "STRIPE",
      paymentStatus: "UNPAID",
      stripeSessionId: "cs_test_order",
      items: [{ productId: "product-1", quantity: 1 }],
    });
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 0 });

    const result = await cancelUnpaidStripeOrderService(paidSession, "EXPIRED");

    expect(result.processed).toBe(false);
    expect(mocks.prisma.product.update).not.toHaveBeenCalled();
  });

  it("restores stock once on normal Stripe cancellation and ignores duplicate cancellation", async () => {
    mocks.prisma.order.findUnique
      .mockResolvedValueOnce({
        ...order,
        status: "PENDING",
        paymentMethod: "STRIPE",
        paymentStatus: "UNPAID",
        stripeSessionId: "cs_test_order",
        items: [{ productId: "product-1", quantity: 3 }],
      })
      .mockResolvedValueOnce({
        ...order,
        status: "CANCELLED",
        paymentMethod: "STRIPE",
        paymentStatus: "UNPAID",
        stripeSessionId: "cs_test_order",
        items: [{ productId: "product-1", quantity: 3 }],
      });
    mocks.prisma.order.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });

    const first = await cancelUnpaidStripeOrderService(paidSession, "EXPIRED");
    const duplicate = await cancelUnpaidStripeOrderService(paidSession, "EXPIRED");

    expect(first.processed).toBe(true);
    expect(duplicate.processed).toBe(false);
    expect(mocks.prisma.product.update).toHaveBeenCalledTimes(1);
  });

  it("recovers an unsaved expired Session while cancelling and restoring stock atomically", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({
      ...order,
      status: "PENDING",
      paymentMethod: "STRIPE",
      paymentStatus: "UNPAID",
      stripeSessionId: null,
      items: [{ productId: "product-1", quantity: 2 }],
    });

    const result = await cancelUnpaidStripeOrderService(paidSession, "EXPIRED");

    expect(result.processed).toBe(true);
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ stripeSessionId: null }),
      data: expect.objectContaining({
        stripeSessionId: paidSession.id,
        status: "CANCELLED",
      }),
    }));
    expect(mocks.prisma.product.update).toHaveBeenCalledTimes(1);
  });

  const checkoutOrder = {
    ...order,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    total: { toString: () => "25.99" },
    status: "PENDING",
    paymentMethod: "STRIPE",
    paymentStatus: "UNPAID",
    stripeSessionId: null,
    user: { email: "buyer@example.test" },
  };
  const openCheckoutSession = {
    ...paidSession,
    status: "open",
    payment_status: "unpaid",
  } as unknown as Stripe.Checkout.Session;

  it("creates and saves a Checkout Session with stable idempotency", async () => {
    mocks.prisma.order.findFirst.mockResolvedValue(checkoutOrder);
    mocks.stripe.checkout.sessions.list.mockResolvedValue({ data: [], has_more: false });
    mocks.stripe.checkout.sessions.create.mockResolvedValue(openCheckoutSession);

    const result = await createCheckoutSessionService({ orderId: "order-1", userId: "user-1" });

    expect(result.sessionId).toBe(openCheckoutSession.id);
    expect(mocks.stripe.checkout.sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({ metadata: { orderId: "order-1" } }),
      { idempotencyKey: "checkout-order-1-initial" },
    );
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      data: { stripeSessionId: paidSession.id },
    }));
  });

  it("recovers a Stripe Session from metadata after the first database save fails", async () => {
    mocks.prisma.order.findFirst.mockResolvedValue(checkoutOrder);
    mocks.stripe.checkout.sessions.list
      .mockResolvedValueOnce({ data: [], has_more: false })
      .mockResolvedValueOnce({ data: [], has_more: false })
      .mockResolvedValueOnce({ data: [openCheckoutSession], has_more: false });
    mocks.stripe.checkout.sessions.create.mockResolvedValue(openCheckoutSession);
    mocks.prisma.order.updateMany
      .mockRejectedValueOnce(new Error("database unavailable"))
      .mockResolvedValueOnce({ count: 1 });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(createCheckoutSessionService({ orderId: "order-1", userId: "user-1" }))
      .rejects.toMatchObject({ statusCode: 503 });
    const result = await createCheckoutSessionService({ orderId: "order-1", userId: "user-1" });

    expect(result.sessionId).toBe(openCheckoutSession.id);
    expect(mocks.stripe.checkout.sessions.create).toHaveBeenCalledTimes(1);
    expect(consoleError).toHaveBeenCalledWith(
      "Stripe Checkout Session created but Order save failed",
      { orderId: "order-1", checkoutSessionId: openCheckoutSession.id },
    );
    consoleError.mockRestore();
  });

  it("uses Stripe idempotency and a guarded Order update for concurrent creation attempts", async () => {
    mocks.prisma.order.findFirst.mockResolvedValue(checkoutOrder);
    mocks.stripe.checkout.sessions.list.mockResolvedValue({ data: [], has_more: false });
    mocks.stripe.checkout.sessions.create.mockResolvedValue(openCheckoutSession);
    mocks.prisma.order.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });
    mocks.prisma.order.findUnique.mockResolvedValue({
      ...checkoutOrder,
      stripeSessionId: openCheckoutSession.id,
    });

    const results = await Promise.all([
      createCheckoutSessionService({ orderId: "order-1", userId: "user-1" }),
      createCheckoutSessionService({ orderId: "order-1", userId: "user-1" }),
    ]);

    expect(results.map((result) => result.sessionId)).toEqual([
      openCheckoutSession.id,
      openCheckoutSession.id,
    ]);
    expect(mocks.stripe.checkout.sessions.create).toHaveBeenCalledTimes(2);
    expect(mocks.stripe.checkout.sessions.create.mock.calls.map((call: any[]) => call[1]))
      .toEqual([
        { idempotencyKey: "checkout-order-1-initial" },
        { idempotencyKey: "checkout-order-1-initial" },
      ]);
  });

  it("associates a recovered completed Session and does not create another Session", async () => {
    const completedSession = {
      ...paidSession,
      status: "complete",
      payment_status: "paid",
    } as unknown as Stripe.Checkout.Session;
    mocks.prisma.order.findFirst.mockResolvedValue(checkoutOrder);
    mocks.stripe.checkout.sessions.list
      .mockResolvedValueOnce({ data: [], has_more: false })
      .mockResolvedValueOnce({ data: [completedSession], has_more: false });

    await expect(createCheckoutSessionService({ orderId: "order-1", userId: "user-1" }))
      .rejects.toMatchObject({ statusCode: 409 });

    expect(mocks.stripe.checkout.sessions.create).not.toHaveBeenCalled();
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      data: { stripeSessionId: completedSession.id },
    }));
  });

  it("recovers a completed Session association from its verified payment webhook", async () => {
    const unsavedOrder = {
      ...order,
      status: "PENDING",
      paymentMethod: "STRIPE",
      paymentStatus: "UNPAID",
      stripeSessionId: null,
      items: [],
      couponId: null,
      refundOperation: null,
    };
    mocks.prisma.order.findUnique.mockResolvedValue(unsavedOrder);
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });
    const result = await completeCheckoutSessionService(paidSession);
    expect(result.processed).toBe(true);
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      data: { stripeSessionId: paidSession.id },
    }));
  });

  const couponOrder = {
    ...order,
    id: "order-1",
    status: "CANCELLED",
    paymentMethod: "STRIPE",
    paymentStatus: "REFUND_PENDING",
    stripeSessionId: "cs_test_order",
    stripeRefundId: null,
    total: { mul: () => ({ toNumber: () => 2599 }) },
  };
  const couponOperation = {
    ...operation,
    idempotencyKey: "refund-order-order-1",
    stripeRefundId: null,
    status: "REQUESTED",
    attemptStartedAt: null,
  };
  const couponRefund = {
    id: "re_coupon_order",
    payment_intent: "pi_test_order",
    amount: 2599,
    currency: "usd",
    status: "pending",
    metadata: {
      orderId: "order-1",
      refundOperationId: "refund-op-1",
      purpose: "coupon_limit_failure",
    },
  } as unknown as Stripe.Refund;
  const associatedCouponOrder = {
    ...couponOrder,
    stripeRefundId: couponRefund.id,
  };

  it("creates a coupon-limit refund through the durable operation", async () => {
    mocks.prisma.order.findUnique
      .mockResolvedValueOnce(couponOrder)
      .mockResolvedValue(associatedCouponOrder);
    mocks.prisma.refundOperation.upsert.mockResolvedValue(couponOperation);
    mocks.stripe.refunds.list.mockResolvedValue({ data: [], has_more: false });
    mocks.stripe.refunds.create.mockResolvedValue(couponRefund);

    const result = await refundStripePaymentService(paidSession, "order-1");

    expect(result.id).toBe(couponRefund.id);
    expect(mocks.stripe.refunds.create).toHaveBeenCalledWith(
      expect.objectContaining({
        metadata: expect.objectContaining({
          orderId: "order-1",
          refundOperationId: couponOperation.id,
          purpose: "coupon_limit_failure",
        }),
      }),
      { idempotencyKey: couponOperation.idempotencyKey },
    );
    expect(mocks.prisma.$transaction).toHaveBeenCalled();
  });

  it("recovers a Stripe refund after its database transaction fails", async () => {
    mocks.prisma.order.findUnique
      .mockResolvedValueOnce(couponOrder)
      .mockResolvedValueOnce(couponOrder)
      .mockResolvedValue(associatedCouponOrder);
    mocks.prisma.refundOperation.upsert
      .mockResolvedValueOnce(couponOperation)
      .mockResolvedValueOnce({ ...couponOperation, attemptStartedAt: new Date() });
    mocks.stripe.refunds.list
      .mockResolvedValueOnce({ data: [], has_more: false })
      .mockResolvedValueOnce({ data: [couponRefund], has_more: false });
    mocks.stripe.refunds.create.mockResolvedValue(couponRefund);
    mocks.prisma.$transaction
      .mockRejectedValueOnce(new Error("database unavailable"))
      .mockImplementation((callback: any) => callback(mocks.prisma));

    await expect(refundStripePaymentService(paidSession, "order-1"))
      .rejects.toThrow("database unavailable");
    await refundStripePaymentService(paidSession, "order-1");

    expect(mocks.stripe.refunds.create).toHaveBeenCalledTimes(1);
    expect(mocks.stripe.refunds.list).toHaveBeenCalledTimes(2);
  });

  it("retries an unknown Stripe outcome only with the same idempotency key", async () => {
    mocks.prisma.order.findUnique
      .mockResolvedValueOnce(couponOrder)
      .mockResolvedValueOnce(couponOrder)
      .mockResolvedValue(associatedCouponOrder);
    mocks.prisma.refundOperation.upsert
      .mockResolvedValueOnce(couponOperation)
      .mockResolvedValueOnce({ ...couponOperation, status: "UNKNOWN", attemptStartedAt: new Date() });
    mocks.stripe.refunds.list.mockResolvedValue({ data: [], has_more: false });
    mocks.stripe.refunds.create
      .mockRejectedValueOnce(new Error("Stripe request timed out"))
      .mockResolvedValueOnce(couponRefund);

    await expect(refundStripePaymentService(paidSession, "order-1"))
      .rejects.toThrow("Stripe request timed out");
    await refundStripePaymentService(paidSession, "order-1");

    expect(mocks.stripe.refunds.create).toHaveBeenCalledTimes(2);
    expect(mocks.stripe.refunds.create.mock.calls[0]![1]).toEqual({
      idempotencyKey: couponOperation.idempotencyKey,
    });
    expect(mocks.stripe.refunds.create.mock.calls[1]![1]).toEqual({
      idempotencyKey: couponOperation.idempotencyKey,
    });
  });

  it("does not restore inventory when refund creation fails", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(couponOrder);
    mocks.prisma.refundOperation.upsert.mockResolvedValue(couponOperation);
    mocks.stripe.refunds.list.mockResolvedValue({ data: [], has_more: false });
    mocks.stripe.refunds.create.mockRejectedValue(new Error("Stripe unavailable"));

    await expect(refundStripePaymentService(paidSession, "order-1"))
      .rejects.toThrow("Stripe unavailable");

    expect(mocks.prisma.product.update).not.toHaveBeenCalled();
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();
  });
});
