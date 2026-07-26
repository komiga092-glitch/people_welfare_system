import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRouter from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import personRoutes from "./routes/person.routes.js";
import aidRequestRoutes from "./routes/aid-request.routes.js";

import {
  errorHandler,
  notFoundHandler,
} from "./middleware/error.middleware.js";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(morgan("dev"));

app.use(
  express.json({
    limit: "1mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  }),
);

app.use("/api/users", userRoutes);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "People Welfare API is working",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRouter);
app.use("/api/users", userRoutes);
app.use("/api/persons", personRoutes);
app.use("/api/aid-requests", aidRequestRoutes);
/*
 * Routes அனைத்திற்கும் பிறகு மட்டும்
 * notFound மற்றும் error handlers வர வேண்டும்.
 */
app.use(notFoundHandler);
app.use(errorHandler);

export default app;