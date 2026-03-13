"use client";

import { create } from "zustand";
import type { Receipt, DashboardFilters, DashboardStats } from "@/lib/types";
import {
  fetchAllReceipts,
  fetchFilteredReceipts,
  fetchStoreNames,
} from "@/lib/services/dashboard-service";

const DEFAULT_FILTERS: DashboardFilters = {
  search: "",
  category: null,
  store: null,
  dateStart: null,
  dateEnd: null,
  minAmount: null,
  maxAmount: null,
  sortColumn: "created",
  sortAscending: false,
  page: 1,
  perPage: 20,
  currencyFilter: null,
};

interface DashboardStore {
  allReceipts: Receipt[];
  filteredReceipts: Receipt[];
  storeNames: string[];
  filters: DashboardFilters;
  stats: DashboardStats;
  totalCount: number;
  loading: boolean;
  error: string | null;

  fetchData: (userId: string) => Promise<void>;
  fetchFiltered: (userId: string) => Promise<void>;
  setFilter: <K extends keyof DashboardFilters>(
    key: K,
    value: DashboardFilters[K],
    userId: string
  ) => void;
  setPage: (page: number, userId: string) => void;
  resetFilters: (userId: string) => void;
}

function computeStats(receipts: Receipt[]): DashboardStats {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const totalByCurrency: Record<string, number> = {};
  const monthByCurrency: Record<string, number> = {};

  for (const r of receipts) {
    const amount = r.total_amount ?? 0;
    const cur = r.currency || "EUR";
    totalByCurrency[cur] = (totalByCurrency[cur] ?? 0) + amount;

    if (r.invoice_date) {
      const d = new Date(r.invoice_date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        monthByCurrency[cur] = (monthByCurrency[cur] ?? 0) + amount;
      }
    }
  }

  return {
    totalReceipts: receipts.length,
    totalByCurrency,
    monthByCurrency,
  };
}

export const useDashboardStore = create<DashboardStore>((set, get) => ({
  allReceipts: [],
  filteredReceipts: [],
  storeNames: [],
  filters: { ...DEFAULT_FILTERS },
  stats: { totalReceipts: 0, totalByCurrency: {}, monthByCurrency: {} },
  totalCount: 0,
  loading: false,
  error: null,

  fetchData: async (userId) => {
    set({ loading: true, error: null });
    try {
      const [allReceipts, storeNames] = await Promise.all([
        fetchAllReceipts(userId),
        fetchStoreNames(userId),
      ]);
      const stats = computeStats(allReceipts);
      set({ allReceipts, storeNames, stats, loading: false });

      // Also fetch filtered
      get().fetchFiltered(userId);
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "Failed to load", loading: false });
    }
  },

  fetchFiltered: async (userId) => {
    const { filters } = get();
    try {
      const { receipts, totalCount } = await fetchFilteredReceipts(userId, filters);
      set({ filteredReceipts: receipts, totalCount });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "Failed to filter" });
    }
  },

  setFilter: (key, value, userId) => {
    set((s) => ({
      filters: { ...s.filters, [key]: value, page: key === "page" ? (value as number) : 1 },
    }));
    get().fetchFiltered(userId);
  },

  setPage: (page, userId) => {
    set((s) => ({ filters: { ...s.filters, page } }));
    get().fetchFiltered(userId);
  },

  resetFilters: (userId) => {
    set({ filters: { ...DEFAULT_FILTERS } });
    get().fetchFiltered(userId);
  },
}));
