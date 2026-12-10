import { useState } from "react";
import { Link } from "react-router";
import { ApiError } from "../lib/api";
import { formatDateTime, formatPrice, hasStarted } from "../lib/format";
import type { Event } from "../lib/types";
import { useBookTicket } from "../hooks/useBookTicket";
import { FieldError } from "./FieldError";
import { isAdmin } from "../lib/auth";

/**
 * One upcoming event, with a ticket chooser and a Book button. The button
 * is disabled when the event is sold out or has already started.
 */
export function EventCard({ event }: { event: Event }) {
  const [tickets, setTickets] = useState(1);
  const [booked, setBooked] = useState<{ tickets: number; totalPrice: number } | null>(null);
  const bookTicket = useBookTicket();

  const soldOut = event.seatsAvailable === 0;
  const started = hasStarted(event.dateTime);
  const cannotBook = soldOut || started;
  const ticketCount =
    Number.isInteger(tickets) && tickets >= 1 ? Math.min(tickets, event.seatsAvailable) : 1;
  const total = ticketCount * event.ticketPrice;

  const handleBook = () => {
    setBooked(null);
    bookTicket.mutate(
      { eventId: event.id, tickets: ticketCount },
      {
        onSuccess: (booking) =>
          setBooked({ tickets: booking.tickets, totalPrice: booking.totalPrice }),
      },
    );
  };

  return (
    <article className="rounded-lg border border-neutral/10 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-neutral">{event.name}</h2>
          <p className="mt-1 text-sm text-neutral/70">
            {event.venue} · {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
          </p>
          <p className="mt-1 text-sm text-neutral/70">{formatDateTime(event.dateTime)}</p>
        </div>
        <p className="text-lg font-semibold text-neutral">{formatPrice(event.ticketPrice)}</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        {soldOut ? (
          <p className="font-medium text-danger">Sold out</p>
        ) : (
          <p className="text-neutral/70">
            {event.seatsAvailable} {event.seatsAvailable === 1 ? "seat" : "seats"} left
          </p>
        )}
        {started && <p className="font-medium text-danger">This event has already started</p>}
      </div>

      {booked ? (
        <div className="mt-4 rounded-md bg-neutral/5 p-3">
          <p className="text-sm font-medium text-neutral">
            Booked, {booked.tickets} {booked.tickets === 1 ? "ticket" : "tickets"}, total{" "}
            {formatPrice(booked.totalPrice)}
          </p>
          <Link
            to="/bookings"
            className="mt-1 inline-block text-sm font-medium text-accent underline"
          >
            View My Bookings
          </Link>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor={`tickets-${event.id}`}
              className="mb-1 block text-sm font-medium text-neutral"
            >
              Tickets
            </label>
            <input
              id={`tickets-${event.id}`}
              type="number"
              min={1}
              max={event.seatsAvailable}
              value={tickets}
              disabled={cannotBook}
              onChange={(e) => setTickets(Number(e.target.value))}
              className="w-20 rounded-md border border-neutral/30 bg-white px-3 py-2 text-neutral focus:border-accent focus:outline-2 focus:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          <button
            type="button"
            onClick={handleBook}
            disabled={cannotBook || bookTicket.isPending}
            className="rounded-md bg-accent px-4 py-2 font-medium text-white hover:bg-accent/90 focus:outline-2 focus:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            {bookTicket.isPending
              ? "Booking…"
              : `Book ${ticketCount} ${ticketCount === 1 ? "ticket" : "tickets"}, total ${formatPrice(total)}`}
          </button>
        </div>
      )}

      {bookTicket.isError && (
        <p className="mt-2 text-sm text-danger" role="alert">
          {bookTicket.error instanceof ApiError
            ? bookTicket.error.message
            : "Booking failed. Please try again."}
        </p>
      )}
      {tickets > event.seatsAvailable && !cannotBook && (
        <FieldError
          message={`Only ${event.seatsAvailable} ${event.seatsAvailable === 1 ? "seat" : "seats"} left`}
        />
      )}

      {isAdmin() && (
        <p className="mt-4 border-t border-neutral/10 pt-3 text-sm">
          <Link to={`/admin/events/${event.id}/edit`} className="font-medium text-accent underline">
            Edit event
          </Link>
        </p>
      )}
    </article>
  );
}
