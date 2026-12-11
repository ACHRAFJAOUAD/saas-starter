"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ApiError, type ValidationErrors } from "@/lib/api";
import {
  createBooking,
  deleteBooking,
  updateBookingStatus,
  type BookingStatus,
} from "@/lib/bookings";
import { getSession } from "@/lib/session";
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

function firstError(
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

export async function createBookingAction(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const resourceId = Number(formData.get("resource_id"));
  const clientId = Number(formData.get("client_id"));
  const startDate = String(formData.get("start_date") ?? "");
  const endDate = String(formData.get("end_date") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();

  const fieldErrors: Record<string, string> = {};

  if (!resourceId) {
    fieldErrors.resource_id = "Please choose a resource.";
  }

  if (!clientId) {
    fieldErrors.client_id = "Please choose a client.";
  }

  if (!startDate) {
    fieldErrors.start_date = "Please choose a start date.";
  }

  if (!endDate) {
    fieldErrors.end_date = "Please choose an end date.";
  }

  if (startDate && endDate && endDate < startDate) {
    fieldErrors.end_date = "The end date must be on or after the start date.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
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
        redirect("/login");
      }

      return {
        status: "error",
        message: error.message,
        fieldErrors: firstError(error.errors),
      };
    }

    return {
      status: "error",
      message: "Unable to create the booking. Please try again.",
      fieldErrors: {},
    };
  }

  revalidatePath("/bookings");
  revalidatePath("/dashboard");

  return {
    status: "success",
    message: "Booking created successfully.",
    fieldErrors: {},
  };
}

export async function updateBookingStatusAction(
  bookingId: number,
  status: string,
): Promise<BookingActionResult> {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (!BOOKING_STATUSES.includes(status as BookingStatus)) {
    return { status: "error", message: "Invalid booking status." };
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
        redirect("/login");
      }

      return { status: "error", message: error.message };
    }

    return {
      status: "error",
      message: "Unable to update the booking status.",
    };
  }

  revalidatePath("/bookings");
  revalidatePath("/dashboard");

  return { status: "success", message: "Booking status updated." };
}

export async function deleteBookingAction(
  bookingId: number,
): Promise<BookingActionResult> {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  try {
    await deleteBooking(session.token, bookingId);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect("/login");
      }

      return { status: "error", message: error.message };
    }

    return { status: "error", message: "Unable to delete the booking." };
  }

  revalidatePath("/bookings");
  revalidatePath("/dashboard");

  return { status: "success", message: "Booking deleted." };
}
