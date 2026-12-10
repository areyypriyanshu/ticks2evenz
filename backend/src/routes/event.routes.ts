import { Router } from "express";
import {
  addSeatsHandler,
  bookEventHandler,
  createEventHandler,
  deleteEventHandler,
  listEventsHandler,
  searchEventsHandler,
  updateEventHandler,
} from "../controllers/event.controller";
import { requireAuth } from "../middleware/auth";
import { requireAdmin } from "../middleware/requireAdmin";
import { validate } from "../middleware/validate";
import {
  addSeatsSchema,
  eventSchema,
  searchSchema,
} from "../schemas/event.schema";
import { bookSchema } from "../schemas/booking.schema";

export const eventRouter = Router();

// Middleware order: JSON, requireAuth, requireAdmin, then Zod validation.
eventRouter.post(
  "/",
  requireAuth,
  requireAdmin,
  validate(eventSchema),
  createEventHandler,
);
eventRouter.get("/", requireAuth, listEventsHandler);
eventRouter.get("/search", requireAuth, validate(searchSchema, "query"), searchEventsHandler);
eventRouter.put(
  "/:id",
  requireAuth,
  requireAdmin,
  validate(eventSchema),
  updateEventHandler,
);
eventRouter.delete("/:id", requireAuth, requireAdmin, deleteEventHandler);
eventRouter.post(
  "/:id/book",
  requireAuth,
  validate(bookSchema),
  bookEventHandler,
);
eventRouter.post(
  "/:id/add-seats",
  requireAuth,
  requireAdmin,
  validate(addSeatsSchema),
  addSeatsHandler,
);
