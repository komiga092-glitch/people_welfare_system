import { Router } from "express";

import {
  createUserController,
  getUsersController,
  getUserByIdController,
  updateUserController,
  updateUserStatusController,
} from "../controllers/user.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

/**
 * All User APIs require authentication.
 */
router.use(authenticate);

/**
 * Only ADMIN can access these endpoints.
 */
router.use(authorizeRoles("ADMIN"));

router.post(
  "/",
  createUserController,
);

router.get(
  "/",
  getUsersController,
);

router.get(
  "/:id",
  getUserByIdController,
);

router.patch(
  "/:id",
  updateUserController,
);

router.patch(
  "/:id/status",
  updateUserStatusController,
);

export default router;