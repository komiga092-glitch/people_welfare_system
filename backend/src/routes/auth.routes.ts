import { Router } from "express";

import {
  getMe,
  login,
} from "../controllers/auth.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

const authRouter = Router();

/*
 * Public route
 */
authRouter.post("/login", login);

/*
 * Protected route
 */
authRouter.get("/me", authenticate, getMe);

export default authRouter;