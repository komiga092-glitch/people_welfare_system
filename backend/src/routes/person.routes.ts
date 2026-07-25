import { Router } from "express";

import {
  createPersonController,
  getPersonsController,
  getPersonByIdController,
  updatePersonController,
  updatePersonStatusController,
} from "../controllers/person.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

/**
 * Create Person
 */
router.post(
  "/",
  authenticate,
  authorizeRoles("ADMIN", "STAFF"),
  createPersonController,
);

/**
 * Get All Persons
 */
router.get(
  "/",
  authenticate,
  authorizeRoles("ADMIN", "SUPER_ADMIN", "STAFF"),
  getPersonsController,
);

/**
 * Get One Person
 */
router.get(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN", "SUPER_ADMIN", "STAFF"),
  getPersonByIdController,
);

/**
 * Update Person
 */
router.patch(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN", "STAFF"),
  updatePersonController,
);

/**
 * Update Person Status
 */
router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles("ADMIN", "SUPER_ADMIN"),
  updatePersonStatusController,
);

export default router;