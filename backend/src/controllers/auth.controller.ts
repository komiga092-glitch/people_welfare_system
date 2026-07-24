import type {
  NextFunction,
  Request,
  Response,
} from "express";

import { z } from "zod";

import {
  getAuthenticatedUser,
  loginUser,
} from "../services/auth.service.js";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address"),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(100, "Password is too long"),
});

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const validatedData = loginSchema.parse(req.body);

    const result = await loginUser(validatedData);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.authUser) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const user = await getAuthenticatedUser(
      req.authUser.userId,
    );

    res.status(200).json({
      success: true,
      message: "Authenticated user retrieved",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
}