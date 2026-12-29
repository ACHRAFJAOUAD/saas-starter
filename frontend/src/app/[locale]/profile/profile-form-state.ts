export type ProfileFormState = {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors: Record<string, string>;
};

export const initialProfileFormState: ProfileFormState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};

export type PasswordFormState = ProfileFormState;

export const initialPasswordFormState: PasswordFormState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};
