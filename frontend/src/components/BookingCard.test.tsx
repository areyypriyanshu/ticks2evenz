import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BookingCard } from "../components/BookingCard";
import type { Booking } from "../lib/types";

function futureBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "bk-1",
    userId: "user-1",
    eventId: "evt-1",
    tickets: 2,
    totalPrice: 998,
    status: "confirmed",
    createdAt: new Date().toISOString(),
    event: {
      id: "evt-1",
      name: "Indie Night",
      venue: "Bandra Amphitheatre",
      dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    ...overrides,
  };
}

function renderCard(booking: Booking) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <BookingCard booking={booking} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("BookingCard", () => {
  it("hides the Cancel button on a cancelled booking", () => {
    renderCard(futureBooking({ status: "cancelled" }));
    expect(screen.getByText("Cancelled")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /cancel booking/i })).toBeNull();
  });

  it("shows the Cancel button on a confirmed booking for a future event", () => {
    renderCard(futureBooking({ status: "confirmed" }));
    expect(screen.getByRole("button", { name: /cancel booking/i })).toBeTruthy();
  });

  it("hides the Cancel button when the event has already started", () => {
    const past = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    renderCard(
      futureBooking({
        event: { id: "evt-1", name: "Indie Night", venue: "Bandra", dateTime: past },
      }),
    );
    expect(screen.queryByRole("button", { name: /cancel booking/i })).toBeNull();
  });

  it("asks for confirmation before cancelling", () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    renderCard(futureBooking());
    screen.getByRole("button", { name: /cancel booking/i }).click();
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).not.toHaveBeenCalled();
    confirmSpy.mockRestore();
    vi.unstubAllGlobals();
  });
});
