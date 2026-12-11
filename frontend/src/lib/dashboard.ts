import "server-only";

import { apiFetch } from "@/lib/api";
import type { BookingStatus } from "@/lib/bookings";

export type { BookingStatus };

export type TenantInfo = {
  id: number | string;
  name: string;
  slug: string;
  locale: string;
};

export type DashboardBooking = {
  id: number;
  start_date: string;
  end_date: string;
  status: BookingStatus;
  total_price: string;
  resource: { id: number; name: string } | null;
  client: { id: number; name: string } | null;
};

export type DashboardStats = {
  total_bookings: number;
  upcoming_bookings: number;
  completed_bookings: number;
  total_clients: number;
  total_resources: number;
};

export type DashboardSummary = {
  tenant: TenantInfo | null;
  stats: DashboardStats;
  recent_bookings: DashboardBooking[];
  upcoming_bookings: DashboardBooking[];
};

export function getDashboardSummary(token: string): Promise<DashboardSummary> {
  return apiFetch<DashboardSummary>("/dashboard", { token });
}
