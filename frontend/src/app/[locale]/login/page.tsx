"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";

import LocaleSwitcher from "@/components/locale-switcher";
import { useRouter } from "@/i18n/navigation";

export default function LoginPage() {
  const t = useTranslations("Login");
  const router = useRouter();

  const [email, setEmail] = useState("admin@atlas.test");
  const [password, setPassword] = useState("password");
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

      router.replace("/dashboard");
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
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="mb-6 flex justify-end">
          <LocaleSwitcher />
        </div>

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold text-white">
            S
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("title")}
          </h1>

          <p className="mt-2 text-sm text-slate-500">{t("subtitle")}</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              {t("email")}
            </label>

            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              placeholder={t("emailPlaceholder")}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              {t("password")}
            </label>

            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              placeholder={t("passwordPlaceholder")}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? t("signingIn") : t("signIn")}
          </button>
        </form>

        <div className="mt-8 border-t border-slate-200 pt-6">
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
            {t("demoAccounts")}
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => selectDemo("admin@atlas.test")}
              className="cursor-pointer rounded-lg border border-slate-200 px-3 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-400 hover:bg-indigo-50"
            >
              Atlas
            </button>

            <button
              type="button"
              onClick={() => selectDemo("admin@sahara.test")}
              className="cursor-pointer rounded-lg border border-slate-200 px-3 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-400 hover:bg-indigo-50"
            >
              Sahara
            </button>
          </div>

          <p className="mt-3 text-center text-xs text-slate-400">
            {t("demoPassword")}
          </p>
        </div>
      </div>
    </main>
  );
}
