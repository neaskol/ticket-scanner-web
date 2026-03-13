"use client";

import { Receipt, BarChart3, TrendingUp } from "lucide-react";
import { useDashboardStore } from "@/lib/stores/dashboard-store";
import { useLocale } from "@/lib/i18n/use-locale";
import { CURRENCIES } from "@/lib/types";

function formatCurrency(amounts: Record<string, number>): string {
  return Object.entries(amounts)
    .filter(([, v]) => v > 0)
    .map(([code, val]) => `${val.toFixed(2)} ${CURRENCIES[code] ?? code}`)
    .join(" / ") || "0.00 €";
}

export function StatsBar() {
  const { t } = useLocale();
  const stats = useDashboardStore((s) => s.stats);

  const cards = [
    {
      label: t("statsTotal"),
      value: String(stats.totalReceipts),
      icon: Receipt,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: t("statsTotalAmount"),
      value: formatCurrency(stats.totalByCurrency),
      icon: BarChart3,
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      label: t("statsMonth"),
      value: formatCurrency(stats.monthByCurrency),
      icon: TrendingUp,
      color: "text-info",
      bg: "bg-info/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {cards.map((card) => (
        <div key={card.label} className="glass-card p-4 flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
            <card.icon className={`w-5 h-5 ${card.color}`} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[1px] uppercase text-text-light-light dark:text-text-light-dark">
              {card.label}
            </p>
            <p className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark truncate">
              {card.value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
