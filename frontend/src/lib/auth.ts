const TOKEN_KEY = "token";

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

/** True when a token is stored. The backend still enforces auth. */
export function isLoggedIn(): boolean {
  return getToken() !== null;
}
