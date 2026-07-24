import type {
  NextFunction,
  Request,
  Response,
} from "express";

import { AppError } from "../utils/app-error.js";

export function authorizeRoles(...allowedRoles: string[]) {
  return (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): void => {
    if (!req.authUser) {
      next(
        new AppError(
          "Authentication required",
          401,
          "AUTHENTICATION_REQUIRED",
        ),
      );

      return;
    }

    const userRole = req.authUser.role;

    if (!allowedRoles.includes(userRole)) {
      next(
        new AppError(
          "You do not have permission to access this resource",
          403,
          "ACCESS_DENIED",
        ),
      );

      return;
    }

    next();
  };
}