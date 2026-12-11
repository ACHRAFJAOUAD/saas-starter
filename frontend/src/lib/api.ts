import "server-only";

/**
 * Server-only client for the Laravel API.
 *
 * The Sanctum bearer token lives in the encrypted HttpOnly session cookie and
 * is passed in from server components / route handlers. It must never reach
 * the browser, so this module is guarded with `server-only`.
 */

export type ValidationErrors = Record<string, string[]>;

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: ValidationErrors;

  constructor(message: string, status: number, errors?: ValidationErrors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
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
    | (T & { message?: string; errors?: ValidationErrors })
    | null;

  if (!response.ok) {
    throw new ApiError(
      result?.message ?? "The request to the API failed.",
      response.status,
      result?.errors,
    );
  }

  return result as T;
}
