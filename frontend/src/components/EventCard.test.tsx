import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EventCard } from "../components/EventCard";
import type { Event } from "../lib/types";

function futureEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: "evt-1",
    eventCode: "CONCERT-001",
    name: "Indie Night",
    venue: "Bandra Amphitheatre",
    category: "concert",
    dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    ticketPrice: 499,
    seatsAvailable: 120,
    ...overrides,
  };
}

function renderCard(event: Event) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <EventCard event={event} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("EventCard", () => {
  it("disables the Book button when the event is sold out", () => {
    renderCard(futureEvent({ seatsAvailable: 0 }));
    expect(screen.getByText("Sold out")).toBeTruthy();
    const button = screen.getByRole("button", { name: /book/i });
    expect(button.hasAttribute("disabled")).toBe(true);
  });

  it("disables the Book button when the event has already started", () => {
    const past = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    renderCard(futureEvent({ dateTime: past }));
    expect(screen.getByText("This event has already started")).toBeTruthy();
    const button = screen.getByRole("button", { name: /book/i });
    expect(button.hasAttribute("disabled")).toBe(true);
  });

  it("enables the Book button with the total price when seats are available", () => {
    renderCard(futureEvent({ seatsAvailable: 5, ticketPrice: 499 }));
    const button = screen.getByRole("button", { name: /book 1 ticket, total rs 499/i });
    expect(button.hasAttribute("disabled")).toBe(false);
    expect(screen.getByText("5 seats left")).toBeTruthy();
  });

  it("shows the duplicate-code style error from a failed booking", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 409,
        text: async () => JSON.stringify({ error: "Only 3 seats left" }),
      }),
    );
    const { container } = renderCard(futureEvent({ seatsAvailable: 3 }));
    fireEvent.click(screen.getByRole("button", { name: /book/i }));
    await screen.findByText("Only 3 seats left");
    expect(container.textContent).toContain("Only 3 seats left");
    vi.unstubAllGlobals();
  });
});
