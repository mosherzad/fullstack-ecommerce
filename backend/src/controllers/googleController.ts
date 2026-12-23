import type { Request, Response, NextFunction } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import { verifyGoogleToken } from "../utils/google.js";
import AppError from "../utils/appError.js";
import prisma from "../lib/prisma.js";
import {
  createAccessToken,
  CreateRefreshToken,
} from "../utils/generateTokens.js";
import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";

export const googleLogin = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { idToken } = req.body;

    if (!idToken || typeof idToken !== "string") {
      return next(new AppError("Google ID token is required", 400));
    }

    const googleUser = await verifyGoogleToken(idToken);

    let user = await prisma.user.findUnique({
      where: { googleId: googleUser.googleId },
    });

    if (user && !user.isActive) {
      return next(new AppError("Your accound is disabled ", 403));
    }

    if (!user) {
      user = await prisma.user.findUnique({
        where: { email: googleUser.email },
      });

      if (user) {
        throw next(
          new AppError(
            "An account with this email is already exists, Please login with your password first",
            409,
          ),
        );
      }

      user = await prisma.user.create({
        data: {
          name: googleUser.name || (googleUser.email.split("@")[0] as string),
          googleId: googleUser.googleId,
          email: googleUser.email,
          isEmailVerified: true,
        },
      });
    }

    const accessToken = createAccessToken(
      user.id,
      user.role,
      user.tokenVersion,
    );

    const jti = randomUUID();

    const refreshToken = CreateRefreshToken(user.id, jti, user.tokenVersion);

    const tokenHash = await bcrypt.hash(refreshToken, 12);

    await prisma.refreshTokens.create({
      data: {
        tokenHash,
        userId: user.id,
        jti,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    res
      .cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
      })
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .status(200)
      .json({
        status: "success",
        data: {
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
  },
);
