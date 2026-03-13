"use client";

import { create } from "zustand";
import type { VatDetail } from "@/lib/types";
import {
  processImage,
  analyzeReceipt,
  uploadImage,
  saveReceipt,
} from "@/lib/services/scanner-service";
import { RateLimits } from "@/lib/utils/rate-limiter";

export type ScannerPhase = "idle" | "preview" | "analyzing" | "results" | "saving";

interface ScannerState {
  phase: ScannerPhase;
  file: File | null;
  previewUrl: string | null;
  rotation: number;
  analysisStep: number;
  elapsedSeconds: number;
  error: string | null;

  // Result fields
  storeName: string;
  invoiceDate: string;
  totalAmount: string;
  currency: string;
  category: string;
  vatDetails: VatDetail[];
  savedReceiptId: string | null;

  // Actions
  setFile: (file: File) => void;
  rotate: (dir: "left" | "right") => void;
  analyze: () => Promise<void>;
  updateField: (key: string, value: string) => void;
  updateVatDetails: (vatDetails: VatDetail[]) => void;
  save: (userId: string) => Promise<void>;
  reset: () => void;
  clearError: () => void;
}

const initialState = {
  phase: "idle" as ScannerPhase,
  file: null,
  previewUrl: null,
  rotation: 0,
  analysisStep: 0,
  elapsedSeconds: 0,
  error: null,
  storeName: "",
  invoiceDate: "",
  totalAmount: "",
  currency: "EUR",
  category: "autre",
  vatDetails: [{ rate: "0", amount: "0.00" }],
  savedReceiptId: null,
};

export const useScannerStore = create<ScannerState>((set, get) => ({
  ...initialState,

  setFile: (file) => {
    const url = URL.createObjectURL(file);
    set({ phase: "preview", file, previewUrl: url, rotation: 0, error: null });
  },

  rotate: (dir) => {
    set((s) => ({
      rotation: dir === "right" ? (s.rotation + 90) % 360 : (s.rotation + 270) % 360,
    }));
  },

  analyze: async () => {
    const { file } = get();
    if (!file) return;

    const limit = RateLimits.scanner();
    if (!limit.allowed) {
      const secs = Math.ceil(limit.retryAfterMs / 1000);
      set({ error: `Please wait ${secs}s before scanning again.` });
      return;
    }

    set({ phase: "analyzing", analysisStep: 0, error: null, elapsedSeconds: 0 });

    // Start elapsed timer
    const startTime = Date.now();
    const timer = setInterval(() => {
      set({ elapsedSeconds: Math.floor((Date.now() - startTime) / 1000) });
    }, 1000);

    try {
      // Step 1: Process image
      set({ analysisStep: 1 });
      const base64 = await processImage(file);

      // Step 2: Send to Edge Function
      set({ analysisStep: 2 });
      const result = await analyzeReceipt(base64, file.type.includes("pdf") ? "pdf" : "image");

      // Step 3: Parse results
      set({ analysisStep: 3 });

      // Parse VAT details
      const vatDetails: VatDetail[] =
        result.vatDetails && result.vatDetails.length > 0
          ? result.vatDetails
          : [{ rate: "0", amount: "0.00" }];

      set({
        phase: "results",
        storeName: result.companyName || "",
        invoiceDate: result.invoiceDate || "",
        totalAmount: result.totalCost || "0",
        currency: result.currency || "EUR",
        category: result.category || "autre",
        vatDetails,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Analysis failed";
      set({ phase: "preview", error: message });
    } finally {
      clearInterval(timer);
    }
  },

  updateField: (key, value) => {
    set({ [key]: value } as Partial<ScannerState>);
  },

  updateVatDetails: (vatDetails) => {
    set({ vatDetails });
  },

  save: async (userId) => {
    const state = get();
    if (!state.file) return;

    set({ phase: "saving", error: null });

    try {
      // Upload image
      const imagePath = await uploadImage(userId, state.file);

      // Calculate VAT totals
      const vatAmount = state.vatDetails.reduce(
        (sum, v) => sum + (parseFloat(v.amount) || 0),
        0
      );
      const dominantVat = state.vatDetails.reduce(
        (max, v) => ((parseFloat(v.amount) || 0) > (parseFloat(max.amount) || 0) ? v : max),
        state.vatDetails[0]
      );

      // Save receipt
      const receiptId = await saveReceipt({
        user_id: userId,
        store_name: state.storeName,
        invoice_date: state.invoiceDate || null,
        total_amount: parseFloat(state.totalAmount) || 0,
        vat_amount: vatAmount,
        vat_percentage: parseFloat(dominantVat?.rate || "0"),
        currency: state.currency,
        category: state.category,
        vat_details: state.vatDetails,
        image_url: imagePath,
      });

      set({ phase: "results", savedReceiptId: receiptId });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Save failed";
      set({ phase: "results", error: message });
    }
  },

  reset: () => {
    const { previewUrl } = get();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    set({ ...initialState });
  },

  clearError: () => set({ error: null }),
}));
