import { z } from "zod";

export const eventCategory = z.enum(["concert", "conference", "sports", "theatre"]);

export const eventSchema = z.object({
  eventCode: z.string().trim().min(1, "Event code is required"),
  name: z.string().trim().min(1, "Name is required"),
  venue: z.string().trim().min(1, "Venue is required"),
  category: eventCategory,
  dateTime: z.iso.datetime("Date and time must be a valid ISO 8601 date"),
  ticketPrice: z
    .number()
    .int("Ticket price must be a whole number")
    .min(0, "Ticket price must be at least 0"),
  seatsAvailable: z
    .number()
    .int("Seats available must be a whole number")
    .min(0, "Seats available must be at least 0"),
});

export type EventInput = z.infer<typeof eventSchema>;

export const searchSchema = z.object({
  name: z.string().trim().min(1).optional(),
  venue: z.string().trim().min(1).optional(),
  category: eventCategory.optional(),
  dateFrom: z
    .string()
    .refine((s) => !Number.isNaN(Date.parse(s)), "Must be a valid date")
    .optional(),
  dateTo: z
    .string()
    .refine((s) => !Number.isNaN(Date.parse(s)), "Must be a valid date")
    .optional(),
  priceMin: z.coerce.number().int().min(0).optional(),
  priceMax: z.coerce.number().int().min(0).optional(),
});

export type SearchInput = z.infer<typeof searchSchema>;

export const addSeatsSchema = z.object({
  seats: z
    .number()
    .int("Seats must be a whole number")
    .min(1, "Seats must be at least 1"),
});

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
