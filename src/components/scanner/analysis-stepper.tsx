"use client";

import { useScannerStore } from "@/lib/stores/scanner-store";
import { useLocale } from "@/lib/i18n/use-locale";

const STEPS = [
  "scannerStepCapture",
  "scannerStepOCR",
  "scannerStepExtraction",
  "scannerStepValidation",
];

export function AnalysisStepper() {
  const { t } = useLocale();
  const analysisStep = useScannerStore((s) => s.analysisStep);
  const elapsedSeconds = useScannerStore((s) => s.elapsedSeconds);

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      {/* Step indicators */}
      <div className="flex items-center gap-2">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i <= analysisStep
                ? "bg-primary w-6"
                : "bg-black/10 dark:bg-white/10 w-2"
            }`}
          />
        ))}
      </div>

      {/* Spinner */}
      <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />

      {/* Current step label */}
      <p className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
        {t(STEPS[analysisStep] ?? STEPS[0])}
      </p>

      {/* Elapsed time */}
      <p className="text-xs text-text-light-light dark:text-text-light-dark">
        {elapsedSeconds}s
      </p>
    </div>
  );
}
