"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScanLine, BarChart3, Users, User, Shield } from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useLocale } from "@/lib/i18n/use-locale";

const NAV_ITEMS = [
  { href: "/scanner", icon: ScanLine, labelKey: "btnNewScanShort" },
  { href: "/dashboard", icon: BarChart3, labelKey: "dashboard" },
] as const;

export function Sidebar() {
  const { t } = useLocale();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  const role = user?.profile?.role;
  const isManager = role === "manager" || role === "super_admin";
  const isAdmin = role === "super_admin";

  return (
    <aside className="hidden md:flex flex-col w-[220px] h-screen fixed left-0 top-0 z-40
                      bg-white/60 dark:bg-[#1C1F27]/70 backdrop-blur-xl
                      border-r border-black/[0.06] dark:border-white/[0.06]
                      py-6 px-3 gap-1">
      {/* Logo / App name */}
      <div className="px-3 mb-6">
        <h1 className="font-heading text-xs font-extrabold tracking-[3px] uppercase text-primary">
          Ticket Scanner
        </h1>
      </div>

      {/* Nav items */}
      {NAV_ITEMS.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
              ${active
                ? "bg-primary/10 text-primary font-semibold"
                : "text-text-secondary-light dark:text-text-secondary-dark hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
              }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{t(item.labelKey)}</span>
          </Link>
        );
      })}

      {isManager && (
        <Link
          href="/manager"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
            ${pathname.startsWith("/manager")
              ? "bg-primary/10 text-primary font-semibold"
              : "text-text-secondary-light dark:text-text-secondary-dark hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
            }`}
        >
          <Users className="w-5 h-5" />
          <span>{t("managerDashboard")}</span>
        </Link>
      )}

      <Link
        href="/profile"
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
          ${pathname.startsWith("/profile")
            ? "bg-primary/10 text-primary font-semibold"
            : "text-text-secondary-light dark:text-text-secondary-dark hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
          }`}
      >
        <User className="w-5 h-5" />
        <span>{t("profile")}</span>
      </Link>

      {isAdmin && (
        <>
          <div className="my-2 border-t border-black/[0.06] dark:border-white/[0.06]" />
          <Link
            href="/admin"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
              ${pathname.startsWith("/admin")
                ? "bg-primary/10 text-primary font-semibold"
                : "text-text-secondary-light dark:text-text-secondary-dark hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
              }`}
          >
            <Shield className="w-5 h-5" />
            <span>Admin</span>
          </Link>
        </>
      )}
    </aside>
  );
}
