export type BookingFormState = {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors: Record<string, string>;
};

export const initialBookingFormState: BookingFormState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};
