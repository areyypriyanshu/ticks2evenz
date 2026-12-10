import type { NextFunction, Request, Response } from "express";
import { cancelBookingById, listMyBookings } from "../services/booking.service";

export async function listMyBookingsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // requireAuth guarantees req.user is set.
    res.status(200).json(await listMyBookings(req.user!.id));
  } catch (err) {
    next(err);
  }
}

export async function cancelBookingHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await cancelBookingById(req.user!.id, req.params.id as string);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
