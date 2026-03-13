"use client";

import { Store, Calendar, DollarSign, Save, RotateCcw, BarChart3 } from "lucide-react";
import { useScannerStore } from "@/lib/stores/scanner-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useLocale } from "@/lib/i18n/use-locale";
import { CategorySelector } from "./category-selector";
import { VatDetailsEditor } from "./vat-details-editor";
import { CURRENCIES } from "@/lib/types";
import Link from "next/link";

export function ReceiptResults() {
  const { t } = useLocale();
  const user = useAuthStore((s) => s.user);
  const phase = useScannerStore((s) => s.phase);
  const storeName = useScannerStore((s) => s.storeName);
  const invoiceDate = useScannerStore((s) => s.invoiceDate);
  const totalAmount = useScannerStore((s) => s.totalAmount);
  const currency = useScannerStore((s) => s.currency);
  const category = useScannerStore((s) => s.category);
  const vatDetails = useScannerStore((s) => s.vatDetails);
  const savedReceiptId = useScannerStore((s) => s.savedReceiptId);
  const updateField = useScannerStore((s) => s.updateField);
  const updateVatDetails = useScannerStore((s) => s.updateVatDetails);
  const save = useScannerStore((s) => s.save);
  const reset = useScannerStore((s) => s.reset);

  const isSaving = phase === "saving";

  async function handleSave() {
    if (!user) return;
    await save(user.id);
  }

  // Post-save view
  if (savedReceiptId) {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
          <Save className="w-8 h-8 text-success" />
        </div>
        <h3 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark">
          {t("receiptSaved")}
        </h3>
        <div className="flex gap-3 w-full max-w-[320px]">
          <button onClick={reset} className="btn-secondary flex-1 flex items-center justify-center gap-2">
            <RotateCcw className="w-4 h-4" />
            <span>{t("btnNewScan")}</span>
          </button>
          <Link href="/dashboard" className="btn-primary flex-1 flex items-center justify-center gap-2">
            <BarChart3 className="w-4 h-4" />
            <span>{t("dashboard")}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 py-4">
      {/* Store name */}
      <div>
        <label className="label-uppercase ml-0.5">{t("storeName")}</label>
        <div className="relative mt-1.5">
          <Store className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted" />
          <input
            type="text"
            value={storeName}
            onChange={(e) => updateField("storeName", e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Date */}
      <div>
        <label className="label-uppercase ml-0.5">{t("date")}</label>
        <div className="relative mt-1.5">
          <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted" />
          <input
            type="date"
            value={invoiceDate}
            onChange={(e) => updateField("invoiceDate", e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Total + Currency */}
      <div className="flex gap-3">
        <div className="flex-1">
          <label className="label-uppercase ml-0.5">{t("totalAmount")}</label>
          <div className="relative mt-1.5">
            <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted" />
            <input
              type="number"
              step="0.01"
              value={totalAmount}
              onChange={(e) => updateField("totalAmount", e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>
        <div className="w-24">
          <label className="label-uppercase ml-0.5">{t("currency")}</label>
          <select
            value={currency}
            onChange={(e) => updateField("currency", e.target.value)}
            className="input-field mt-1.5"
          >
            {Object.entries(CURRENCIES).map(([code, symbol]) => (
              <option key={code} value={code}>
                {code} {symbol}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* VAT Details */}
      <VatDetailsEditor vatDetails={vatDetails} onChange={updateVatDetails} />

      {/* Category */}
      <div>
        <label className="label-uppercase ml-0.5 mb-2 block">{t("category")}</label>
        <CategorySelector value={category} onChange={(cat) => updateField("category", cat)} />
      </div>

      {/* Save button */}
      <button
        onClick={handleSave}
        disabled={isSaving}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        {isSaving ? (
          <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            <Save className="w-5 h-5" />
            <span>{t("saveReceipt")}</span>
          </>
        )}
      </button>
    </div>
  );
}
