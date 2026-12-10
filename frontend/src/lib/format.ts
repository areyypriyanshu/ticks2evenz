const dateTimeFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

/** "20 Dec 2026, 7:00 pm" for an ISO date-time string. */
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso));
}

/** "20 Dec 2026" for an ISO date-time string. */
export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}

/** "Rs 499" for a whole-rupee amount. */
export function formatPrice(rupees: number): string {
  return `Rs ${rupees}`;
}

/** True when the event has started (its date and time are in the past). */
export function hasStarted(dateTime: string): boolean {
  return new Date(dateTime).getTime() <= Date.now();
}

/**
 * Convert an ISO date-time to the local "YYYY-MM-DDTHH:mm" value a
 * datetime-local input needs.
 */
export function toLocalInputValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
