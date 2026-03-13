"use client";

import { Search, X } from "lucide-react";
import { useDashboardStore } from "@/lib/stores/dashboard-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useLocale } from "@/lib/i18n/use-locale";
import { CATEGORIES } from "@/lib/types";

export function FilterBar() {
  const { t } = useLocale();
  const user = useAuthStore((s) => s.user);
  const filters = useDashboardStore((s) => s.filters);
  const storeNames = useDashboardStore((s) => s.storeNames);
  const setFilter = useDashboardStore((s) => s.setFilter);
  const resetFilters = useDashboardStore((s) => s.resetFilters);

  const userId = user?.id ?? "";

  const hasActiveFilters =
    filters.search ||
    filters.category ||
    filters.store ||
    filters.dateStart ||
    filters.dateEnd ||
    filters.minAmount != null ||
    filters.maxAmount != null;

  return (
    <div className="glass-card p-4 space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-muted" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => setFilter("search", e.target.value, userId)}
          placeholder={t("searchPlaceholder")}
          className="input-field pl-9 pr-8 py-2.5 text-sm"
        />
        {filters.search && (
          <button
            onClick={() => setFilter("search", "", userId)}
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4 text-stone-muted" />
          </button>
        )}
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap gap-2">
        {/* Category */}
        <select
          value={filters.category ?? ""}
          onChange={(e) => setFilter("category", e.target.value || null, userId)}
          className="input-field py-2 px-3 text-xs w-auto"
        >
          <option value="">{t("allCategories")}</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {t(`category_${cat}`)}
            </option>
          ))}
        </select>

        {/* Store */}
        <select
          value={filters.store ?? ""}
          onChange={(e) => setFilter("store", e.target.value || null, userId)}
          className="input-field py-2 px-3 text-xs w-auto"
        >
          <option value="">{t("allStores")}</option>
          {storeNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        {/* Date range */}
        <input
          type="date"
          value={filters.dateStart ?? ""}
          onChange={(e) => setFilter("dateStart", e.target.value || null, userId)}
          className="input-field py-2 px-3 text-xs w-auto"
        />
        <input
          type="date"
          value={filters.dateEnd ?? ""}
          onChange={(e) => setFilter("dateEnd", e.target.value || null, userId)}
          className="input-field py-2 px-3 text-xs w-auto"
        />

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            onClick={() => resetFilters(userId)}
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-error hover:bg-error/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            {t("clearFilters")}
          </button>
        )}
      </div>
    </div>
  );
}
