import request from "supertest";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { createApp } from "../src/app";
import { prisma } from "../src/lib/prisma";
import {
  resetDb,
  makeUser,
  makeEvent,
  futureDate,
  pastDate,
} from "./helpers";

const app = createApp();

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await prisma.$disconnect();
});

async function book(
  token: string,
  eventId: string,
  tickets: unknown,
): Promise<request.Response> {
  return request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${token}`)
    .send({ tickets });
}

describe("POST /api/events/:id/book", () => {
  it("books tickets, freezes total price, and decrements seats", async () => {
    const user = await makeUser();
    const event = await makeEvent({ ticketPrice: 499, seatsAvailable: 10 });

    const res = await book(user.token, event.id, 2);

    expect(res.status).toBe(201);
    expect(res.body.tickets).toBe(2);
    expect(res.body.totalPrice).toBe(998);
    expect(res.body.status).toBe("confirmed");
    expect(res.body.userId).toBe(user.id);
    expect(res.body.eventId).toBe(event.id);

    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(8);
  });

  it("rejects 0, negative, and fractional ticket counts with 400 and leaves seats unchanged", async () => {
    const user = await makeUser();
    const event = await makeEvent({ seatsAvailable: 10 });

    for (const tickets of [0, -2, 1.5]) {
      const res = await book(user.token, event.id, tickets);
      expect(res.status).toBe(400);
      expect(res.body.errors?.tickets).toBeDefined();
    }

    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it("rejects more tickets than seats available with 409 and leaves seats unchanged", async () => {
    const user = await makeUser();
    const event = await makeEvent({ seatsAvailable: 3 });

    const res = await book(user.token, event.id, 4);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/only 3 seats left/i);
    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(3);
  });

  it("does not oversell: sequential bookings of the last seats, second gets 409", async () => {
    const first = await makeUser();
    const second = await makeUser();
    const event = await makeEvent({ seatsAvailable: 3 });

    const ok = await book(first.token, event.id, 3);
    expect(ok.status).toBe(201);

    const res = await book(second.token, event.id, 1);
    expect(res.status).toBe(409);
    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(0);
    expect(await prisma.booking.count()).toBe(1);
  });

  it("rejects booking a past event with 409", async () => {
    const user = await makeUser();
    const event = await makeEvent({ dateTime: new Date(pastDate()) });

    const res = await book(user.token, event.id, 1);

    expect(res.status).toBe(409);
    expect(await prisma.booking.count()).toBe(0);
  });

  it("returns 404 for a missing event", async () => {
    const user = await makeUser();
    const res = await book(user.token, "no-such-id", 1);
    expect(res.status).toBe(404);
  });

  it("rejects an unauthenticated request with 401", async () => {
    const event = await makeEvent();
    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 1 });
    expect(res.status).toBe(401);
  });
});

describe("GET /api/bookings/me", () => {
  it("returns only the user's own bookings, most recent first, with event details", async () => {
    const user = await makeUser();
    const other = await makeUser();
    const event = await makeEvent({ name: "Indie Night", venue: "Bandra Amphitheatre" });
    const otherEvent = await makeEvent({ name: "Rock the Bay" });

    await book(user.token, event.id, 1);
    await book(other.token, otherEvent.id, 2);
    const second = await book(user.token, otherEvent.id, 1);
    expect(second.status).toBe(201);

    const res = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${user.token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].eventId).toBe(otherEvent.id);
    expect(res.body[0].event.name).toBe("Rock the Bay");
    expect(res.body[0].event.venue).toBeDefined();
    expect(res.body[0].event.dateTime).toBeDefined();
    expect(res.body[1].eventId).toBe(event.id);
    expect(res.body[1].event.name).toBe("Indie Night");
  });

  it("returns an empty list when the user has no bookings", async () => {
    const user = await makeUser();
    const res = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${user.token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });

  it("rejects an unauthenticated request with 401", async () => {
    const res = await request(app).get("/api/bookings/me");
    expect(res.status).toBe(401);
  });
});

describe("POST /api/bookings/:id/cancel", () => {
  it("cancels a booking and returns its seats exactly once", async () => {
    const user = await makeUser();
    const event = await makeEvent({ seatsAvailable: 10 });
    const booking = await book(user.token, event.id, 3);
    expect(booking.status).toBe(201);

    const res = await request(app)
      .post(`/api/bookings/${booking.body.id}/cancel`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("cancelled");
    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(10);
  });

  it("rejects a second cancel with 409 and does not return seats again", async () => {
    const user = await makeUser();
    const event = await makeEvent({ seatsAvailable: 10 });
    const booking = await book(user.token, event.id, 3);
    await request(app)
      .post(`/api/bookings/${booking.body.id}/cancel`)
      .set("Authorization", `Bearer ${user.token}`);

    const res = await request(app)
      .post(`/api/bookings/${booking.body.id}/cancel`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(res.status).toBe(409);
    const updated = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updated?.seatsAvailable).toBe(10);
  });

  it("rejects cancelling another user's booking with 403", async () => {
    const user = await makeUser();
    const other = await makeUser();
    const event = await makeEvent();
    const booking = await book(user.token, event.id, 1);

    const res = await request(app)
      .post(`/api/bookings/${booking.body.id}/cancel`)
      .set("Authorization", `Bearer ${other.token}`);

    expect(res.status).toBe(403);
    const kept = await prisma.booking.findUnique({ where: { id: booking.body.id } });
    expect(kept?.status).toBe("confirmed");
  });

  it("rejects cancelling after the event has started with 409", async () => {
    const user = await makeUser();
    const event = await makeEvent({ dateTime: new Date(futureDate(1)) });
    const booking = await book(user.token, event.id, 1);
    await prisma.event.update({
      where: { id: event.id },
      data: { dateTime: new Date(pastDate()) },
    });

    const res = await request(app)
      .post(`/api/bookings/${booking.body.id}/cancel`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(res.status).toBe(409);
  });

  it("returns 404 for a missing booking", async () => {
    const user = await makeUser();
    const res = await request(app)
      .post("/api/bookings/no-such-id/cancel")
      .set("Authorization", `Bearer ${user.token}`);
    expect(res.status).toBe(404);
  });

  it("rejects an unauthenticated request with 401", async () => {
    const user = await makeUser();
    const event = await makeEvent();
    const booking = await book(user.token, event.id, 1);
    const res = await request(app).post(`/api/bookings/${booking.body.id}/cancel`);
    expect(res.status).toBe(401);
  });
});
