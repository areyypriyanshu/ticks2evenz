import { Router } from "express";
import {
  cancelBookingHandler,
  listMyBookingsHandler,
} from "../controllers/booking.controller";
import { requireAuth } from "../middleware/auth";

export const bookingRouter = Router();

bookingRouter.get("/me", requireAuth, listMyBookingsHandler);
bookingRouter.post("/:id/cancel", requireAuth, cancelBookingHandler);
