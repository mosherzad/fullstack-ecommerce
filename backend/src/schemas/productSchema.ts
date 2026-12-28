import { z } from "zod";

const stockQuantity = z.number().int().min(0).max(2_147_483_647);

const variantFields = {
  sku: z.string().trim().min(1),
  stock: stockQuantity,
  isActive: z.boolean().optional(),
};

const variantOptions = {
  size: z.string().trim().min(1),
  color: z.string().trim().min(1),
};

const newClothingVariant = z.strictObject({ ...variantFields, ...variantOptions });

const productFields = {
  name: z.string().min(3, "The product name must be at least 3 characters"),
  description: z.string().optional(),
  price: z.number().positive(),
  categoryId: z.string().min(1, "Select category please"),
  image: z.string().optional(),
};

export const createProductSchema = z.discriminatedUnion("type", [
  z.strictObject({
    ...productFields,
    type: z.literal("SIMPLE"),
    variants: z.tuple([z.strictObject({
      ...variantFields,
      size: z.null().optional(),
      color: z.null().optional(),
    })]),
  }),
  z.strictObject({
    ...productFields,
    type: z.literal("CLOTHING"),
    variants: z.array(newClothingVariant).min(1),
  }),
]);

export const updateProductSchema = z.strictObject({
  ...z.object(productFields).partial().shape,
  isActive: z.boolean().optional(),
  variants: z.array(z.union([
    z.strictObject({
      id: z.string().min(1),
      sku: variantFields.sku.optional(),
      stock: variantFields.stock.optional(),
      expectedStock: stockQuantity.optional(),
      isActive: variantFields.isActive,
    }).refine(
      ({ stock, expectedStock }) => (stock === undefined) === (expectedStock === undefined),
      { message: "stock and expectedStock must be supplied together", path: ["expectedStock"] },
    ),
    newClothingVariant,
  ])).optional(),
});
