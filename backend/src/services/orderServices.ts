import { Prisma, type PaymentMethod } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import AppError from "../utils/appError.js";
import { validateCouponService } from "./validateCouponServices.js";
import {
  expireCheckoutSessionService,
  findCheckoutSessionForOrderService,
  retrieveCheckoutSessionService,
} from "./paymentServices.js";
type CheckoutData = {
  shippingAddress: {
    fullName: string;
    phone: string;
    city: string;
    address: string;
  };
  paymentMethod: PaymentMethod;
  code?: string;
};

export const getAllOrdersService = async (
  status?: string,
  page: number = 1,
  limit: number = 10,
  sort: string = "createdAt_desc",
) => {
  const sortOptions: Record<string, Prisma.OrderOrderByWithRelationInput> = {
    createdAt_asc: { createdAt: "asc" },
    createdAt_desc: { createdAt: "desc" },
    total_asc: { total: "asc" },
    total_desc: { total: "desc" },
  };

  const orderBy = sortOptions[sort as string] || { createdAt: "desc" };
  const offset = (Number(page) - 1) * Number(limit);
  const where: Prisma.OrderWhereInput = {};

  if (status && typeof status === "string") {
    where.status = status as Prisma.EnumOrderStatusFilter<"Order">;
  }

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      orderBy,
      skip: offset,
      take: Number(limit),
    }),
    prisma.order.count({ where }),
  ]);

  const totalPages = Math.ceil(total / Number(limit));

  return {
    orders,
    total,
    limit: Number(limit),
    totalPages,
    page: Number(page),
  };
};

export const createOrderService = async (
  items: { variantId: string; quantity: number }[],
  userId: string,
  checkout: CheckoutData,
  tx: Prisma.TransactionClient,
) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError("Order must contain at least one item", 400);
  }
  if (items.some(({ quantity }) => !Number.isInteger(quantity) || quantity <= 0)) {
    throw new AppError("Order item quantities must be positive integers", 400);
  }

  const variantIds = items.map((item) => item.variantId);

  if (new Set(variantIds).size !== variantIds.length) {
    throw new AppError("Duplicate variants are not allowed", 400);
  }

  // Keep parent prices and activation stable until checkout commits.
  await tx.$queryRaw`
    SELECT p.id FROM "Product" p WHERE p.id IN (
      SELECT "productId" FROM "ProductVariant" WHERE id IN (${Prisma.join(variantIds)})
    ) ORDER BY p.id FOR SHARE
  `;
  const variants = await tx.productVariant.findMany({
    where: {
      id: { in: variantIds },
    },
    include: { product: true },
  });

  const variantsById = new Map(variants.map((variant) => [variant.id, variant]));
  let subtotal = new Prisma.Decimal(0);
  const orderItems: Prisma.OrderItemUncheckedCreateWithoutOrderInput[] = [];

  for (const item of [...items].sort((a, b) => a.variantId.localeCompare(b.variantId))) {
    const variant = variantsById.get(item.variantId);
    if (!variant?.isActive || !variant.product.isActive) {
      throw new AppError("One or more variants are unavailable", 400);
    }
    const product = variant.product;

    const updated = await tx.productVariant.updateMany({
      where: {
        id: variant.id,
        isActive: true,
        stock: { gte: item.quantity },
      },
      data: {
        stock: { decrement: item.quantity },
      },
    });

    if (updated.count === 0) {
      throw new AppError(`Not enough stock for ${product.name}`, 400);
    }

    subtotal = subtotal.plus(product.price.mul(item.quantity));

    orderItems.push({
      variantId: variant.id,
      productName: product.name,
      productImage: product.image,
      variantSku: variant.sku,
      size: variant.size,
      color: variant.color,
      quantity: item.quantity,
      price: product.price,
    });
  }

  let coupon;
  if (checkout.code) {
    const selectedCoupon = await tx.coupon.findUnique({
      where: { code: checkout.code },
    });

    if (!selectedCoupon) {
      throw new AppError("Coupon nou found", 404);
    }

    coupon = await validateCouponService(selectedCoupon.code, subtotal.toNumber(), tx);
  }

  const discountAmount = coupon?.discountAmount ?? 0;
  const finalTotal = subtotal.minus(discountAmount);

  return tx.order.create({
    data: {
      subtotal,
      discountAmount,
      total: finalTotal,
      couponId: coupon?.id ?? null,
      userId,
      shippingAddress: checkout.shippingAddress,
      paymentMethod: checkout.paymentMethod,
      items: {
        create: orderItems,
      },
    },
    select: {
      id: true,
      userId: true,
      subtotal: true,
      discountAmount: true,
      total: true,
      status: true,
      paymentMethod: true,
      items: true,
    },
  });
};

export const updateOrderStatusService = async (
  orderId: string,
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED",
  userId: string,
  isAdmin: boolean,
) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  if (!isAdmin) {
    if (order.userId !== userId) {
      throw new AppError("You can only cancel your own orders", 403);
    }

    if (status !== "CANCELLED") {
      throw new AppError("You can only cancel your orders", 400);
    }
  }

  if (order.status === "CANCELLED") {
    throw new AppError("Order is already cancelled", 400);
  }

  if (status === "CANCELLED") {
    if (order.status !== "PENDING") {
      throw new AppError("Only pending orders can be cancelled", 400);
    }
  }

  if (
    ["PROCESSING", "SHIPPED", "DELIVERED"].includes(status) &&
    order.paymentMethod === "STRIPE" &&
    order.paymentStatus !== "PAID"
  ) {
    throw new AppError("Cannot process an unpaid Stripe order", 400);
  }

  let stripeSessionId: string | null = null;

  if (status === "CANCELLED" && order.paymentMethod === "STRIPE") {
    if (order.paymentStatus !== "UNPAID") {
      throw new AppError("Only unpaid Stripe orders can be cancelled", 400);
    }

    let session = order.stripeSessionId
      ? await retrieveCheckoutSessionService(order.stripeSessionId)
      : await findCheckoutSessionForOrderService(order.id);

    if (session) {
      stripeSessionId = session.id;
      const expectedAmount = order.total.mul(100).toNumber();
      if (
        session.metadata?.orderId !== order.id ||
        session.client_reference_id !== order.id ||
        session.mode !== "payment" ||
        session.amount_total !== expectedAmount ||
        session.currency !== "usd"
      ) {
        throw new AppError("Stripe session does not match the order", 400);
      }

      if (session.payment_status === "paid") {
        throw new AppError("This order has already been paid", 400);
      }
      if (session.status === "complete") {
        throw new AppError(
          "Checkout is completed. Payment must be resolved first.",
          409,
        );
      }

      if (session.status === "open") {
        try {
          session = await expireCheckoutSessionService(session.id);
        } catch {
          // Re-read after an expire error: Stripe may have completed payment concurrently.
          session = await retrieveCheckoutSessionService(session.id);
        }
      }

      if (session.status !== "expired" || session.payment_status !== "unpaid") {
        throw new AppError("Checkout Session could not be safely expired", 409);
      }
    }
  }

  const updatedOrder = await prisma.$transaction(async (tx) => {
    const currentOrder = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!currentOrder) {
      throw new AppError("Order not found", 404);
    }

    if (currentOrder.status === "CANCELLED") {
      throw new AppError("Order is already cancelled", 409);
    }

    if (
      (currentOrder.status === "SHIPPED" || currentOrder.status === "DELIVERED") &&
      (status === "PENDING" || status === "PROCESSING")
    ) {
      throw new AppError("Fulfilled orders cannot return to pending or processing", 409);
    }

    if (status === "CANCELLED") {
      if (currentOrder.status !== "PENDING") {
        throw new AppError("Order has already been cancelled or changed", 409);
      }

      if (
        currentOrder.paymentMethod === "STRIPE" &&
        currentOrder.paymentStatus !== "UNPAID"
      ) {
        throw new AppError("Order payment state has changed", 409);
      }

      if (
        currentOrder.paymentMethod === "STRIPE" &&
        currentOrder.stripeSessionId !== order.stripeSessionId
      ) {
        throw new AppError("Stripe session has changed", 409);
      }
    }

    const updateWhere =
      status === "CANCELLED"
        ? {
            id: currentOrder.id,
            status: "PENDING" as const,
            paymentMethod: currentOrder.paymentMethod,
            ...(currentOrder.paymentMethod === "STRIPE"
              ? { stripeSessionId: order.stripeSessionId }
              : {}),
            ...(currentOrder.paymentMethod === "STRIPE"
              ? { paymentStatus: "UNPAID" as const }
              : {}),
          }
        : {
            id: currentOrder.id,
            status: currentOrder.status,
            ...(currentOrder.paymentMethod === "STRIPE" &&
            ["PROCESSING", "SHIPPED", "DELIVERED"].includes(status)
              ? { paymentStatus: "PAID" as const }
              : {}),
          };

    const updated = await tx.order.updateMany({
      where: updateWhere,
      data: {
        status,
        ...(status === "CANCELLED" && currentOrder.paymentMethod === "STRIPE"
          ? { stripeSessionId }
          : {}),
      },
    });

    if (updated.count === 0) {
      throw new AppError(
        "Order status or payment state has already changed",
        409,
      );
    }

    if (status === "CANCELLED") {
      for (const item of [...currentOrder.items].sort((a, b) => a.variantId.localeCompare(b.variantId))) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            stock: { increment: item.quantity },
          },
        });
      }
    }

    return tx.order.findUnique({
      where: { id: currentOrder.id },
      include: { items: true },
    });
  });

  return updatedOrder;
};
