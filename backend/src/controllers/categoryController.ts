import prisma from "../lib/prisma.js";
import AppError from "../utils/appError.js";
import type { Request, Response, NextFunction } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import { getProductAvailability } from "../services/productServices.js";

const getAllCategories = catchAsync(async (_req: Request, res: Response) => {
  const categories = await prisma.category.findMany();

  res.status(200).json({ status: "success", data: { categories } });
});

const getCategoryById = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const category = await prisma.category.findUnique({
      where: { id: req.params.id as string },
      include: {
        products: {
          where: { isActive: true },
          select: {
            name: true,
            isActive: true,
            variants: { where: { isActive: true }, select: { stock: true, isActive: true } },
          },
        },
      },
    });

    if (!category) return next(new AppError("Record not found", 404));

    const products = category.products.map((product) => ({
      name: product.name,
      ...getProductAvailability(product),
    }));
    res.status(200).json({ status: "success", data: { category: { ...category, products } } });
  },
);

export { getAllCategories, getCategoryById };
