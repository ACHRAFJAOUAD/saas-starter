export type ClientFormState = {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors: Record<string, string>;
};

export const initialClientFormState: ClientFormState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};
