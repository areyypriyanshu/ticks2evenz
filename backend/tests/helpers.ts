import { randomUUID } from "node:crypto";
import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/lib/password";
import { signToken } from "../src/lib/jwt";

export async function resetDb(): Promise<void> {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

export async function makeUser(
  overrides: { name?: string; email?: string; password?: string } = {},
): Promise<{ id: string; email: string; token: string }> {
  const email = overrides.email ?? `user-${randomUUID()}@example.com`;
  const user = await prisma.user.create({
    data: {
      name: overrides.name ?? "Test User",
      email,
      password: await hashPassword(overrides.password ?? "password123"),
      role: "USER",
    },
  });
  return { id: user.id, email, token: signToken(user.id, user.role) };
}

export async function makeAdmin(
  overrides: { name?: string; email?: string; password?: string } = {},
): Promise<{ id: string; email: string; token: string }> {
  const email = overrides.email ?? `admin-${randomUUID()}@example.com`;
  const user = await prisma.user.create({
    data: {
      name: overrides.name ?? "Test Admin",
      email,
      password: await hashPassword(overrides.password ?? "password123"),
      role: "ADMIN",
    },
  });
  return { id: user.id, email, token: signToken(user.id, user.role) };
}

export function futureDate(daysFromNow = 7): string {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

export function pastDate(daysAgo = 1): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

export async function makeEvent(
  overrides: Record<string, unknown> = {},
): Promise<{
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}> {
  return prisma.event.create({
    data: {
      eventCode: `EVT-${randomUUID().slice(0, 8).toUpperCase()}`,
      name: "Indie Night",
      venue: "Bandra Amphitheatre",
      category: "concert",
      dateTime: new Date(futureDate()),
      ticketPrice: 499,
      seatsAvailable: 10,
      ...overrides,
    },
  });
}

export const eventInput = {
  eventCode: "CONCERT-001",
  name: "Indie Night",
  venue: "Bandra Amphitheatre",
  category: "concert",
  dateTime: futureDate(),
  ticketPrice: 499,
  seatsAvailable: 120,
};
