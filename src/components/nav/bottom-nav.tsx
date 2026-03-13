"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ScanLine, BarChart3, Users, User } from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useLocale } from "@/lib/i18n/use-locale";

export function BottomNav() {
  const { t } = useLocale();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  const role = user?.profile?.role;
  const isManager = role === "manager" || role === "super_admin";

  const items = [
    { href: "/scanner", icon: ScanLine, labelKey: "btnNewScanShort" },
    { href: "/dashboard", icon: BarChart3, labelKey: "dashboard" },
    ...(isManager
      ? [{ href: "/manager", icon: Users, labelKey: "managerDashboard" }]
      : []),
    { href: "/profile", icon: User, labelKey: "profile" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40
                    bg-white/90 dark:bg-[#0D0F14]/95 backdrop-blur-xl
                    border-t border-black/[0.06] dark:border-white/[0.06]
                    safe-area-bottom">
      <div className="flex items-center justify-around h-16">
        {items.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 relative"
            >
              {active && (
                <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-primary" />
              )}
              <item.icon
                className={`w-5 h-5 transition-colors ${
                  active
                    ? "text-primary"
                    : "text-text-light-light dark:text-text-light-dark"
                }`}
              />
              <span
                className={`text-[10px] font-medium transition-colors ${
                  active
                    ? "text-primary"
                    : "text-text-light-light dark:text-text-light-dark"
                }`}
              >
                {t(item.labelKey)}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
