import type { Event, Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../lib/prisma";
import type { PrismaTx } from "../lib/prisma";

type Db = PrismaClient | PrismaTx;

export function findEventById(id: string, tx?: PrismaTx): Promise<Event | null> {
  const db: Db = tx ?? prisma;
  return db.event.findUnique({ where: { id } });
}

export function findEventByCode(
  eventCode: string,
  tx?: PrismaTx,
): Promise<Event | null> {
  const db: Db = tx ?? prisma;
  return db.event.findUnique({ where: { eventCode } });
}

export function listUpcomingEvents(now: Date): Promise<Event[]> {
  return prisma.event.findMany({
    where: { dateTime: { gte: now } },
    orderBy: { dateTime: "asc" },
  });
}

export function searchEvents(where: Prisma.EventWhereInput): Promise<Event[]> {
  return prisma.event.findMany({ where, orderBy: { dateTime: "asc" } });
}

export function createEvent(
  data: Prisma.EventCreateInput,
  tx?: PrismaTx,
): Promise<Event> {
  const db: Db = tx ?? prisma;
  return db.event.create({ data });
}

export function updateEvent(
  id: string,
  data: Prisma.EventUpdateInput,
  tx?: PrismaTx,
): Promise<Event> {
  const db: Db = tx ?? prisma;
  return db.event.update({ where: { id }, data });
}

export function deleteEvent(id: string, tx?: PrismaTx): Promise<Event> {
  const db: Db = tx ?? prisma;
  return db.event.delete({ where: { id } });
}

// Cancelled bookings are terminal: removing them is what lets an event
// with only cancelled bookings be deleted under onDelete: Restrict.
// Confirmed bookings are never removed here; the service rejects first.
export function deleteCancelledBookings(
  tx: PrismaTx,
  eventId: string,
): Promise<{ count: number }> {
  return tx.booking.deleteMany({
    where: { eventId, status: "cancelled" },
  });
}

// Conditional seat decrement: only succeeds while enough seats remain,
// so two simultaneous bookings cannot oversell. Returns rows updated.
export function decrementSeats(
  tx: PrismaTx,
  eventId: string,
  tickets: number,
): Promise<{ count: number }> {
  return tx.event.updateMany({
    where: { id: eventId, seatsAvailable: { gte: tickets } },
    data: { seatsAvailable: { decrement: tickets } },
  });
}

export function incrementSeats(
  tx: PrismaTx,
  eventId: string,
  tickets: number,
): Promise<{ count: number }> {
  return tx.event.updateMany({
    where: { id: eventId },
    data: { seatsAvailable: { increment: tickets } },
  });
}

export function countConfirmedBookings(
  eventId: string,
  tx?: PrismaTx,
): Promise<number> {
  const db: Db = tx ?? prisma;
  return db.booking.count({
    where: { eventId, status: "confirmed" },
  });
}

export async function sumConfirmedTickets(
  eventId: string,
  tx?: PrismaTx,
): Promise<number> {
  const db: Db = tx ?? prisma;
  const result = await db.booking.aggregate({
    where: { eventId, status: "confirmed" },
    _sum: { tickets: true },
  });
  return result._sum.tickets ?? 0;
}
