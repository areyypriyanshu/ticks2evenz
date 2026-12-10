import { ApiError } from "../lib/api";
import { useBookings } from "../hooks/useBookings";
import { BookingCard } from "../components/BookingCard";
import { LoadingSkeleton } from "../components/LoadingSkeleton";

/** My bookings: the logged-in user's bookings, most recent first. */
export function MyBookings() {
  const { data: bookings, isPending, isError, error, refetch } = useBookings();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-neutral">My bookings</h1>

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
        ) : bookings.length === 0 ? (
          <p className="rounded-lg border border-neutral/10 bg-white p-4 text-sm text-neutral/70">
            You have no bookings yet.
          </p>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
