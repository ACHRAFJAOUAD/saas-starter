import "server-only";

import { apiFetch } from "@/lib/api";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export type ResourceOption = {
  id: number;
  name: string;
  price_per_day: string;
  status: "available" | "maintenance";
};

export type ClientOption = {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
};

export type BookingRecord = {
  id: number;
  start_date: string;
  end_date: string;
  status: BookingStatus;
  total_price: string;
  notes: string | null;
  resource: { id: number; name: string } | null;
  client: { id: number; name: string } | null;
};

export type CreateBookingInput = {
  resource_id: number;
  client_id: number;
  start_date: string;
  end_date: string;
  notes: string | null;
};

export function getBookings(token: string): Promise<BookingRecord[]> {
  return apiFetch<BookingRecord[]>("/bookings", { token });
}

export function getResources(token: string): Promise<ResourceOption[]> {
  return apiFetch<ResourceOption[]>("/resources", { token });
}

export function getClients(token: string): Promise<ClientOption[]> {
  return apiFetch<ClientOption[]>("/clients", { token });
}

export function createBooking(
  token: string,
  input: CreateBookingInput,
): Promise<BookingRecord> {
  return apiFetch<BookingRecord>("/bookings", {
    token,
    method: "POST",
    body: input,
  });
}

export function updateBookingStatus(
  token: string,
  id: number,
  status: BookingStatus,
): Promise<BookingRecord> {
  return apiFetch<BookingRecord>(`/bookings/${id}/status`, {
    token,
    method: "PATCH",
    body: { status },
  });
}

export function deleteBooking(
  token: string,
  id: number,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/bookings/${id}`, {
    token,
    method: "DELETE",
  });
}
