import { NextRequest, NextResponse } from "next/server";
import { hasLocale } from "next-intl";

import { routing } from "@/i18n/routing";
import { deleteSession } from "@/lib/session";

/**
 * Landing route for a visitor whose token the API no longer accepts — for
 * example because their account was removed or their password was reset from
 * another device. It clears the stale session cookie and forwards to sign-in,
 * so the browser is fully signed out instead of holding a dead session.
 */
export async function GET(request: NextRequest) {
  await deleteSession();

  const requested = request.nextUrl.searchParams.get("locale");
  const locale =
    requested && hasLocale(routing.locales, requested)
      ? requested
      : routing.defaultLocale;

  return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
}
