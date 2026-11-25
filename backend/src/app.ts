import express from "express";
import helmet from "helmet";
import productsRouter from "./routes/productRoute.js";
import categoryRouter from "./routes/categoryRoute.js";
import userRouter from "./routes/userRoute.js";
import orderRouter from "./routes/orderRoute.js";
import reviewRouter from "./routes/reviewRoute.js";
import adminRouter from "./routes/adminRoute.js";
import wishlistRouter from "./routes/wishlistRoute.js";
import cartRouter from "./routes/cartRoute.js";
import authRouter from "./routes/authRoute.js";
import couponRoute from "./routes/couponRoute.js";
import cookieParser from "cookie-parser";
import docsRoute from "./routes/docsRoute.js";
import paymentRouter from "./routes/paymentRoute.js";
import globalErrorHandler from "./controllers/globalErrorHandler.js";
import { globalLimiter } from "./middleware/rateLimiterMiddleware.js";
import { stripeWebhookHandler } from "./controllers/paymentController.js";

const app = express();

app.use(helmet());

app.post(
  "/api/v1/payments/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhookHandler,
);

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.use(globalLimiter);

app.use("/api/v1/products", productsRouter);
app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/orders", orderRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1", reviewRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/wishlist", wishlistRouter);
app.use("/api/v1/cart", cartRouter);
app.use("/api/v1/coupons", couponRoute);
app.use("/api/v1/", paymentRouter);

app.use("/api-docs", docsRoute);

app.use(globalErrorHandler);

export default app;
