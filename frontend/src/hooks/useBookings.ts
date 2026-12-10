import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { Booking } from "../lib/types";

export const bookingsQueryKey = ["bookings"] as const;

/** The logged-in user's bookings, most recent first. */
export function useBookings() {
  return useQuery({
    queryKey: bookingsQueryKey,
    queryFn: () => apiFetch<Booking[]>("/bookings/me"),
  });
}
