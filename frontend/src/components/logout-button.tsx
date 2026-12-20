"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";

export default function LogoutButton() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setLoading(false);
      alert(t("logoutError"));
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="cursor-pointer rounded bg-light-primary px-4 py-2 text-sm font-semibold text-light-on-primary transition hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? t("signingOut") : t("signOut")}
    </button>
  );
}
