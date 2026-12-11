"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import { routing } from "@/i18n/routing";
import { ApiError } from "@/lib/api";
import {
  createBooking,
  deleteBooking,
  updateBookingStatus,
  type BookingStatus,
} from "@/lib/bookings";
import { getSession } from "@/lib/session";
import { firstFieldErrors } from "@/lib/validation";
import type { BookingFormState } from "./booking-form-state";

export type BookingActionResult = {
  status: "success" | "error";
  message: string;
};

const BOOKING_STATUSES: BookingStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
];

function resolveLocale(value: unknown): string {
  return typeof value === "string" && hasLocale(routing.locales, value)
    ? value
    : routing.defaultLocale;
}

function loginPath(locale: string): string {
  return `/${locale}/login`;
}

function revalidateBookingViews(locale: string): void {
  revalidatePath(`/${locale}/bookings`);
  revalidatePath(`/${locale}/dashboard`);
}

export async function createBookingAction(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const session = await getSession();

  const locale = resolveLocale(formData.get("locale"));

  if (!session) {
    redirect(loginPath(locale));
  }

  const t = await getTranslations({ locale, namespace: "Validation" });
  const n = await getTranslations({ locale, namespace: "Notifications" });

  const resourceId = Number(formData.get("resource_id"));
  const clientId = Number(formData.get("client_id"));
  const startDate = String(formData.get("start_date") ?? "");
  const endDate = String(formData.get("end_date") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();

  const fieldErrors: Record<string, string> = {};

  if (!resourceId) {
    fieldErrors.resource_id = t("chooseResource");
  }

  if (!clientId) {
    fieldErrors.client_id = t("chooseClient");
  }

  if (!startDate) {
    fieldErrors.start_date = t("chooseStartDate");
  }

  if (!endDate) {
    fieldErrors.end_date = t("chooseEndDate");
  }

  if (startDate && endDate && endDate < startDate) {
    fieldErrors.end_date = t("endAfterStart");
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: t("fixFields"),
      fieldErrors,
    };
  }

  try {
    await createBooking(session.token, {
      resource_id: resourceId,
      client_id: clientId,
      start_date: startDate,
      end_date: endDate,
      notes: notes === "" ? null : notes,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(locale));
      }

      return {
        status: "error",
        message: error.message,
        fieldErrors: firstFieldErrors(error.errors),
      };
    }

    return {
      status: "error",
      message: n("bookingCreateFailed"),
      fieldErrors: {},
    };
  }

  revalidateBookingViews(locale);

  return {
    status: "success",
    message: n("bookingCreated"),
    fieldErrors: {},
  };
}

export async function updateBookingStatusAction(
  locale: string,
  bookingId: number,
  status: string,
): Promise<BookingActionResult> {
  const session = await getSession();
  const resolvedLocale = resolveLocale(locale);

  if (!session) {
    redirect(loginPath(resolvedLocale));
  }

  const n = await getTranslations({
    locale: resolvedLocale,
    namespace: "Notifications",
  });

  if (!BOOKING_STATUSES.includes(status as BookingStatus)) {
    return { status: "error", message: n("invalidBookingStatus") };
  }

  try {
    await updateBookingStatus(
      session.token,
      bookingId,
      status as BookingStatus,
    );
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(resolvedLocale));
      }

      return { status: "error", message: error.message };
    }

    return {
      status: "error",
      message: n("bookingStatusUpdateFailed"),
    };
  }

  revalidateBookingViews(resolvedLocale);

  return { status: "success", message: n("bookingStatusUpdated") };
}

export async function deleteBookingAction(
  locale: string,
  bookingId: number,
): Promise<BookingActionResult> {
  const session = await getSession();
  const resolvedLocale = resolveLocale(locale);

  if (!session) {
    redirect(loginPath(resolvedLocale));
  }

  const n = await getTranslations({
    locale: resolvedLocale,
    namespace: "Notifications",
  });

  try {
    await deleteBooking(session.token, bookingId);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect(loginPath(resolvedLocale));
      }

      return { status: "error", message: error.message };
    }

    return { status: "error", message: n("bookingDeleteFailed") };
  }

  revalidateBookingViews(resolvedLocale);

  return { status: "success", message: n("bookingDeleted") };
}
