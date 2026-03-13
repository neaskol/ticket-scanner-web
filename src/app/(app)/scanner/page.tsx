"use client";

import { useScannerStore } from "@/lib/stores/scanner-store";
import { useLocale } from "@/lib/i18n/use-locale";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CaptureButtons } from "@/components/scanner/capture-buttons";
import { ImagePreview } from "@/components/scanner/image-preview";
import { AnalysisStepper } from "@/components/scanner/analysis-stepper";
import { ReceiptResults } from "@/components/scanner/receipt-results";
import { Toast } from "@/components/ui/toast";
import { ArrowLeft } from "lucide-react";

const STEP_INDEX: Record<string, number> = {
  idle: 0,
  preview: 1,
  analyzing: 2,
  results: 3,
  saving: 3,
};

export default function ScannerPage() {
  const { t } = useLocale();
  const phase = useScannerStore((s) => s.phase);
  const error = useScannerStore((s) => s.error);
  const reset = useScannerStore((s) => s.reset);
  const clearError = useScannerStore((s) => s.clearError);

  const stepIndex = STEP_INDEX[phase] ?? 0;

  return (
    <div className="max-w-[500px] mx-auto">
      <div className="glass-card overflow-hidden">
        {/* Header */}
        <div className="px-4 pt-5 pb-2">
          <div className="flex items-center justify-between mb-3">
            {phase !== "idle" ? (
              <button
                onClick={reset}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/[0.04] dark:hover:bg-white/[0.04] transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-text-secondary-light dark:text-text-secondary-dark" />
              </button>
            ) : (
              <div className="w-8" />
            )}
            <h1 className="title-page text-center">{t("btnNewScanShort")}</h1>
            <ThemeToggle />
          </div>

          {/* Step indicators */}
          <div className="flex items-center justify-center gap-1.5">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i <= stepIndex
                    ? "bg-primary w-6"
                    : "bg-black/10 dark:bg-white/10 w-2"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="px-5">
          {phase === "idle" && <CaptureButtons />}
          {phase === "preview" && <ImagePreview />}
          {phase === "analyzing" && <AnalysisStepper />}
          {(phase === "results" || phase === "saving") && <ReceiptResults />}
        </div>
      </div>

      {/* Error toast */}
      {error && (
        <Toast message={error} type="error" onDismiss={clearError} />
      )}
    </div>
  );
}
