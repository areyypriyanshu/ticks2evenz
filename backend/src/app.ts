import express from "express";
import type { Express } from "express";
import { authRouter } from "./routes/auth.routes";
import { eventRouter } from "./routes/event.routes";
import { bookingRouter } from "./routes/booking.routes";
import { errorHandler } from "./middleware/errorHandler";

export function createApp(): Express {
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRouter);
  app.use("/api/events", eventRouter);
  app.use("/api/bookings", bookingRouter);
  app.use(errorHandler);
  return app;
}
