import express from "express";
import {
  protect,
  getMe,
  signUp,
  login,
  logout,
} from "../controllers/authController.js";

import { validateData } from "../middleware/validationDataMiddleware.js";
import {
  changePasswordSchema,
  forgetPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signUpSchema,
} from "../schemas/userSchema.js";
import {
  authLimiter,
  emailLimiter,
} from "../middleware/rateLimiterMiddleware.js";
import {
  forgotPassword,
  resetPassword,
  updatePassword,
} from "../controllers/passwordController.js";
import {
  sendVerificationEmail,
  verifyEmail,
} from "../controllers/emailValidationController.js";
import { refreshAccessToken } from "../controllers/tokenController.js";
import { googleLogin } from "../controllers/googleController.js";

const router = express.Router();

router.route("/sign-up").post(authLimiter, validateData(signUpSchema), signUp);
router.route("/login").post(authLimiter, validateData(loginSchema), login);
router.post("/google", googleLogin);
router.route("/refresh").post(authLimiter, refreshAccessToken);
router.route("/me").get(protect, getMe);
router.route("/logout").post(logout);

router
  .route("/update-password")
  .patch(
    protect,
    authLimiter,
    validateData(changePasswordSchema),
    updatePassword,
  );

router
  .route("/forgot-password")
  .post(emailLimiter, validateData(forgetPasswordSchema), forgotPassword);
router
  .route("/reset-password/:resetToken")
  .patch(authLimiter, validateData(resetPasswordSchema), resetPassword);
router
  .route("/send-verification-email")
  .post(emailLimiter, sendVerificationEmail);
router.route("/verify-email/:verifyToken").post(verifyEmail);

export default router;
