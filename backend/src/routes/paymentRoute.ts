import { Router } from "express";
import { createCheckoutSessionHandler } from "../controllers/paymentController.js";
import { protect } from "../controllers/authController.js";
const router = Router();

router.post(
  "/payments/checkout-session",
  protect,
  createCheckoutSessionHandler,
);

export default router;
