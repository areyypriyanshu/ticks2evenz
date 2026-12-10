import type { Booking, Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../lib/prisma";
import type { PrismaTx } from "../lib/prisma";

type Db = PrismaClient | PrismaTx;

export type BookingWithEvent = Prisma.BookingGetPayload<{
  include: { event: { select: { id: true; name: true; venue: true; dateTime: true } } };
}>;

export function createBooking(
  data: Prisma.BookingCreateInput,
  tx?: PrismaTx,
): Promise<Booking> {
  const db: Db = tx ?? prisma;
  return db.booking.create({ data });
}

export function findBookingById(
  id: string,
  tx?: PrismaTx,
): Promise<BookingWithEvent | null> {
  const db: Db = tx ?? prisma;
  return db.booking.findUnique({
    where: { id },
    include: { event: { select: { id: true, name: true, venue: true, dateTime: true } } },
  });
}

export function listBookingsByUser(userId: string): Promise<BookingWithEvent[]> {
  return prisma.booking.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { event: { select: { id: true, name: true, venue: true, dateTime: true } } },
  });
}

// Conditional cancel: only a confirmed booking flips to cancelled, so a
// second cancel updates 0 rows and never returns seats twice.
export function cancelBooking(
  tx: PrismaTx,
  bookingId: string,
): Promise<{ count: number }> {
  return tx.booking.updateMany({
    where: { id: bookingId, status: "confirmed" },
    data: { status: "cancelled" },
  });
}
