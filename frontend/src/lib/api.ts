import { clearToken, getToken } from "./auth";

const API_BASE = "/api";

/** Error thrown by apiFetch, carrying the backend's message and status. */
export class ApiError extends Error {
  status: number;
  /** Field-level validation errors from a 400 response, if any. */
  fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

type ApiOptions = Omit<RequestInit, "body"> & { body?: unknown };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readFieldErrors(data: unknown): Record<string, string> | undefined {
  if (!isRecord(data) || !isRecord(data.errors)) return undefined;
  const errors: Record<string, string> = {};
  for (const [key, value] of Object.entries(data.errors)) {
    if (typeof value === "string") errors[key] = value;
  }
  return Object.keys(errors).length > 0 ? errors : undefined;
}

function readMessage(data: unknown): string {
  if (isRecord(data) && typeof data.error === "string") return data.error;
  if (isRecord(data) && typeof data.message === "string") return data.message;
  return "Something went wrong. Please try again.";
}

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
    throw new ApiError(response.status, readMessage(data), readFieldErrors(data));
  }

  return data as T;
}
