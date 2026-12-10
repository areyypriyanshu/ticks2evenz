import type { Booking } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { HttpError } from "../middleware/errorHandler";
import { findEventById, decrementSeats, incrementSeats } from "../repositories/event.repository";
import {
  cancelBooking,
  createBooking,
  findBookingById,
  listBookingsByUser,
  type BookingWithEvent,
} from "../repositories/booking.repository";

export async function bookEvent(
  userId: string,
  eventId: string,
  tickets: number,
): Promise<Booking> {
  const event = await findEventById(eventId);
  if (!event) {
    throw new HttpError(404, "Event not found");
  }
  if (event.dateTime <= new Date()) {
    throw new HttpError(409, "This event has already started");
  }
  if (tickets > event.seatsAvailable) {
    throw new HttpError(409, `Only ${event.seatsAvailable} seats left`);
  }
  // Service owns the transaction and passes tx to the repositories.
  return prisma.$transaction(async (tx) => {
    const updated = await decrementSeats(tx, eventId, tickets);
    if (updated.count === 0) {
      throw new HttpError(409, "Sold out");
    }
    return createBooking(
      {
        user: { connect: { id: userId } },
        event: { connect: { id: eventId } },
        tickets,
        totalPrice: event.ticketPrice * tickets,
        status: "confirmed",
      },
      tx,
    );
  });
}

export function listMyBookings(userId: string): Promise<BookingWithEvent[]> {
  return listBookingsByUser(userId);
}

export async function cancelBookingById(
  userId: string,
  bookingId: string,
): Promise<BookingWithEvent> {
  const booking = await findBookingById(bookingId);
  if (!booking) {
    throw new HttpError(404, "Booking not found");
  }
  if (booking.userId !== userId) {
    throw new HttpError(403, "You can only cancel your own booking");
  }
  if (booking.event.dateTime <= new Date()) {
    throw new HttpError(409, "This event has already started");
  }
  return prisma.$transaction(async (tx) => {
    const updated = await cancelBooking(tx, bookingId);
    if (updated.count === 0) {
      throw new HttpError(409, "This booking has already been cancelled");
    }
    // Seats return only because the conditional update above succeeded.
    await incrementSeats(tx, booking.eventId, booking.tickets);
    const cancelled = await findBookingById(bookingId, tx);
    // The booking existed a moment ago inside this transaction.
    if (!cancelled) {
      throw new HttpError(404, "Booking not found");
    }
    return cancelled;
  });
}
