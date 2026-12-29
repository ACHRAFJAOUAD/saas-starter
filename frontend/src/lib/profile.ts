import "server-only";

import { apiFetch } from "@/lib/api";
import type { UserRole } from "@/lib/users";

export type Profile = {
  id: number | string;
  name: string;
  email: string;
  role: UserRole;
};

export function getProfile(token: string): Promise<Profile> {
  return apiFetch<Profile>("/profile", { token });
}

export function updateProfile(
  token: string,
  input: { name: string },
): Promise<Profile> {
  return apiFetch<Profile>("/profile", {
    token,
    method: "PUT",
    body: input,
  });
}

export function updatePassword(
  token: string,
  input: {
    current_password: string;
    password: string;
    password_confirmation: string;
  },
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/profile/password", {
    token,
    method: "PUT",
    body: input,
  });
}
