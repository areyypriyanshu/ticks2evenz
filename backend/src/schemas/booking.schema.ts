import { z } from "zod";

export const bookSchema = z.object({
  tickets: z
    .number()
    .int("Tickets must be a whole number")
    .min(1, "Tickets must be at least 1"),
});

export type BookInput = z.infer<typeof bookSchema>;
