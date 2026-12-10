import request from "supertest";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { createApp } from "../src/app";
import { prisma } from "../src/lib/prisma";
import {
  resetDb,
  makeUser,
  makeAdmin,
  makeEvent,
  futureDate,
  pastDate,
  eventInput,
} from "./helpers";

const app = createApp();

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /api/events", () => {
  it("creates an event as admin and returns 201", async () => {
    const admin = await makeAdmin();
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${admin.token}`)
      .send(eventInput);

    expect(res.status).toBe(201);
    expect(res.body.eventCode).toBe("CONCERT-001");
    expect(res.body.name).toBe("Indie Night");
    expect(res.body.seatsAvailable).toBe(120);
  });

  it("rejects a non-admin with 403", async () => {
    const user = await makeUser();
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${user.token}`)
      .send(eventInput);
    expect(res.status).toBe(403);
  });

  it("rejects an unauthenticated request with 401", async () => {
    const res = await request(app).post("/api/events").send(eventInput);
    expect(res.status).toBe(401);
  });

  it("rejects a duplicate event code with 409", async () => {
    const admin = await makeAdmin();
    await makeEvent({ eventCode: "CONCERT-001" });
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${admin.token}`)
      .send(eventInput);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/code/i);
  });

  it("rejects invalid input with 400", async () => {
    const admin = await makeAdmin();
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ ...eventInput, category: "opera", ticketPrice: -5 });
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });
});

describe("GET /api/events", () => {
  it("lists upcoming events only, dateTime ascending", async () => {
    const user = await makeUser();
    const later = await makeEvent({ dateTime: new Date(futureDate(14)) });
    const sooner = await makeEvent({ dateTime: new Date(futureDate(2)) });
    await makeEvent({ dateTime: new Date(pastDate()) });

    const res = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${user.token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].id).toBe(sooner.id);
    expect(res.body[1].id).toBe(later.id);
  });

  it("rejects an unauthenticated request with 401", async () => {
    const res = await request(app).get("/api/events");
    expect(res.status).toBe(401);
  });
});

describe("GET /api/events/search", () => {
  it("filters by name, venue, category, date range and price range, ANDed", async () => {
    const user = await makeUser();
    const match = await makeEvent({
      name: "Indie Night",
      venue: "Bandra Amphitheatre",
      category: "concert",
      dateTime: new Date(futureDate(5)),
      ticketPrice: 499,
    });
    await makeEvent({
      name: "Indie Night",
      venue: "Bandra Amphitheatre",
      category: "concert",
      dateTime: new Date(futureDate(5)),
      ticketPrice: 5000,
    });
    await makeEvent({
      name: "Rock the Bay",
      venue: "NSCI Dome",
      category: "concert",
      dateTime: new Date(futureDate(5)),
      ticketPrice: 499,
    });

    const res = await request(app)
      .get("/api/events/search")
      .query({
        name: "Indie",
        venue: "Bandra",
        category: "concert",
        dateFrom: futureDate(1).slice(0, 10),
        dateTo: futureDate(10).slice(0, 10),
        priceMin: 100,
        priceMax: 1000,
      })
      .set("Authorization", `Bearer ${user.token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].id).toBe(match.id);
  });

  it("returns all upcoming events with no filters and excludes past events", async () => {
    const user = await makeUser();
    await makeEvent();
    await makeEvent({ dateTime: new Date(pastDate()) });

    const res = await request(app)
      .get("/api/events/search")
      .set("Authorization", `Bearer ${user.token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  it("returns an empty list when nothing matches", async () => {
    const user = await makeUser();
    await makeEvent();
    const res = await request(app)
      .get("/api/events/search")
      .query({ category: "sports" })
      .set("Authorization", `Bearer ${user.token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });

  it("rejects an invalid category with 400", async () => {
    const user = await makeUser();
    const res = await request(app)
      .get("/api/events/search")
      .query({ category: "opera" })
      .set("Authorization", `Bearer ${user.token}`);
    expect(res.status).toBe(400);
  });
});

describe("PUT /api/events/:id", () => {
  it("updates an event as admin", async () => {
    const admin = await makeAdmin();
    const event = await makeEvent();
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ ...eventInput, eventCode: event.eventCode, name: "New Name" });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("New Name");
  });

  it("rejects a duplicate code on another event with 409", async () => {
    const admin = await makeAdmin();
    await makeEvent({ eventCode: "CONCERT-001" });
    const other = await makeEvent({ eventCode: "CONCERT-002" });
    const res = await request(app)
      .put(`/api/events/${other.id}`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ ...eventInput, eventCode: "CONCERT-001" });
    expect(res.status).toBe(409);
  });

  it("allows keeping the event's own code", async () => {
    const admin = await makeAdmin();
    const event = await makeEvent({ eventCode: "CONCERT-001" });
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ ...eventInput, eventCode: "CONCERT-001", name: "Renamed" });
    expect(res.status).toBe(200);
  });

  it("returns 404 for a missing event", async () => {
    const admin = await makeAdmin();
    const res = await request(app)
      .put("/api/events/no-such-id")
      .set("Authorization", `Bearer ${admin.token}`)
      .send(eventInput);
    expect(res.status).toBe(404);
  });

  it("rejects moving dateTime into the past with 409", async () => {
    const admin = await makeAdmin();
    const event = await makeEvent();
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ ...eventInput, eventCode: event.eventCode, dateTime: pastDate() });
    expect(res.status).toBe(409);
  });

  it("rejects lowering seatsAvailable below confirmed tickets sold with 409", async () => {
    const admin = await makeAdmin();
    const user = await makeUser();
    const event = await makeEvent({ seatsAvailable: 10 });
    // 4 tickets sold, 6 seats left (booking created directly: the book
    // endpoint does not exist yet at this point in the history).
    await prisma.booking.create({
      data: { userId: user.id, eventId: event.id, tickets: 4, totalPrice: 1996 },
    });
    await prisma.event.update({
      where: { id: event.id },
      data: { seatsAvailable: 6 },
    });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ ...eventInput, eventCode: event.eventCode, seatsAvailable: 3 });
    expect(res.status).toBe(409);
  });

  it("allows lowering seatsAvailable to exactly the confirmed tickets sold", async () => {
    const admin = await makeAdmin();
    const user = await makeUser();
    const event = await makeEvent({ seatsAvailable: 10 });
    await prisma.booking.create({
      data: { userId: user.id, eventId: event.id, tickets: 4, totalPrice: 1996 },
    });
    await prisma.event.update({
      where: { id: event.id },
      data: { seatsAvailable: 6 },
    });

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ ...eventInput, eventCode: event.eventCode, seatsAvailable: 4 });
    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(4);
  });

  it("rejects a non-admin with 403", async () => {
    const user = await makeUser();
    const event = await makeEvent();
    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${user.token}`)
      .send(eventInput);
    expect(res.status).toBe(403);
  });
});

describe("DELETE /api/events/:id", () => {
  it("deletes an event with no bookings as admin", async () => {
    const admin = await makeAdmin();
    const event = await makeEvent();
    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${admin.token}`);
    expect(res.status).toBe(204);
    expect(await prisma.event.findUnique({ where: { id: event.id } })).toBeNull();
  });

  it("deletes an event with only cancelled bookings", async () => {
    const admin = await makeAdmin();
    const user = await makeUser();
    const event = await makeEvent();
    await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: 998,
        status: "cancelled",
      },
    });

    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${admin.token}`);
    expect(res.status).toBe(204);
  });

  it("rejects deleting an event with confirmed bookings with 409", async () => {
    const admin = await makeAdmin();
    const user = await makeUser();
    const event = await makeEvent();
    await prisma.booking.create({
      data: { userId: user.id, eventId: event.id, tickets: 2, totalPrice: 998 },
    });

    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${admin.token}`);
    expect(res.status).toBe(409);
    expect(await prisma.event.findUnique({ where: { id: event.id } })).not.toBeNull();
  });

  it("returns 404 for a missing event", async () => {
    const admin = await makeAdmin();
    const res = await request(app)
      .delete("/api/events/no-such-id")
      .set("Authorization", `Bearer ${admin.token}`);
    expect(res.status).toBe(404);
  });

  it("rejects a non-admin with 403", async () => {
    const user = await makeUser();
    const event = await makeEvent();
    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${user.token}`);
    expect(res.status).toBe(403);
  });
});

describe("POST /api/events/:id/add-seats", () => {
  it("adds seats as admin and returns the updated event", async () => {
    const admin = await makeAdmin();
    const event = await makeEvent({ seatsAvailable: 10 });
    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ seats: 50 });
    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
  });

  it("rejects seats below 1 with 400", async () => {
    const admin = await makeAdmin();
    const event = await makeEvent();
    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ seats: 0 });
    expect(res.status).toBe(400);
  });

  it("returns 404 for a missing event", async () => {
    const admin = await makeAdmin();
    const res = await request(app)
      .post("/api/events/no-such-id/add-seats")
      .set("Authorization", `Bearer ${admin.token}`)
      .send({ seats: 5 });
    expect(res.status).toBe(404);
  });

  it("rejects a non-admin with 403", async () => {
    const user = await makeUser();
    const event = await makeEvent();
    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ seats: 5 });
    expect(res.status).toBe(403);
  });
});
