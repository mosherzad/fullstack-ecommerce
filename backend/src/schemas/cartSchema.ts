import z from "zod";

export const addToCartSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().positive().max(2_147_483_647),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().positive().max(2_147_483_647),
});
