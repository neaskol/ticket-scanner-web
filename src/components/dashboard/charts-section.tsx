"use client";

import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { useDashboardStore } from "@/lib/stores/dashboard-store";
import { useLocale } from "@/lib/i18n/use-locale";
import { CATEGORY_COLORS, CURRENCIES } from "@/lib/types";

function useCurrencyPills() {
  const allReceipts = useDashboardStore((s) => s.allReceipts);
  const currencyFilter = useDashboardStore((s) => s.filters.currencyFilter);

  const currencies = useMemo(() => {
    const set = new Set(allReceipts.map((r) => r.currency));
    return Array.from(set).sort();
  }, [allReceipts]);

  return { currencies, currencyFilter };
}

export function ChartsSection() {
  const { t } = useLocale();
  const allReceipts = useDashboardStore((s) => s.allReceipts);
  const filters = useDashboardStore((s) => s.filters);
  const setFilter = useDashboardStore((s) => s.setFilter);
  const user = useDashboardStore(() => null); // We'll pass userId differently
  const { currencies, currencyFilter } = useCurrencyPills();

  // Filter by currency for charts
  const filtered = useMemo(() => {
    if (!currencyFilter) return allReceipts;
    return allReceipts.filter((r) => r.currency === currencyFilter);
  }, [allReceipts, currencyFilter]);

  // Monthly data (last 6 months)
  const monthlyData = useMemo(() => {
    const months: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months[key] = 0;
    }
    for (const r of filtered) {
      if (r.invoice_date) {
        const key = r.invoice_date.substring(0, 7);
        if (key in months) {
          months[key] += r.total_amount ?? 0;
        }
      }
    }
    return Object.entries(months).map(([month, amount]) => ({
      month: month.substring(5),
      amount: Math.round(amount * 100) / 100,
    }));
  }, [filtered]);

  // Category data
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of filtered) {
      const cat = r.category || "autre";
      map[cat] = (map[cat] ?? 0) + (r.total_amount ?? 0);
    }
    return Object.entries(map)
      .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
      .sort((a, b) => b.value - a.value);
  }, [filtered]);

  // Store data (top 5 + others)
  const storeData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of filtered) {
      const store = r.store_name || "?";
      map[store] = (map[store] ?? 0) + (r.total_amount ?? 0);
    }
    const sorted = Object.entries(map)
      .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
      .sort((a, b) => b.value - a.value);
    if (sorted.length > 5) {
      const top5 = sorted.slice(0, 5);
      const others = sorted.slice(5).reduce((sum, s) => sum + s.value, 0);
      return [...top5, { name: t("others"), value: Math.round(others * 100) / 100 }];
    }
    return sorted;
  }, [filtered, t]);

  const STORE_COLORS = ["#C27B42", "#3D8B5F", "#3A7CA5", "#9C27B0", "#FF5722", "#607D8B"];

  if (allReceipts.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* Currency filter pills */}
      {currencies.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilter("currencyFilter", null, "")}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              !currencyFilter ? "bg-primary text-white" : "bg-white/60 dark:bg-white/[0.06] text-text-secondary-light dark:text-text-secondary-dark"
            }`}
          >
            {t("all")}
          </button>
          {currencies.map((cur) => (
            <button
              key={cur}
              onClick={() => setFilter("currencyFilter", cur, "")}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                currencyFilter === cur ? "bg-primary text-white" : "bg-white/60 dark:bg-white/[0.06] text-text-secondary-light dark:text-text-secondary-dark"
              }`}
            >
              {CURRENCIES[cur] ?? cur}
            </button>
          ))}
        </div>
      )}

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly bar chart */}
        <div className="glass-card p-4">
          <h3 className="label-uppercase mb-3">{t("monthlyChart")}</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} width={40} />
              <Tooltip />
              <Bar dataKey="amount" fill="#C27B42" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category donut */}
        <div className="glass-card p-4">
          <h3 className="label-uppercase mb-3">{t("categoryChart")}</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={2}
              >
                {categoryData.map((entry) => (
                  <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] ?? "#9E9E9E"} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Store donut */}
        <div className="glass-card p-4">
          <h3 className="label-uppercase mb-3">{t("storeChart")}</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={storeData}
                dataKey="value"
                nameKey="name"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={2}
              >
                {storeData.map((_, i) => (
                  <Cell key={i} fill={STORE_COLORS[i % STORE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
