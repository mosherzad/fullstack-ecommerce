import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const prisma: any = {
    $transaction: vi.fn(),
    order: { findUnique: vi.fn(), updateMany: vi.fn() },
    product: { update: vi.fn() },
  };
  const stripeServices = {
    expireCheckoutSessionService: vi.fn(),
    findCheckoutSessionForOrderService: vi.fn(),
    retrieveCheckoutSessionService: vi.fn(),
  };
  return { prisma, stripeServices };
});

vi.mock("../../lib/prisma.js", () => ({ default: mocks.prisma }));
vi.mock("../../services/validateCouponServices.js", () => ({ validateCouponService: vi.fn() }));
vi.mock("../../services/paymentServices.js", () => mocks.stripeServices);

import { updateOrderStatusService } from "../../services/orderServices.js";

const item = { productId: "product-1", quantity: 2 };
const order = {
  id: "order-1",
  userId: "user-1",
  status: "PENDING",
  paymentMethod: "STRIPE",
  paymentStatus: "UNPAID",
  stripeSessionId: null,
  total: { mul: () => ({ toNumber: () => 2599 }) },
  items: [item],
};

describe("Stripe Order cancellation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.prisma.$transaction.mockImplementation((callback: any) => callback(mocks.prisma));
    mocks.prisma.order.findUnique.mockResolvedValue(order);
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });
    mocks.prisma.product.update.mockResolvedValue({});
    mocks.stripeServices.findCheckoutSessionForOrderService.mockResolvedValue(null);
  });

  it("cancels an unpaid Stripe Order with no Session ID and restores stock transactionally", async () => {
    const result = await updateOrderStatusService("order-1", "CANCELLED", "user-1", false);

    expect(result).toBe(order);
    expect(mocks.stripeServices.findCheckoutSessionForOrderService).toHaveBeenCalledWith("order-1");
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ stripeSessionId: null, paymentStatus: "UNPAID" }),
      data: { status: "CANCELLED", stripeSessionId: null },
    }));
    expect(mocks.prisma.product.update).toHaveBeenCalledTimes(1);
    expect(mocks.prisma.product.update).toHaveBeenCalledWith({
      where: { id: "product-1" },
      data: { stock: { increment: 2 } },
    });
  });

  it("expires and records a discovered open Session before cancelling", async () => {
    const open = {
      id: "cs_test_order",
      metadata: { orderId: "order-1" },
      client_reference_id: "order-1",
      mode: "payment",
      amount_total: 2599,
      currency: "usd",
      status: "open",
      payment_status: "unpaid",
    };
    mocks.stripeServices.findCheckoutSessionForOrderService.mockResolvedValue(open);
    mocks.stripeServices.expireCheckoutSessionService.mockResolvedValue({
      ...open,
      status: "expired",
    });

    await updateOrderStatusService("order-1", "CANCELLED", "user-1", false);

    expect(mocks.stripeServices.expireCheckoutSessionService).toHaveBeenCalledWith(open.id);
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ stripeSessionId: null }),
      data: { status: "CANCELLED", stripeSessionId: open.id },
    }));
    expect(mocks.prisma.product.update).toHaveBeenCalledTimes(1);
  });

  it("does not cancel when Stripe reports a completed payment", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({ ...order, stripeSessionId: "cs_test_order" });
    mocks.stripeServices.retrieveCheckoutSessionService.mockResolvedValue({
      id: "cs_test_order",
      metadata: { orderId: "order-1" },
      client_reference_id: "order-1",
      mode: "payment",
      amount_total: 2599,
      currency: "usd",
      status: "complete",
      payment_status: "paid",
    });

    await expect(updateOrderStatusService(
      "order-1",
      "CANCELLED",
      "user-1",
      false,
    )).rejects.toThrow("This order has already been paid");
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
    expect(mocks.prisma.product.update).not.toHaveBeenCalled();
  });

  it("fails closed if Stripe cannot be checked while a Session exists", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({ ...order, stripeSessionId: "cs_test_order" });
    mocks.stripeServices.retrieveCheckoutSessionService.mockRejectedValue(
      new Error("Stripe unavailable"),
    );

    await expect(updateOrderStatusService(
      "order-1",
      "CANCELLED",
      "user-1",
      false,
    )).rejects.toThrow("Stripe unavailable");
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
    expect(mocks.prisma.product.update).not.toHaveBeenCalled();
  });

  it("fails closed if Stripe cannot list an Order with no local Session ID", async () => {
    mocks.stripeServices.findCheckoutSessionForOrderService.mockRejectedValue(
      new Error("Stripe unavailable"),
    );

    await expect(updateOrderStatusService(
      "order-1",
      "CANCELLED",
      "user-1",
      false,
    )).rejects.toThrow("Stripe unavailable");
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
    expect(mocks.prisma.product.update).not.toHaveBeenCalled();
  });

  it("preserves COD cancellation and stock restoration behavior", async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({
      ...order,
      paymentMethod: "COD",
      stripeSessionId: null,
    });

    await updateOrderStatusService("order-1", "CANCELLED", "user-1", false);

    expect(mocks.stripeServices.findCheckoutSessionForOrderService).not.toHaveBeenCalled();
    expect(mocks.stripeServices.retrieveCheckoutSessionService).not.toHaveBeenCalled();
    expect(mocks.prisma.product.update).toHaveBeenCalledTimes(1);
  });
});
