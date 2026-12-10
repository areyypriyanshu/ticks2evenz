import request from "supertest";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { createApp } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { resetDb } from "./helpers";

const app = createApp();

beforeEach(async () => {
  await resetDb();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("POST /api/auth/register", () => {
  it("registers a user and returns 201 with user and token", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Priyanshu Mandal",
      email: "ray@example.com",
      password: "password123",
    });

    expect(res.status).toBe(201);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe("ray@example.com");
    expect(res.body.user.name).toBe("Priyanshu Mandal");
    expect(res.body.user.role).toBe("USER");
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.token).toBeDefined();
    expect(typeof res.body.token).toBe("string");
  });

  it("rejects a duplicate email with 409", async () => {
    await request(app).post("/api/auth/register").send({
      name: "First",
      email: "dup@example.com",
      password: "password123",
    });

    const res = await request(app).post("/api/auth/register").send({
      name: "Second",
      email: "dup@example.com",
      password: "password123",
    });

    expect(res.status).toBe(409);
    expect(res.body.error).toBeDefined();
  });

  it("rejects invalid input with 400", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "",
      email: "not-an-email",
      password: "short",
    });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });
});

describe("POST /api/auth/login", () => {
  it("logs in with correct credentials and returns user and token", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Priyanshu Mandal",
      email: "ray@example.com",
      password: "password123",
    });

    const res = await request(app).post("/api/auth/login").send({
      email: "ray@example.com",
      password: "password123",
    });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe("ray@example.com");
    expect(res.body.user.role).toBe("USER");
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.token).toBeDefined();
    expect(typeof res.body.token).toBe("string");
  });

  it("rejects a wrong password with 401 and no hint", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Priyanshu Mandal",
      email: "ray@example.com",
      password: "password123",
    });

    const res = await request(app).post("/api/auth/login").send({
      email: "ray@example.com",
      password: "wrongpassword",
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Invalid email or password");
  });

  it("rejects an unknown email with the same 401 and no hint", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "nobody@example.com",
      password: "password123",
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Invalid email or password");
  });

  it("rejects invalid input with 400", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "not-an-email",
      password: "",
    });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });
});
