import "server-only";

import type { ValidationErrors } from "@/lib/api";

/**
 * Collapses Laravel's `{ field: [messages] }` payload into a single message
 * per field so forms can render inline errors.
 */
export function firstFieldErrors(
  errors: ValidationErrors | undefined,
): Record<string, string> {
  if (!errors) {
    return {};
  }

  const fieldErrors: Record<string, string> = {};

  for (const [field, messages] of Object.entries(errors)) {
    if (Array.isArray(messages) && messages.length > 0) {
      fieldErrors[field] = messages[0];
    }
  }

  return fieldErrors;
}
