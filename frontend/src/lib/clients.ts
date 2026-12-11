import "server-only";

import { apiFetch } from "@/lib/api";

export type Client = {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
};

export type ClientInput = {
  name: string;
  phone: string | null;
  email: string | null;
};

export function getClients(token: string): Promise<Client[]> {
  return apiFetch<Client[]>("/clients", { token });
}

export function createClient(
  token: string,
  input: ClientInput,
): Promise<Client> {
  return apiFetch<Client>("/clients", {
    token,
    method: "POST",
    body: input,
  });
}

export function updateClient(
  token: string,
  id: number,
  input: Partial<ClientInput>,
): Promise<Client> {
  return apiFetch<Client>(`/clients/${id}`, {
    token,
    method: "PUT",
    body: input,
  });
}

export function deleteClient(
  token: string,
  id: number,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/clients/${id}`, {
    token,
    method: "DELETE",
  });
}
