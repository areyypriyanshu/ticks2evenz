import { ApiError } from "../lib/api";
import { formatDate, formatDateTime, formatPrice, hasStarted } from "../lib/format";
import type { Booking } from "../lib/types";
import { useCancelBooking } from "../hooks/useCancelBooking";

/**
 * One booking. The Cancel button is shown only when the booking is
 * confirmed and the event has not started yet.
 */
export function BookingCard({ booking }: { booking: Booking }) {
  const cancelBooking = useCancelBooking();
  const canCancel = booking.status === "confirmed" && !hasStarted(booking.event.dateTime);

  const handleCancel = () => {
    if (
      !window.confirm(`Cancel your booking for ${booking.event.name}? The seats will be released.`)
    )
      return;
    cancelBooking.mutate(booking.id);
  };

  return (
    <article className="rounded-lg border border-neutral/10 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-neutral">{booking.event.name}</h2>
          <p className="mt-1 text-sm text-neutral/70">
            {booking.event.venue} · {formatDateTime(booking.event.dateTime)}
          </p>
          <p className="mt-1 text-sm text-neutral/70">Booked on {formatDate(booking.createdAt)}</p>
        </div>
        <p
          className={
            booking.status === "cancelled"
              ? "rounded-full border border-danger/30 px-3 py-1 text-sm font-medium text-danger"
              : "rounded-full border border-accent/30 px-3 py-1 text-sm font-medium text-accent"
          }
        >
          {booking.status === "cancelled" ? "Cancelled" : "Confirmed"}
        </p>
      </div>

      <p className="mt-3 text-sm text-neutral">
        {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"} · Total{" "}
        {formatPrice(booking.totalPrice)}
      </p>

      {canCancel && (
        <button
          type="button"
          onClick={handleCancel}
          disabled={cancelBooking.isPending}
          className="mt-4 rounded-md border border-danger px-4 py-2 font-medium text-danger hover:bg-danger/5 focus:outline-2 focus:outline-danger disabled:cursor-not-allowed disabled:opacity-50"
        >
          {cancelBooking.isPending ? "Cancelling…" : "Cancel booking"}
        </button>
      )}

      {cancelBooking.isError && (
        <p className="mt-2 text-sm text-danger" role="alert">
          {cancelBooking.error instanceof ApiError
            ? cancelBooking.error.message
            : "Cancel failed. Please try again."}
        </p>
      )}
    </article>
  );
}
