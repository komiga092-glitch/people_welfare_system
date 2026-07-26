import { Router } from "express";

import {
  createAidRequestController,
  getAllAidRequestsController,
  getAidRequestByIdController,
  updateAidRequestController,
  updateAidRequestStatusController,
} from "../controllers/aid-request.controller.js";

import {
  authenticate,
} from "../middleware/auth.middleware.js";

import {
  authorizeRoles,
} from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  authorizeRoles(
    "ADMIN",
    "SUPER_ADMIN",
    "STAFF",
  ),
  createAidRequestController,
);

router.get(
  "/",
  authorizeRoles(
    "ADMIN",
    "SUPER_ADMIN",
    "STAFF",
  ),
  getAllAidRequestsController,
);

router.get(
  "/:id",
  authorizeRoles(
    "ADMIN",
    "SUPER_ADMIN",
    "STAFF",
  ),
  getAidRequestByIdController,
);

router.patch(
  "/:id",
  authorizeRoles(
    "ADMIN",
    "SUPER_ADMIN",
    "STAFF",
  ),
  updateAidRequestController,
);

router.patch(
  "/:id/status",
  authorizeRoles(
    "ADMIN",
    "SUPER_ADMIN",
  ),
  updateAidRequestStatusController,
);

export default router;