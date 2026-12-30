"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import BrandLogo from "./brand-logo";
import LocaleSwitcher from "./locale-switcher";
import LogoutButton from "./logout-button";

type NavItem = {
  href: string;
  icon: string;
  key: string;
  adminOnly?: boolean;
  permission?: string;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", icon: "space_dashboard", key: "dashboard" },
  {
    href: "/bookings",
    icon: "receipt_long",
    key: "bookings",
    permission: "bookings.read",
  },
  {
    href: "/resources",
    icon: "inventory_2",
    key: "resources",
    permission: "resources.read",
  },
  {
    href: "/clients",
    icon: "group",
    key: "clients",
    permission: "clients.read",
  },
  { href: "/staff", icon: "badge", key: "staff", adminOnly: true },
];

// Navigation for the platform's own team — the SaaS console that sits above
// every tenant workspace.
const PLATFORM_NAV_ITEMS: NavItem[] = [
  {
    href: "/platform",
    icon: "space_dashboard",
    key: "platformOverview",
    permission: "tenants.read",
  },
  {
    href: "/platform/tenants",
    icon: "apartment",
    key: "tenants",
    permission: "tenants.read",
  },
  {
    href: "/platform/team",
    icon: "badge",
    key: "platformTeam",
    permission: "platform_team.read",
  },
];

type AppSidebarProps = {
  name: string;
  email: string;
  role: string;
  permissions?: string[];
  tenantName?: string;
  /** Render the platform console navigation instead of the tenant workspace. */
  platform?: boolean;
  platformPermissions?: string[];
};

export default function AppSidebar({
  name,
  email,
  role,
  permissions = [],
  tenantName,
  platform = false,
  platformPermissions = [],
}: AppSidebarProps) {
  const t = useTranslations("Nav");
  const tCommon = useTranslations("Common");
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const homeHref = platform ? "/platform" : "/dashboard";
  const workspaceName = platform
    ? tCommon("platformName")
    : (tenantName ?? tCommon("appName"));
  const workspaceInitial = workspaceName[0]?.toUpperCase() ?? "W";

  // Members only see the modules they have read access to; the team entry is
  // reserved for administrators.
  const navItems = (platform ? PLATFORM_NAV_ITEMS : NAV_ITEMS).filter(
    (item) => {
      if (item.adminOnly) {
        return role === "admin";
      }

      if (item.permission) {
        return (platform ? platformPermissions : permissions).includes(
          item.permission,
        );
      }

      return true;
    },
  );

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside
        className={`hidden lg:flex flex-col justify-between shrink-0 h-full overflow-y-auto bg-light-surface-container-lowest border-r border-light-outline-variant transition-all duration-200 ${
          collapsed ? "w-[64px]" : "w-[248px]"
        }`}
      >
        <div className="flex flex-col">
          {/* Brand */}
          <div className="h-14 px-4 flex items-center justify-between border-b border-light-outline-variant">
            <Link
              href={homeHref}
              className="flex items-center gap-2.5 overflow-hidden"
            >
              <BrandLogo size={28} />
              {!collapsed && (
                <span className="font-headline text-[16px] font-semibold leading-6 text-light-on-surface truncate">
                  {tCommon("appName")}
                </span>
              )}
            </Link>
            <button
              type="button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((c) => !c)}
              className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">
                {collapsed ? "dock_to_right" : "dock_to_left"}
              </span>
            </button>
          </div>

          {/* Workspace selector */}
          {!collapsed && (
            <div className="p-3 border-b border-light-outline-variant">
              <div className="w-full px-2.5 py-2 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-sm bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-[12px] font-medium shrink-0">
                    {workspaceInitial}
                  </span>
                  <div className="flex flex-col items-start min-w-0">
                    <span className="text-[14px] font-medium leading-5 text-light-on-surface truncate">
                      {workspaceName}
                    </span>
                    <span className="text-[11px] font-medium leading-[14px] text-light-on-surface-variant capitalize">
                      {role}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Nav */}
          <nav
            aria-label="Primary navigation"
            className="p-3 flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 px-3 py-2 rounded transition-colors ${
                    active
                      ? "bg-light-primary-container text-light-on-primary-container"
                      : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
                  } ${collapsed ? "justify-center px-2" : ""}`}
                  title={collapsed ? t(item.key as never) : undefined}
                >
                  <span className="material-symbols-outlined text-[20px] shrink-0">
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className="text-[14px] font-medium leading-5">
                      {t(item.key as never)}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile */}
        <div className="p-3 border-t border-light-outline-variant flex flex-col gap-2">
          <Link
            href="/profile"
            title={t("profile")}
            aria-current={isActive("/profile") ? "page" : undefined}
            className={`flex items-center gap-3 px-2 py-2 rounded hover:bg-light-surface-container-low transition-colors ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-light-surface-variant text-light-on-surface flex items-center justify-center font-headline text-[12px] font-medium shrink-0">
              {initials}
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-[14px] font-semibold leading-5 text-light-on-surface truncate">
                  {name}
                </span>
                <span className="text-[11px] font-medium leading-[14px] text-light-on-surface-variant truncate">
                  {email}
                </span>
              </div>
            )}
          </Link>
          {!collapsed && (
            <div className="flex items-center gap-2 px-2">
              <LocaleSwitcher />
              <LogoutButton />
            </div>
          )}
        </div>
      </aside>

      {/* ── Mobile top bar ── */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-20 h-14 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setDrawerOpen(true)}
            className="p-1.5 rounded border border-light-outline-variant text-light-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]">menu</span>
          </button>
          <BrandLogo size={24} />
          <span className="font-headline text-[14px] font-semibold leading-5 text-light-on-surface">
            {workspaceName}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-[12px] font-medium">
            {initials}
          </div>
        </div>
      </div>

      {/* ── Mobile drawer ── */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-30 flex">
          <div className="w-64 bg-light-surface-container-lowest border-r border-light-outline-variant p-4 flex flex-col justify-between min-h-screen">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
                <span className="font-headline text-[14px] font-semibold leading-5 text-light-on-surface">
                  {workspaceName}
                </span>
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1 rounded text-light-on-surface-variant"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    close
                  </span>
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded text-[14px] font-medium leading-5 transition-colors ${
                        active
                          ? "bg-light-primary-container text-light-on-primary-container"
                          : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {item.icon}
                      </span>
                      {t(item.key as never)}
                    </Link>
                  );
                })}
              </nav>
            </div>
            <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-3">
              <Link
                href="/profile"
                title={t("profile")}
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 px-2 py-2 rounded hover:bg-light-surface-container-low transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-light-surface-variant text-light-on-surface flex items-center justify-center font-headline text-[12px] font-medium">
                  {initials}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[14px] font-semibold leading-5 text-light-on-surface truncate">
                    {name}
                  </span>
                  <span className="text-[11px] font-medium text-light-on-surface-variant truncate">
                    {email}
                  </span>
                </div>
              </Link>
              <div className="flex items-center gap-2 px-2">
                <LocaleSwitcher />
                <LogoutButton />
              </div>
            </div>
          </div>
          {/* Backdrop */}
          <div
            className="flex-1 bg-light-on-surface/30"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      )}

      {/* ── Mobile bottom nav ── */}
      <nav
        aria-label="Mobile navigation"
        style={{
          gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))`,
        }}
        className="lg:hidden fixed bottom-0 inset-x-0 z-20 h-16 bg-light-surface-container-lowest border-t border-light-outline-variant grid"
      >
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? "text-light-primary" : "text-light-on-surface-variant"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {item.icon}
              </span>
              <span className="text-[11px] font-medium leading-[14px]">
                {t(item.key as never)}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
