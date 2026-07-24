import type {
  NextFunction,
  Request,
  Response,
} from "express";

import {
  changeUserStatus,
  createNewUser,
  getUserById,
  getUsers,
  updateExistingUser,
} from "../services/user.service.js";

import {
  validateCreateUserInput,
  validateUpdateUserInput,
  validateUpdateUserStatusInput,
} from "../validators/user.validator.js";

import { AppError } from "../utils/app-error.js";

/**
 * Converts a route parameter into a valid positive integer.
 */
function parseUserId(
  value: string | string[] | undefined,
): number {
  if (!value || Array.isArray(value)) {
    throw new AppError(
      "Invalid user ID.",
      400,
      "INVALID_USER_ID",
    );
  }

  const userId = Number.parseInt(value, 10);

  if (Number.isNaN(userId) || userId <= 0) {
    throw new AppError(
      "Invalid user ID.",
      400,
      "INVALID_USER_ID",
    );
  }

  return userId;
}

/**
 * Creates a new Staff or Super Admin account.
 */
export async function createUserController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.authUser) {
      throw new AppError(
        "Authentication is required.",
        401,
        "AUTHENTICATION_REQUIRED",
      );
    }

    const input = validateCreateUserInput(req.body);

    const user = await createNewUser(
      input,
      req.authUser.userId,
    );

    res.status(201).json({
      success: true,
      message: "User account created successfully.",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Returns all users.
 */
export async function getUsersController(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const users = await getUsers();

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully.",
      data: {
        users,
        total: users.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Returns one user by ID.
 */
export async function getUserByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = parseUserId(req.params.id);

    const user = await getUserById(userId);

    res.status(200).json({
      success: true,
      message: "User retrieved successfully.",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Updates the basic details of an existing user.
 */
export async function updateUserController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = parseUserId(req.params.id);

    const input = validateUpdateUserInput(req.body);

    const user = await updateExistingUser(
      userId,
      input,
    );

    res.status(200).json({
      success: true,
      message: "User updated successfully.",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Activates or disables a user account.
 */
export async function updateUserStatusController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.authUser) {
      throw new AppError(
        "Authentication is required.",
        401,
        "AUTHENTICATION_REQUIRED",
      );
    }

    const userId = parseUserId(req.params.id);

    const input =
      validateUpdateUserStatusInput(req.body);

    const user = await changeUserStatus(
      userId,
      input,
      req.authUser.userId,
    );

    const message =
      input.status === "ACTIVE"
        ? "User account activated successfully."
        : "User account disabled successfully.";

    res.status(200).json({
      success: true,
      message,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
}