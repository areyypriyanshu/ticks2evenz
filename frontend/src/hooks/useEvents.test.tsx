import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useEvents } from "./useEvents";
import { emptyFilters } from "../lib/types";

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

function mockFetchOk(payload: unknown) {
  return vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    text: async () => JSON.stringify(payload),
  });
}

describe("useEvents", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("calls the plain list endpoint when no filter is set", async () => {
    const fetchMock = mockFetchOk([]);
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => useEvents(emptyFilters), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/events");
  });

  it("calls the search endpoint with the filter values when a filter is set", async () => {
    const fetchMock = mockFetchOk([]);
    vi.stubGlobal("fetch", fetchMock);
    const filters = { ...emptyFilters, name: "Indie", category: "concert", priceMax: "1000" };
    const { result } = renderHook(() => useEvents(filters), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url.startsWith("/api/events/search?")).toBe(true);
    expect(url).toContain("name=Indie");
    expect(url).toContain("category=concert");
    expect(url).toContain("priceMax=1000");
    expect(url).not.toContain("venue=");
  });
});
