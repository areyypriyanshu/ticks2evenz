import express from "express";
import type { Express } from "express";
import { authRouter } from "./routes/auth.routes";
import { errorHandler } from "./middleware/errorHandler";

export function createApp(): Express {
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRouter);
  app.use(errorHandler);
  return app;
}
