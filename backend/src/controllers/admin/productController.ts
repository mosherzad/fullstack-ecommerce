import prisma from "../../lib/prisma.js";
import {
  getAllProductsService,
  getProductAvailability,
} from "../../services/productServices.js";
import { catchAsync } from "../../utils/catchAsync.js";
import AppError from "../../utils/appError.js";
import type { Request, Response } from "express";
import type { z } from "zod";
import type {
  createProductSchema,
  updateProductSchema,
} from "../../schemas/productSchema.js";

export const getAllProducts = catchAsync(
  async (_req: Request, res: Response) => {
    const result = await getAllProductsService(
      res.locals.validatedQuery,
      "ADMIN",
    );

    res.status(200).json({
      status: "success",
      data: { result },
    });
  },
);

export const addProduct = catchAsync(async (req: Request, res: Response) => {
  const {
    variants,
    description,
    image,
    ...product
  }: z.infer<typeof createProductSchema> & { slug: string } = req.body;
  const newProduct = await prisma.$transaction((tx) =>
    tx.product.create({
      data: {
        ...product,
        description: description ?? null,
        image: image ?? null,
        variants: {
          create: variants.map(({ sku, stock, size, color, isActive }) => ({
            sku,
            stock,
            size: size ?? null,
            color: color ?? null,
            isActive: isActive ?? true,
          })),
        },
      },
      include: { variants: true },
    }),
  );
  res.status(201).json({
    status: "success",
    data: {
      newProduct: { ...newProduct, ...getProductAvailability(newProduct) },
    },
  });
});

export const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { variants = [], ...fields }: z.infer<typeof updateProductSchema> =
    req.body;

  const updatedProduct = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Product" WHERE id = ${id} FOR NO KEY UPDATE`;
    const product = await tx.product.findUnique({
      where: { id },
      include: { variants: true },
    });
    if (!product) throw new AppError("Product not found", 404);

    const ownedIds = new Set(product.variants.map((variant) => variant.id));
    const editedIds = new Set<string>();
    const existingVariants = variants.filter((variant) => "id" in variant);
    existingVariants.sort((a, b) => a.id.localeCompare(b.id));
    for (const variant of existingVariants) {
      if (!ownedIds.has(variant.id))
        throw new AppError("Variant does not belong to this product", 400);
      if (editedIds.has(variant.id))
        throw new AppError("Duplicate variant update", 400);
      editedIds.add(variant.id);
      const { id: variantId, sku, stock, expectedStock, isActive } = variant;
      if (sku === undefined && stock === undefined && isActive === undefined)
        continue;

      const updated = await tx.productVariant.updateMany({
        where: {
          id: variantId,
          productId: id,
          ...(expectedStock !== undefined && { stock: expectedStock }),
        },
        data: {
          ...(sku !== undefined && { sku }),
          ...(stock !== undefined && { stock }),
          ...(isActive !== undefined && { isActive }),
        },
      });
      if (updated.count !== 1) {
        throw new AppError(
          "Variant stock has changed. Reload the product and retry.",
          409,
        );
      }
    }
    for (const variant of variants) {
      if ("id" in variant) continue;
      if (product.type !== "CLOTHING")
        throw new AppError("Cannot add variants to a simple product", 400);
      await tx.productVariant.create({
        data: {
          ...variant,
          productId: id,
          isActive: variant.isActive ?? true,
        },
      });
    }

    const { name, description, price, categoryId, image, isActive } = fields;
    return tx.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price }),
        ...(categoryId !== undefined && { categoryId }),
        ...(image !== undefined && { image }),
        ...(isActive !== undefined && { isActive }),
      },
      include: { variants: true },
    });
  });

  res.status(200).json({
    status: "success",
    message: "Product updated successfully",
    data: {
      updatedProduct: {
        ...updatedProduct,
        ...getProductAvailability(updatedProduct),
      },
    },
  });
});

export const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  await prisma.product.update({
    where: { id: req.params.id as string },
    data: { isActive: false },
  });

  res.status(200).json({ status: "success" });
});
