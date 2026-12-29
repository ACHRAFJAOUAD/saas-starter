import "server-only";

import { apiFetch } from "@/lib/api";
import type { Permission, Role } from "@/lib/permissions";

export type UserRole = Role;

export type TeamMember = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  permissions: Permission[];
};

export type TeamMemberInput = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  permissions: Permission[];
};

export function getTeamMembers(token: string): Promise<TeamMember[]> {
  return apiFetch<TeamMember[]>("/users", { token });
}

export function createTeamMember(
  token: string,
  input: TeamMemberInput,
): Promise<TeamMember> {
  return apiFetch<TeamMember>("/users", {
    token,
    method: "POST",
    body: input,
  });
}

export function updateTeamMember(
  token: string,
  id: number,
  input: Partial<TeamMemberInput>,
): Promise<TeamMember> {
  return apiFetch<TeamMember>(`/users/${id}`, {
    token,
    method: "PUT",
    body: input,
  });
}

export function deleteTeamMember(
  token: string,
  id: number,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/users/${id}`, {
    token,
    method: "DELETE",
  });
}
