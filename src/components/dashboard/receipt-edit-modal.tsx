"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { Receipt, VatDetail } from "@/lib/types";
import { CATEGORIES, CURRENCIES } from "@/lib/types";
import { useLocale } from "@/lib/i18n/use-locale";
import { updateReceipt } from "@/lib/services/dashboard-service";

interface ReceiptEditModalProps {
  receipt: Receipt;
  onClose: () => void;
  onSaved: () => void;
}

export function ReceiptEditModal({ receipt, onClose, onSaved }: ReceiptEditModalProps) {
  const { t } = useLocale();
  const [storeName, setStoreName] = useState(receipt.store_name ?? "");
  const [invoiceDate, setInvoiceDate] = useState(receipt.invoice_date ?? "");
  const [totalAmount, setTotalAmount] = useState(String(receipt.total_amount ?? ""));
  const [currency, setCurrency] = useState(receipt.currency ?? "EUR");
  const [category, setCategory] = useState(receipt.category ?? "autre");
  const [vatDetails, setVatDetails] = useState<VatDetail[]>(
    receipt.vat_details?.length ? receipt.vat_details : [{ rate: "0", amount: "0.00" }]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVatChange = (index: number, field: "rate" | "amount", value: string) => {
    const updated = [...vatDetails];
    updated[index] = { ...updated[index], [field]: value };
    setVatDetails(updated);
  };

  const addVatLine = () => {
    setVatDetails([...vatDetails, { rate: "0", amount: "0.00" }]);
  };

  const removeVatLine = (index: number) => {
    if (vatDetails.length <= 1) return;
    setVatDetails(vatDetails.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const totalVat = vatDetails.reduce((sum, v) => sum + parseFloat(v.amount || "0"), 0);
      const mainRate = vatDetails.length > 0 ? parseFloat(vatDetails[0].rate || "0") : 0;

      await updateReceipt(receipt.id, {
        store_name: storeName,
        invoice_date: invoiceDate || null,
        total_amount: parseFloat(totalAmount) || null,
        currency,
        category,
        vat_details: vatDetails,
        vat_amount: totalVat || null,
        vat_percentage: mainRate || null,
      });
      onSaved();
    } catch {
      setError(t("errorGeneric"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="glass-card p-6 w-full max-w-md max-h-[85vh] overflow-y-auto space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="title-page">{t("editRow")}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Store name */}
        <div>
          <label className="label-uppercase">{t("resultCompany")}</label>
          <input
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className="input-field mt-1"
          />
        </div>

        {/* Date */}
        <div>
          <label className="label-uppercase">{t("resultDate")}</label>
          <input
            type="date"
            value={invoiceDate}
            onChange={(e) => setInvoiceDate(e.target.value)}
            className="input-field mt-1"
          />
        </div>

        {/* Total */}
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="label-uppercase">{t("resultTotal")}</label>
            <input
              type="number"
              step="0.01"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              className="input-field mt-1"
            />
          </div>
          <div className="w-24">
            <label className="label-uppercase">{t("tableCurrency")}</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="input-field mt-1"
            >
              {Object.entries(CURRENCIES).map(([code, symbol]) => (
                <option key={code} value={code}>
                  {code} ({symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="label-uppercase">{t("categoryLabel")}</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  category === cat
                    ? "bg-primary text-white"
                    : "bg-white/60 dark:bg-white/5 text-text-secondary-light dark:text-text-secondary-dark border border-stone-border/50 dark:border-white/10"
                }`}
              >
                {t(`cat${cat.charAt(0).toUpperCase() + cat.slice(1)}`)}
              </button>
            ))}
          </div>
        </div>

        {/* VAT Details */}
        <div>
          <label className="label-uppercase">{t("resultVat")}</label>
          <div className="space-y-2 mt-2">
            {vatDetails.map((vat, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  value={vat.rate}
                  onChange={(e) => handleVatChange(i, "rate", e.target.value)}
                  className="input-field w-20 text-center"
                  placeholder="%"
                />
                <span className="text-xs text-text-light-light dark:text-text-light-dark">%</span>
                <input
                  type="number"
                  step="0.01"
                  value={vat.amount}
                  onChange={(e) => handleVatChange(i, "amount", e.target.value)}
                  className="input-field flex-1"
                  placeholder={t("resultVatAmount")}
                />
                {vatDetails.length > 1 && (
                  <button
                    onClick={() => removeVatLine(i)}
                    className="text-error text-xs font-medium px-2"
                  >
                    &times;
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={addVatLine}
            className="text-xs text-primary font-medium mt-2"
          >
            + {t("addVatLine")}
          </button>
        </div>

        {/* Error */}
        {error && (
          <p className="text-sm text-error dark:text-error-dark text-center">{error}</p>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="btn-secondary flex-1">
            {t("cancel")}
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
            {saving ? (
              <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              t("save")
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
