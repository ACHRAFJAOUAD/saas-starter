/**
 * Where to send a visitor whose session is no longer valid. The route handler
 * clears the stale cookie before showing the sign-in page, so the browser ends
 * up genuinely signed out.
 */
export function sessionExpiredHref(locale: string): string {
  return `/api/auth/expired?locale=${encodeURIComponent(locale)}`;
}
