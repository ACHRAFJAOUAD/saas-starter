export type TenantFormState = {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors: Record<string, string>;
};

export const initialTenantFormState: TenantFormState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};
