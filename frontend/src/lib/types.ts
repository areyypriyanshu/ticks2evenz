export type Role = "USER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export type Category = "concert" | "conference" | "sports" | "theatre";

export interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface BookingEvent {
  id: string;
  name: string;
  venue: string;
  dateTime: string;
}

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  status: "confirmed" | "cancelled";
  createdAt: string;
  event: BookingEvent;
}

/** Search / filter values from the dashboard form. Empty string means unset. */
export interface EventFilters {
  name: string;
  venue: string;
  category: string;
  dateFrom: string;
  dateTo: string;
  priceMin: string;
  priceMax: string;
}

export const emptyFilters: EventFilters = {
  name: "",
  venue: "",
  category: "",
  dateFrom: "",
  dateTo: "",
  priceMin: "",
  priceMax: "",
};

export const categories: Category[] = ["concert", "conference", "sports", "theatre"];
