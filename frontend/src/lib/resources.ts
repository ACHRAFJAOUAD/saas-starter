import "server-only";

import { apiFetch } from "@/lib/api";

export type ResourceStatus = "available" | "maintenance";

export type Resource = {
  id: number;
  name: string;
  price_per_day: string;
  status: ResourceStatus;
};

export type ResourceInput = {
  name: string;
  price_per_day: number;
  status: ResourceStatus;
};

export function getResources(token: string): Promise<Resource[]> {
  return apiFetch<Resource[]>("/resources", { token });
}

export function createResource(
  token: string,
  input: ResourceInput,
): Promise<Resource> {
  return apiFetch<Resource>("/resources", {
    token,
    method: "POST",
    body: input,
  });
}

export function updateResource(
  token: string,
  id: number,
  input: Partial<ResourceInput>,
): Promise<Resource> {
  return apiFetch<Resource>(`/resources/${id}`, {
    token,
    method: "PUT",
    body: input,
  });
}

export function deleteResource(
  token: string,
  id: number,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(`/resources/${id}`, {
    token,
    method: "DELETE",
  });
}
