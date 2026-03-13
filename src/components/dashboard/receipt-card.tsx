"use client";

import { Calendar, Trash2, Edit, ImageIcon } from "lucide-react";
import type { Receipt } from "@/lib/types";
import { CategoryBadge } from "@/components/ui/category-badge";
import { useLocale } from "@/lib/i18n/use-locale";
import { CURRENCIES } from "@/lib/types";

interface ReceiptCardProps {
  receipt: Receipt;
  onEdit: () => void;
  onDelete: () => void;
  onViewImage: () => void;
}

export function ReceiptCard({ receipt, onEdit, onDelete, onViewImage }: ReceiptCardProps) {
  const { t } = useLocale();

  const amount = receipt.total_amount?.toFixed(2) ?? "0.00";
  const symbol = CURRENCIES[receipt.currency] ?? receipt.currency;
  const isOldDate = receipt.invoice_date
    ? new Date(receipt.invoice_date) < new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
    : false;

  return (
    <div className="glass-card p-4 flex items-start gap-3">
      {/* Category badge */}
      <CategoryBadge category={receipt.category} size={42} />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark truncate">
            {receipt.store_name}
          </h3>
          <span className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark whitespace-nowrap ml-2">
            {amount} {symbol}
          </span>
        </div>

        <div className="flex items-center gap-1.5 mt-1">
          <Calendar className="w-3 h-3 text-text-light-light dark:text-text-light-dark" />
          <span className={`text-xs ${isOldDate ? "text-warning font-medium" : "text-text-light-light dark:text-text-light-dark"}`}>
            {receipt.invoice_date ?? t("noDate")}
          </span>
        </div>

        {/* VAT details */}
        {receipt.vat_details.length > 0 && receipt.vat_details[0].rate !== "0" && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {receipt.vat_details.map((vat, i) => (
              <span
                key={i}
                className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium"
              >
                {vat.rate}% : {vat.amount} {symbol}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-1.5">
        {receipt.image_url && (
          <button onClick={onViewImage} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-black/[0.04] dark:hover:bg-white/[0.04]">
            <ImageIcon className="w-3.5 h-3.5 text-info" />
          </button>
        )}
        <button onClick={onEdit} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-black/[0.04] dark:hover:bg-white/[0.04]">
          <Edit className="w-3.5 h-3.5 text-text-light-light dark:text-text-light-dark" />
        </button>
        <button onClick={onDelete} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-error/10">
          <Trash2 className="w-3.5 h-3.5 text-error" />
        </button>
      </div>
    </div>
  );
}
