export type StaffFormState = {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors: Record<string, string>;
};

export const initialStaffFormState: StaffFormState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};
