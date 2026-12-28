import type { Prisma } from "../generated/prisma/client.js";
import prisma from "../lib/prisma.js";
import AppError from "../utils/appError.js";

// Lock the owner even before a cart exists. Checkout takes the same lock.
export const lockCartOwner = async (tx: Prisma.TransactionClient, userId: string) => {
  await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR NO KEY UPDATE`;
};

const getExistingCart = async (tx: Prisma.TransactionClient, userId: string) => {
  const cart = await tx.cart.findUnique({ where: { userId } });
  if (!cart) throw new AppError("Cart not found", 404);
  return cart;
};

const checkVariantStock = async (
  tx: Prisma.TransactionClient,
  variantId: string,
  quantity: number,
) => {
  const variant = await tx.productVariant.findUnique({
    where: { id: variantId },
    include: { product: { select: { isActive: true } } },
  });

  if (!variant) throw new AppError("Variant not found", 404);
  if (!variant.isActive || !variant.product.isActive) {
    throw new AppError("Variant is unavailable", 400);
  }
  if (quantity > variant.stock) {
    throw new AppError("Quantity exceeds available stock", 400);
  }
};

export const getCartServices = async (userId: string) => {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                select: { id: true, name: true, image: true, price: true, slug: true, isActive: true },
              },
            },
          },
        },
      },
    },
  });

  if (!cart) throw new AppError("Cart not found", 404);
  return cart;
};

export const addToCartServices = async (userId: string, variantId: string, quantity: number) =>
  prisma.$transaction(async (tx) => {
    await lockCartOwner(tx, userId);
    const cart = await tx.cart.upsert({ where: { userId }, update: {}, create: { userId } });
    const where = { cartId_variantId: { cartId: cart.id, variantId } };
    const existingItem = await tx.cartItem.findUnique({ where });
    await checkVariantStock(tx, variantId, (existingItem?.quantity ?? 0) + quantity);

    return tx.cartItem.upsert({
      where,
      update: { quantity: { increment: quantity } },
      create: { cartId: cart.id, variantId, quantity },
    });
  });

export const updateCartItemServices = async (userId: string, variantId: string, quantity: number) =>
  prisma.$transaction(async (tx) => {
    await lockCartOwner(tx, userId);
    const cart = await getExistingCart(tx, userId);
    const where = { cartId_variantId: { cartId: cart.id, variantId } };
    const item = await tx.cartItem.findUnique({ where });
    if (!item) throw new AppError("Cart item not found", 404);

    if (quantity > item.quantity) await checkVariantStock(tx, variantId, quantity);
    return tx.cartItem.update({ where, data: { quantity } });
  });

export const removeFromCartServices = async (userId: string, variantId: string) => {
  await prisma.$transaction(async (tx) => {
    await lockCartOwner(tx, userId);
    const cart = await getExistingCart(tx, userId);
    await tx.cartItem.delete({ where: { cartId_variantId: { cartId: cart.id, variantId } } });
  });
};

export const clearCartServices = async (userId: string) => {
  await prisma.$transaction(async (tx) => {
    await lockCartOwner(tx, userId);
    const cart = await getExistingCart(tx, userId);
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
  });
};
