export type PlatformMemberFormState = {
  status: "idle" | "success" | "error";
  message: string | null;
  fieldErrors: Record<string, string>;
};

export const initialPlatformMemberFormState: PlatformMemberFormState = {
  status: "idle",
  message: null,
  fieldErrors: {},
};
