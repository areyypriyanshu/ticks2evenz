import { clearToken, getToken } from "./auth";

const API_BASE = "/api";

/** Error thrown by apiFetch, carrying the backend's message and status. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type ApiOptions = Omit<RequestInit, "body"> & { body?: unknown };

/**
 * Fetch wrapper for the backend API. Adds the JWT as a Bearer header when
 * one is stored. On 401, clears the token and redirects to /login.
 * Throws ApiError with the backend's message on a non-2xx response.
 */
export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  if (response.status === 401) {
    clearToken();
    window.location.assign("/login");
    throw new ApiError(401, "Your session has expired. Please log in again.");
  }

  let data: unknown = null;
  const text = await response.text();
  if (text) {
    data = JSON.parse(text) as unknown;
  }

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "message" in data && typeof data.message === "string"
        ? data.message
        : "Something went wrong. Please try again.";
    throw new ApiError(response.status, message);
  }

  return data as T;
}
