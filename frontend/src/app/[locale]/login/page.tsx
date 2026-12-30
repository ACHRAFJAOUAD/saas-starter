"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";

import BrandLogo from "@/components/brand-logo";
import LocaleSwitcher from "@/components/locale-switcher";
import { useRouter } from "@/i18n/navigation";

const DEMO_ACCOUNTS = [
  { label: "roleAdmin", email: "admin@atlas.test" },
  { label: "roleManager", email: "manager@atlas.test" },
  { label: "roleStaff", email: "staff@atlas.test" },
] as const;

const PLATFORM_DEMO_ACCOUNTS = [
  { label: "roleAdmin", email: "admin@platform.test" },
  { label: "roleManager", email: "manager@platform.test" },
  { label: "roleStaff", email: "staff@platform.test" },
] as const;

const SCHEDULE_PREVIEW = [
  {
    status: "confirmed" as const,
    resource: "resources" as const,
    time: "09:00",
    reference: "BK-2048",
    bar: "bg-success",
    icon: "check_circle",
    iconColor: "text-success",
  },
  {
    status: "pending" as const,
    resource: "bookings" as const,
    time: "11:30",
    reference: "BK-2049",
    bar: "bg-warning",
    icon: "hourglass_top",
    iconColor: "text-warning",
  },
  {
    status: "completed" as const,
    resource: "clients" as const,
    time: "14:00",
    reference: "BK-2050",
    bar: "bg-info",
    icon: "schedule",
    iconColor: "text-info",
  },
];

export default function LoginPage() {
  const t = useTranslations("Login");
  const tNav = useTranslations("Nav");
  const tStatus = useTranslations("Status");
  const router = useRouter();

  const [email, setEmail] = useState("admin@atlas.test");
  const [password, setPassword] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || t("errorGeneric"));
        return;
      }

      toast.success(t("signedIn"));

      // Platform team members run the SaaS console; everyone else lands in
      // their tenant workspace.
      const isPlatform =
        typeof result.user?.platform_role === "string" &&
        result.user.platform_role !== "";

      router.replace(isPlatform ? "/platform" : "/dashboard");
      router.refresh();
    } catch {
      setError(t("errorNetwork"));
    } finally {
      setLoading(false);
    }
  }

  function selectDemo(account: string) {
    setEmail(account);
    setPassword("password");
    setError("");
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-light-surface">
      {/* ── Top utility bar ── */}
      <header className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-6 py-3">
        <div className="flex items-center gap-2.5">
          <BrandLogo />
          <span className="font-headline text-[16px] font-semibold leading-6 text-light-on-surface">
            {t("title")}
          </span>
        </div>
        <LocaleSwitcher />
      </header>

      {/* ── Auth split ── */}
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-6 py-6">
        <div className="grid w-full max-w-[980px] grid-cols-1 overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-lowest lg:grid-cols-12">
          {/* Left — sign-in form */}
          <section className="flex flex-col justify-center gap-5 p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-col gap-2">
              <h1 className="font-headline text-[24px] font-bold leading-8 text-light-on-surface">
                {t("heading")}
              </h1>
              <p className="max-w-prose text-[14px] leading-5 text-light-on-surface-variant">
                {t("subtitle")}
              </p>
            </div>

            <form
              onSubmit={handleLogin}
              noValidate
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="email"
                  className="text-[12px] font-medium leading-4 text-light-on-surface"
                >
                  {t("email")}
                </label>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined pointer-events-none absolute start-3 text-[18px] text-light-on-surface-variant"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <input
                    id="email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t("emailPlaceholder")}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest py-2.5 pe-3 ps-9 text-[14px] text-light-on-surface outline-none transition placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="password"
                  className="text-[12px] font-medium leading-4 text-light-on-surface"
                >
                  {t("password")}
                </label>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined pointer-events-none absolute start-3 text-[18px] text-light-on-surface-variant"
                    aria-hidden="true"
                  >
                    lock
                  </span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={t("passwordPlaceholder")}
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest py-2.5 pe-10 ps-9 text-[14px] text-light-on-surface outline-none transition placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={t("password")}
                    className="absolute end-2.5 cursor-pointer rounded p-1 text-light-on-surface-variant transition-colors hover:text-light-on-surface"
                  >
                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded border border-light-error-container bg-light-error-container px-3 py-2.5 text-[13px] leading-[18px] text-light-on-error-container"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-light-primary px-4 py-2.5 text-[14px] font-medium leading-5 text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{loading ? t("signingIn") : t("signIn")}</span>
                {!loading && (
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                )}
              </button>
            </form>

            {/* Demo account quick access */}
            <div className="flex flex-col gap-2.5 border-t border-light-outline-variant pt-4">
              <span className="text-[11px] font-medium leading-[14px] text-light-on-surface-variant">
                {t("demoAccounts")}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => selectDemo(account.email)}
                    className="cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 text-[11px] font-medium leading-[14px] text-light-on-surface transition-colors hover:bg-light-surface-container"
                  >
                    {t(account.label)}
                  </button>
                ))}
              </div>
              <span className="mt-1 text-[11px] font-medium leading-[14px] text-light-on-surface-variant">
                {t("demoPlatform")}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {PLATFORM_DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => selectDemo(account.email)}
                    className="cursor-pointer rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 text-[11px] font-medium leading-[14px] text-light-on-surface transition-colors hover:bg-light-surface-container"
                  >
                    {t(account.label)}
                  </button>
                ))}
              </div>
            </div>

            {/* Workspace security note */}
            <div className="flex items-center gap-2.5 border-t border-light-outline-variant pt-4 text-light-on-surface-variant">
              <span
                className="material-symbols-outlined text-[18px] text-light-primary"
                aria-hidden="true"
              >
                verified_user
              </span>
              <span className="text-[13px] leading-[18px]">
                {t("securityNote")}
              </span>
            </div>
          </section>

          {/* Right — workspace preview */}
          <aside className="hidden flex-col justify-between gap-5 border-s border-light-outline-variant bg-light-surface-container-low p-6 sm:p-8 lg:col-span-5 lg:flex">
            <div className="flex flex-col gap-1">
              <span className="text-[12px] font-medium leading-4 text-light-primary">
                {t("previewLabel")}
              </span>
              <h2 className="font-headline text-[16px] font-semibold leading-6 text-light-on-surface">
                {t("previewTitle")}
              </h2>
              <p className="text-[13px] leading-[18px] text-light-on-surface-variant">
                {t("previewDescription")}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {SCHEDULE_PREVIEW.map((item) => (
                <div
                  key={item.reference}
                  className="flex items-center justify-between gap-3 rounded border border-light-outline-variant bg-light-surface-container-lowest p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-8 w-2 rounded-full ${item.bar}`}
                      aria-hidden="true"
                    />
                    <div className="flex flex-col">
                      <span className="text-[14px] font-semibold leading-5 text-light-on-surface">
                        {item.time} · {tNav(item.resource)}
                      </span>
                      <span className="font-mono text-[12px] leading-4 text-light-on-surface-variant">
                        {item.reference} · {tStatus(item.status)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[18px] ${item.iconColor}`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-light-outline-variant pt-4">
              <span className="text-[12px] font-medium leading-4 text-light-on-surface-variant">
                {t("localesLabel")}
              </span>
              <span className="font-mono text-[12px] leading-4 text-light-on-surface">
                EN · FR · AR (RTL)
              </span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
