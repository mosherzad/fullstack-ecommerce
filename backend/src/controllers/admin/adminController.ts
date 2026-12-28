import prisma from "../../lib/prisma.js";
import { inStockVariant } from "../../services/productServices.js";
import { catchAsync } from "../../utils/catchAsync.js";
import type { Request, Response } from "express";

export const getDashboardStats = catchAsync(
  async (_req: Request, res: Response) => {
    const [
      totalUsers,
      activeUsers,
      totalProducts,
      outOfStockProducts,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      revenue,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.product.count(),
      prisma.product.count({ where: { isActive: true, variants: { none: inStockVariant } } }),
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.count({ where: { status: "DELIVERED" } }),
      prisma.order.aggregate({
        where: { status: "DELIVERED" },
        _sum: { total: true },
      }),
    ]);

    res.status(200).json({
      status: "success",
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
        },
        products: {
          total: totalProducts,
          outOfStock: outOfStockProducts,
        },
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          delivered: deliveredOrders,
        },
        revenue: {
          total: revenue._sum.total ?? 0,
        },
      },
    });
  },
);
