import type { Event, Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { HttpError } from "../middleware/errorHandler";
import {
  countConfirmedBookings,
  createEvent as createEventRepo,
  deleteCancelledBookings,
  deleteEvent as deleteEventRepo,
  findEventByCode,
  findEventById,
  listUpcomingEvents,
  searchEvents as searchEventsRepo,
  sumConfirmedTickets,
  updateEvent as updateEventRepo,
} from "../repositories/event.repository";
import type { AddSeatsInput, EventInput, SearchInput } from "../schemas/event.schema";

// A bare YYYY-MM-DD dateTo means the whole day, not midnight at its start.
function endOfDay(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T23:59:59.999Z`);
  }
  return new Date(value);
}

export async function createEvent(input: EventInput): Promise<Event> {
  if (await findEventByCode(input.eventCode)) {
    throw new HttpError(409, "An event with this code already exists");
  }
  return createEventRepo({ ...input, dateTime: new Date(input.dateTime) });
}

export function listEvents(): Promise<Event[]> {
  return listUpcomingEvents(new Date());
}

export function searchEvents(input: SearchInput): Promise<Event[]> {
  const now = new Date();
  let gte = now;
  if (input.dateFrom) {
    const from = new Date(input.dateFrom);
    if (from > gte) gte = from;
  }
  const dateTime: Prisma.DateTimeFilter = { gte };
  if (input.dateTo) dateTime.lte = endOfDay(input.dateTo);

  const where: Prisma.EventWhereInput = { dateTime };
  if (input.name) where.name = { contains: input.name };
  if (input.venue) where.venue = { contains: input.venue };
  if (input.category) where.category = input.category;
  if (input.priceMin !== undefined || input.priceMax !== undefined) {
    where.ticketPrice = {
      ...(input.priceMin !== undefined ? { gte: input.priceMin } : {}),
      ...(input.priceMax !== undefined ? { lte: input.priceMax } : {}),
    };
  }
  return searchEventsRepo(where);
}

export async function updateEvent(id: string, input: EventInput): Promise<Event> {
  const event = await findEventById(id);
  if (!event) {
    throw new HttpError(404, "Event not found");
  }
  if (input.eventCode !== event.eventCode && (await findEventByCode(input.eventCode))) {
    throw new HttpError(409, "An event with this code already exists");
  }
  const dateTime = new Date(input.dateTime);
  if (dateTime <= new Date()) {
    throw new HttpError(409, "Event date and time cannot be in the past");
  }
  const sold = await sumConfirmedTickets(id);
  if (input.seatsAvailable < sold) {
    throw new HttpError(
      409,
      `Seats available cannot be below ${sold} tickets already sold`,
    );
  }
  return updateEventRepo(id, { ...input, dateTime });
}

export async function deleteEvent(id: string): Promise<void> {
  const event = await findEventById(id);
  if (!event) {
    throw new HttpError(404, "Event not found");
  }
  if ((await countConfirmedBookings(id)) > 0) {
    throw new HttpError(409, "Cannot delete an event with confirmed bookings");
  }
  await prisma.$transaction(async (tx) => {
    await deleteCancelledBookings(tx, id);
    await deleteEventRepo(id, tx);
  });
}

export async function addSeats(id: string, input: AddSeatsInput): Promise<Event> {
  const event = await findEventById(id);
  if (!event) {
    throw new HttpError(404, "Event not found");
  }
  return updateEventRepo(id, {
    seatsAvailable: { increment: input.seats },
  });
}
