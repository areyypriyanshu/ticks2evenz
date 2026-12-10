import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error("SEED_ADMIN_PASSWORD is not set");
  }

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@example.com",
      password: await hashPassword(adminPassword),
      role: "ADMIN",
    },
  });

  const events = [
    {
      eventCode: "CONCERT-001",
      name: "Indie Night Live",
      venue: "Bandra Amphitheatre",
      category: "concert",
      dateTime: new Date("2027-01-15T19:00:00.000Z"),
      ticketPrice: 499,
      seatsAvailable: 120,
    },
    {
      eventCode: "CONCERT-002",
      name: "Rock the Bay",
      venue: "NSCI Dome, Worli",
      category: "concert",
      dateTime: new Date("2027-02-06T18:30:00.000Z"),
      ticketPrice: 999,
      seatsAvailable: 250,
    },
    {
      eventCode: "CONF-001",
      name: "Build With AI Summit",
      venue: "BKC Convention Centre",
      category: "conference",
      dateTime: new Date("2027-01-24T09:00:00.000Z"),
      ticketPrice: 1499,
      seatsAvailable: 300,
    },
    {
      eventCode: "SPORTS-001",
      name: "Mumbai Marathon Expo Match",
      venue: "Wankhede Stadium",
      category: "sports",
      dateTime: new Date("2027-03-07T15:00:00.000Z"),
      ticketPrice: 799,
      seatsAvailable: 500,
    },
    {
      eventCode: "THEATRE-001",
      name: "The Merchant of Venice",
      venue: "Prithvi Theatre, Juhu",
      category: "theatre",
      dateTime: new Date("2027-01-30T19:30:00.000Z"),
      ticketPrice: 650,
      seatsAvailable: 80,
    },
    {
      eventCode: "THEATRE-002",
      name: "Stand-Up Night: Laugh Riot",
      venue: "NCPA, Nariman Point",
      category: "theatre",
      dateTime: new Date("2027-02-20T20:00:00.000Z"),
      ticketPrice: 399,
      seatsAvailable: 150,
    },
  ];

  for (const event of events) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event,
    });
  }

  console.log("Seed complete: 1 admin user, 6 demo events.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
