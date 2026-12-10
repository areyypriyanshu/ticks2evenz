import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../lib/api";
import type { Event, EventFilters } from "../lib/types";

export const eventsQueryKey = ["events"] as const;

function hasAnyFilter(filters: EventFilters): boolean {
  return Object.values(filters).some((value) => value !== "");
}

function buildSearchPath(filters: EventFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== "") params.set(key, value);
  }
  return `/events/search?${params.toString()}`;
}

/**
 * Upcoming events, ordered by date and time ascending. When any filter is
 * set, the search endpoint is used instead of the plain list.
 */
export function useEvents(filters: EventFilters) {
  return useQuery({
    queryKey: [...eventsQueryKey, filters],
    queryFn: () => apiFetch<Event[]>(hasAnyFilter(filters) ? buildSearchPath(filters) : "/events"),
  });
}
