"use client";

import { useEffect, useState, useCallback } from "react";
import { FileSpreadsheet } from "lucide-react";
import { useDashboardStore } from "@/lib/stores/dashboard-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useLocale } from "@/lib/i18n/use-locale";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Toast } from "@/components/ui/toast";
import { StatsBar } from "@/components/dashboard/stats-bar";
import { ChartsSection } from "@/components/dashboard/charts-section";
import { FilterBar } from "@/components/dashboard/filter-bar";
import { ReceiptCard } from "@/components/dashboard/receipt-card";
import { PaginationBar } from "@/components/dashboard/pagination-bar";
import { ImageViewerModal } from "@/components/dashboard/image-viewer-modal";
import { ReceiptEditModal } from "@/components/dashboard/receipt-edit-modal";
import { deleteReceipt } from "@/lib/services/dashboard-service";
import { exportToExcel } from "@/lib/services/export-service";
import type { Receipt } from "@/lib/types";
import type { Locale } from "@/lib/i18n";

export default function DashboardPage() {
  const { t, locale } = useLocale();
  const user = useAuthStore((s) => s.user);
  const loading = useDashboardStore((s) => s.loading);
  const error = useDashboardStore((s) => s.error);
  const filteredReceipts = useDashboardStore((s) => s.filteredReceipts);
  const allReceipts = useDashboardStore((s) => s.allReceipts);
  const fetchData = useDashboardStore((s) => s.fetchData);

  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [editingReceipt, setEditingReceipt] = useState<Receipt | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchData(user.id);
    }
  }, [user?.id, fetchData]);

  const handleDelete = useCallback(
    async (id: string) => {
      if (!confirm(t("confirmDelete"))) return;
      try {
        await deleteReceipt(id);
        if (user?.id) fetchData(user.id);
        setToast({ message: t("receiptDeleted"), type: "success" });
      } catch {
        setToast({ message: t("errorDelete"), type: "error" });
      }
    },
    [user?.id, fetchData, t]
  );

  const handleEditSaved = useCallback(() => {
    setEditingReceipt(null);
    if (user?.id) fetchData(user.id);
    setToast({ message: t("editSuccess"), type: "success" });
  }, [user?.id, fetchData, t]);

  const handleExport = useCallback(async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await exportToExcel(allReceipts, locale as Locale);
      setToast({ message: t("exportSuccess"), type: "success" });
    } catch {
      setToast({ message: t("exportError"), type: "error" });
    } finally {
      setExporting(false);
    }
  }, [allReceipts, locale, exporting, t]);

  if (loading && allReceipts.length === 0) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <LoadingSkeleton className="h-10 w-48" />
        <div className="grid grid-cols-3 gap-3">
          <LoadingSkeleton className="h-20" />
          <LoadingSkeleton className="h-20" />
          <LoadingSkeleton className="h-20" />
        </div>
        <LoadingSkeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="title-page">{t("dashboard")}</h1>
        <ThemeToggle />
      </div>

      {/* Stats */}
      <StatsBar />

      {/* Charts */}
      <ChartsSection />

      {/* Filters */}
      <FilterBar />

      {/* Receipt list */}
      <div className="space-y-3">
        {filteredReceipts.length === 0 ? (
          <div className="glass-card p-8 text-center text-text-light-light dark:text-text-light-dark">
            {t("noReceipts")}
          </div>
        ) : (
          filteredReceipts.map((receipt) => (
            <ReceiptCard
              key={receipt.id}
              receipt={receipt}
              onEdit={() => setEditingReceipt(receipt)}
              onDelete={() => handleDelete(receipt.id)}
              onViewImage={() => receipt.image_url && setViewingImage(receipt.image_url)}
            />
          ))
        )}
      </div>

      {/* Pagination */}
      <PaginationBar />

      {/* Excel export FAB */}
      <button
        onClick={handleExport}
        disabled={exporting || allReceipts.length === 0}
        className="fixed bottom-24 md:bottom-8 right-6 z-30
                   flex items-center gap-2 px-5 h-12 rounded-full
                   bg-export-green text-white font-semibold text-sm
                   shadow-[0_4px_16px_rgba(34,139,34,0.3)]
                   hover:shadow-[0_6px_20px_rgba(34,139,34,0.4)]
                   transition-shadow disabled:opacity-50"
      >
        {exporting ? (
          <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <FileSpreadsheet className="w-5 h-5" />
        )}
        <span>Excel</span>
      </button>

      {/* Edit modal */}
      {editingReceipt && (
        <ReceiptEditModal
          receipt={editingReceipt}
          onClose={() => setEditingReceipt(null)}
          onSaved={handleEditSaved}
        />
      )}

      {/* Image viewer modal */}
      {viewingImage && (
        <ImageViewerModal
          imagePath={viewingImage}
          onClose={() => setViewingImage(null)}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast(null)}
        />
      )}

      {/* Error display */}
      {error && (
        <Toast message={error} type="error" onDismiss={() => {}} />
      )}
    </div>
  );
}
