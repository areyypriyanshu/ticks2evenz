import type { NextFunction, Request, Response } from "express";
import {
  addSeats,
  createEvent,
  deleteEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from "../services/event.service";
import { bookEvent } from "../services/booking.service";
import type { AddSeatsInput, EventInput, SearchInput } from "../schemas/event.schema";
import type { BookInput } from "../schemas/booking.schema";

export async function createEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await createEvent(req.body as EventInput);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function listEventsHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.status(200).json(await listEvents());
  } catch (err) {
    next(err);
  }
}

export async function searchEventsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await searchEvents(req.validatedQuery as SearchInput);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await updateEvent(req.params.id as string, req.body as EventInput);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function deleteEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await deleteEvent(req.params.id as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function addSeatsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await addSeats(req.params.id as string, req.body as AddSeatsInput);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function bookEventHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // requireAuth guarantees req.user is set.
    const result = await bookEvent(
      req.user!.id,
      req.params.id as string,
      (req.body as BookInput).tickets,
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}
