import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { ApiError } from "@/lib/api";
import { sessionExpiredHref } from "@/lib/session-redirect";
import { getProfile, type Profile } from "@/lib/profile";
import PasswordForm from "./password-form";
import ProfileForm from "./profile-form";

export default async function ProfileData({ token }: { token: string }) {
  const t = await getTranslations("Profile");
  let profile: Profile;

  try {
    profile = await getProfile(token);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403)
    ) {
      redirect(sessionExpiredHref(await getLocale()));
    }

    throw error;
  }

  return (
    <main className="flex-1 p-6 lg:p-8 max-w-[760px] w-full mx-auto flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-[24px] font-bold leading-8 tracking-tight text-light-on-surface font-headline">
          {t("title")}
        </h1>
        <p className="text-[14px] leading-5 text-light-on-surface-variant">
          {t("intro")}
        </p>
      </div>

      {/* Account information */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
            {t("accountTitle")}
          </h2>
          <p className="text-[13px] leading-[18px] text-light-on-surface-variant">
            {t("accountHint")}
          </p>
        </div>

        <ProfileForm profile={profile} />
      </section>

      {/* Password */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-[16px] font-semibold leading-6 text-light-on-surface font-headline">
            {t("passwordTitle")}
          </h2>
          <p className="text-[13px] leading-[18px] text-light-on-surface-variant">
            {t("passwordHint")}
          </p>
        </div>

        <PasswordForm />
      </section>
    </main>
  );
}
