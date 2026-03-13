"use client";

import { Plus, Trash2 } from "lucide-react";
import type { VatDetail } from "@/lib/types";
import { useLocale } from "@/lib/i18n/use-locale";

interface VatDetailsEditorProps {
  vatDetails: VatDetail[];
  onChange: (vatDetails: VatDetail[]) => void;
}

export function VatDetailsEditor({ vatDetails, onChange }: VatDetailsEditorProps) {
  const { t } = useLocale();

  function updateRate(index: number, rate: string) {
    const updated = [...vatDetails];
    updated[index] = { ...updated[index], rate };
    onChange(updated);
  }

  function updateAmount(index: number, amount: string) {
    const updated = [...vatDetails];
    updated[index] = { ...updated[index], amount };
    onChange(updated);
  }

  function addRow() {
    onChange([...vatDetails, { rate: "0", amount: "0.00" }]);
  }

  function removeRow(index: number) {
    if (vatDetails.length <= 1) return;
    onChange(vatDetails.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-2">
      <label className="label-uppercase ml-0.5">{t("vatDetails")}</label>
      {vatDetails.map((vat, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="flex-1">
            <input
              type="text"
              value={vat.rate}
              onChange={(e) => updateRate(i, e.target.value)}
              placeholder={t("vatRate")}
              className="input-field text-center text-sm"
            />
          </div>
          <span className="text-xs text-text-light-light dark:text-text-light-dark">%</span>
          <div className="flex-1">
            <input
              type="text"
              value={vat.amount}
              onChange={(e) => updateAmount(i, e.target.value)}
              placeholder={t("vatAmount")}
              className="input-field text-center text-sm"
            />
          </div>
          {vatDetails.length > 1 && (
            <button
              type="button"
              onClick={() => removeRow(i)}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-error/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5 text-error" />
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={addRow}
        className="flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-dark transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        {t("addVatRow")}
      </button>
    </div>
  );
}
