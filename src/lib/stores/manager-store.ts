"use client";

import { create } from "zustand";
import type { OrgStats, EmployeeWithStats, Receipt } from "@/lib/types";
import {
  fetchOrgStats,
  fetchEmployees,
  fetchOrgReceipts,
} from "@/lib/services/manager-service";

interface ManagerStore {
  orgStats: OrgStats | null;
  employees: EmployeeWithStats[];
  orgReceipts: Receipt[];
  selectedEmployeeId: string | null;
  currencyFilter: string | null;
  loading: boolean;
  error: string | null;

  fetchAll: (orgId: string) => Promise<void>;
  selectEmployee: (id: string | null) => void;
  setCurrencyFilter: (currency: string | null) => void;
}

export const useManagerStore = create<ManagerStore>((set) => ({
  orgStats: null,
  employees: [],
  orgReceipts: [],
  selectedEmployeeId: null,
  currencyFilter: null,
  loading: false,
  error: null,

  fetchAll: async (orgId) => {
    set({ loading: true, error: null });
    try {
      const [orgStats, employees, orgReceipts] = await Promise.all([
        fetchOrgStats(orgId),
        fetchEmployees(orgId),
        fetchOrgReceipts(orgId),
      ]);
      set({ orgStats, employees, orgReceipts, loading: false });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "Failed to load", loading: false });
    }
  },

  selectEmployee: (id) => set({ selectedEmployeeId: id }),

  setCurrencyFilter: (currency) => set({ currencyFilter: currency }),
}));
