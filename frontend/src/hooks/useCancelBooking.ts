import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { Booking } from "../lib/types";
import { bookingsQueryKey } from "./useBookings";
import { eventsQueryKey } from "./useEvents";

/**
 * Cancel a booking. On success the bookings list and the event list
 * (seats returned) both refresh.
 */
export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) =>
      apiFetch<Booking>(`/bookings/${bookingId}/cancel`, { method: "POST" }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: bookingsQueryKey });
      await queryClient.invalidateQueries({ queryKey: eventsQueryKey });
    },
  });
}
