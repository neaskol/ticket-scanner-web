"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useDashboardStore } from "@/lib/stores/dashboard-store";
import { useAuthStore } from "@/lib/stores/auth-store";

export function PaginationBar() {
  const user = useAuthStore((s) => s.user);
  const filters = useDashboardStore((s) => s.filters);
  const totalCount = useDashboardStore((s) => s.totalCount);
  const setPage = useDashboardStore((s) => s.setPage);

  const totalPages = Math.max(1, Math.ceil(totalCount / filters.perPage));
  const userId = user?.id ?? "";

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2">
      <button
        onClick={() => setPage(filters.page - 1, userId)}
        disabled={filters.page <= 1}
        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/[0.04] dark:hover:bg-white/[0.04] disabled:opacity-30"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
        let page: number;
        if (totalPages <= 5) {
          page = i + 1;
        } else if (filters.page <= 3) {
          page = i + 1;
        } else if (filters.page >= totalPages - 2) {
          page = totalPages - 4 + i;
        } else {
          page = filters.page - 2 + i;
        }

        return (
          <button
            key={page}
            onClick={() => setPage(page, userId)}
            className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
              page === filters.page
                ? "bg-primary text-white"
                : "hover:bg-black/[0.04] dark:hover:bg-white/[0.04] text-text-secondary-light dark:text-text-secondary-dark"
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        onClick={() => setPage(filters.page + 1, userId)}
        disabled={filters.page >= totalPages}
        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-black/[0.04] dark:hover:bg-white/[0.04] disabled:opacity-30"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      <span className="text-xs text-text-light-light dark:text-text-light-dark ml-2">
        {totalCount} total
      </span>
    </div>
  );
}
