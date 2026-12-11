export type ResourceFormState = {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors: Record<string, string>;
};

export const initialResourceFormState: ResourceFormState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};
