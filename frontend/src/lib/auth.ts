import type { User } from "./types";

const TOKEN_KEY = "token";
const USER_KEY = "user";

/** Read the stored JWT, or null when logged out. */
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/** Persist the JWT returned by login / register. */
export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

/** Remove the stored JWT (log out). */
export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

/** The logged-in user from the login / register response, or null. */
export function getStoredUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

/** Persist the logged-in user. Used only to show or hide admin UI. */
export function setStoredUser(user: User): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** Remove the stored user. */
export function clearStoredUser(): void {
  localStorage.removeItem(USER_KEY);
}

/** Log out: clear the token and the stored user. */
export function logout(): void {
  clearToken();
  clearStoredUser();
}

/** True when a token is stored. The backend still enforces auth. */
export function isLoggedIn(): boolean {
  return getToken() !== null;
}

/** True when the stored user is an admin. UI hint only, never security. */
export function isAdmin(): boolean {
  return getStoredUser()?.role === "ADMIN";
}
