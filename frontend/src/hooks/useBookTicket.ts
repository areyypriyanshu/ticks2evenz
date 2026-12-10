import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { Booking } from "../lib/types";
import { bookingsQueryKey } from "./useBookings";
import { eventsQueryKey } from "./useEvents";

/**
 * Book tickets for an event. On success the event list (seats available)
 * and the bookings list both refresh.
 */
export function useBookTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, tickets }: { eventId: string; tickets: number }) =>
      apiFetch<Booking>(`/events/${eventId}/book`, {
        method: "POST",
        body: { tickets },
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: eventsQueryKey });
      await queryClient.invalidateQueries({ queryKey: bookingsQueryKey });
    },
  });
}
