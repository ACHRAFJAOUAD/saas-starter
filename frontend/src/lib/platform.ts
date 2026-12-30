import "server-only";

import { apiFetch } from "@/lib/api";
import type { PlatformRole } from "@/lib/permissions";

export type TenantStatus = "active" | "suspended";
export type PlatformLocale = "en" | "fr" | "ar";

export type PlatformOverview = {
  tenants: number;
  active_tenants: number;
  suspended_tenants: number;
  users: number;
  clients: number;
  resources: number;
  bookings: number;
};

export type PlatformTenant = {
  id: number;
  name: string;
  slug: string;
  locale: PlatformLocale;
  status: TenantStatus;
  users_count: number;
  clients_count: number;
  resources_count: number;
  bookings_count: number;
  has_admin: boolean;
  created_at: string | null;
};

export type TenantInput = {
  name: string;
  slug: string;
  locale: PlatformLocale;
  admin_name?: string;
  admin_email?: string;
  admin_password?: string;
};

export type PlatformMember = {
  id: number;
  name: string;
  email: string;
  platform_role: PlatformRole;
  permissions: string[];
  created_at: string | null;
};

export type PlatformMemberInput = {
  name: string;
  email: string;
  password?: string;
  platform_role: PlatformRole;
};

export type TenantMember = {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string | null;
};

export type TenantAdminInput = {
  name?: string;
  email: string;
  password?: string;
};

export type TenantClient = {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  created_at: string | null;
};

export type TenantBooking = {
  id: number;
  status: string;
  start_date: string;
  end_date: string;
  total_price: string | number;
  resource: { id: number; name: string } | null;
  client: { id: number; name: string } | null;
  created_at: string | null;
};

export type TenantDetail = {
  tenant: PlatformTenant;
  members: TenantMember[];
  clients: TenantClient[];
  bookings: TenantBooking[];
};

export function getPlatformOverview(token: string): Promise<PlatformOverview> {
  return apiFetch<PlatformOverview>("/platform/overview", { token });
}

export function getPlatformTenants(token: string): Promise<PlatformTenant[]> {
  return apiFetch<PlatformTenant[]>("/platform/tenants", { token });
}

export function getTenant(
  token: string,
  id: number | string,
): Promise<TenantDetail> {
  return apiFetch<TenantDetail>(`/platform/tenants/${id}`, { token });
}

export function createTenant(
  token: string,
  input: TenantInput,
): Promise<PlatformTenant> {
  return apiFetch<PlatformTenant>("/platform/tenants", {
    token,
    method: "POST",
    body: input,
  });
}

export function updateTenant(
  token: string,
  id: number,
  input: Partial<TenantInput> & { status?: TenantStatus },
): Promise<PlatformTenant> {
  return apiFetch<PlatformTenant>(`/platform/tenants/${id}`, {
    token,
    method: "PUT",
    body: input,
  });
}

export function deleteTenant(
  token: string,
  id: number,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/platform/tenants/${id}`, {
    token,
    method: "DELETE",
  });
}

export function createTenantAdministrator(
  token: string,
  id: number,
  input: TenantAdminInput,
): Promise<TenantMember> {
  return apiFetch<TenantMember>(`/platform/tenants/${id}/administrators`, {
    token,
    method: "POST",
    body: input,
  });
}

export function getPlatformMembers(token: string): Promise<PlatformMember[]> {
  return apiFetch<PlatformMember[]>("/platform/team", { token });
}

export function createPlatformMember(
  token: string,
  input: PlatformMemberInput,
): Promise<PlatformMember> {
  return apiFetch<PlatformMember>("/platform/team", {
    token,
    method: "POST",
    body: input,
  });
}

export function updatePlatformMember(
  token: string,
  id: number,
  input: Partial<PlatformMemberInput>,
): Promise<PlatformMember> {
  return apiFetch<PlatformMember>(`/platform/team/${id}`, {
    token,
    method: "PUT",
    body: input,
  });
}

export function deletePlatformMember(
  token: string,
  id: number,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/platform/team/${id}`, {
    token,
    method: "DELETE",
  });
}
