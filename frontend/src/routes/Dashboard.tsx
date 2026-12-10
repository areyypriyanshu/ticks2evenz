import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { ApiError } from "../lib/api";
import { emptyFilters, type EventFilters } from "../lib/types";
import { isAdmin } from "../lib/auth";
import { useEvents } from "../hooks/useEvents";
import { EventCard } from "../components/EventCard";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { SearchFilters } from "../components/SearchFilters";

/** Dashboard: upcoming events, search and filter, book from the card. */
export function Dashboard() {
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  const [draftFilters, setDraftFilters] = useState<EventFilters>(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState<EventFilters>(emptyFilters);

  // Debounce the text inputs: one keystroke must not mean one request.
  useEffect(() => {
    const timer = window.setTimeout(() => setAppliedFilters(draftFilters), 300);
    return () => window.clearTimeout(timer);
  }, [draftFilters]);

  const { data: events, isPending, isError, error, refetch } = useEvents(appliedFilters);
  const filtering = Object.values(appliedFilters).some((value) => value !== "");

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-neutral">Upcoming events</h1>
        {isAdmin() && (
          <Link
            to="/admin/events/new"
            className="rounded-md bg-accent px-4 py-2 font-medium text-white hover:bg-accent/90 focus:outline-2 focus:outline-accent"
          >
            Create event
          </Link>
        )}
      </div>

      {notice && (
        <p
          className="mt-4 rounded-md border border-neutral/20 bg-neutral/5 px-3 py-2 text-sm text-neutral"
          role="status"
        >
          {notice}
        </p>
      )}

      <div className="mt-6">
        <SearchFilters filters={draftFilters} onChange={setDraftFilters} />
      </div>

      <div className="mt-6">
        {isPending ? (
          <LoadingSkeleton />
        ) : isError ? (
          <div className="rounded-lg border border-danger/30 bg-white p-4">
            <p className="text-sm text-danger" role="alert">
              {error instanceof ApiError ? error.message : "Could not reach the server, try again"}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 rounded-md border border-neutral/30 px-4 py-2 text-sm font-medium text-neutral hover:bg-neutral/5 focus:outline-2 focus:outline-accent"
            >
              Retry
            </button>
          </div>
        ) : events.length === 0 ? (
          <p className="rounded-lg border border-neutral/10 bg-white p-4 text-sm text-neutral/70">
            {filtering ? "No events match your search" : "No upcoming events yet."}
          </p>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
