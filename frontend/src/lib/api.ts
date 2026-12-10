import "server-only";

/**
 * Server-only client for the Laravel API.
 *
 * The Sanctum bearer token lives in the encrypted HttpOnly session cookie and
 * is passed in from server components / route handlers. It must never reach
 * the browser, so this module is guarded with `server-only`.
 */

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type ApiFetchOptions = {
  token: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

function getBaseUrl(): string {
  const baseUrl = process.env.LARAVEL_API_URL;

  if (!baseUrl) {
    throw new Error("LARAVEL_API_URL is not configured.");
  }

  return baseUrl.replace(/\/$/, "");
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions,
): Promise<T> {
  const response = await fetch(`${getBaseUrl()}${path}`, {
    method: options.method ?? "GET",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${options.token}`,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  const result = (await response.json().catch(() => null)) as
    (T & { message?: string }) | null;

  if (!response.ok) {
    throw new ApiError(
      result?.message ?? "The request to the API failed.",
      response.status,
    );
  }

  return result as T;
}
