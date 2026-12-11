"use client";

import { useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";

const links = [
  { href: "/dashboard", key: "dashboard" },
  { href: "/bookings", key: "bookings" },
  { href: "/resources", key: "resources" },
  { href: "/clients", key: "clients" },
] as const;

export default function AppNav() {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1">
      {links.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {t(link.key)}
          </Link>
        );
      })}
    </nav>
  );
}
