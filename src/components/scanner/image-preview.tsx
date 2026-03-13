"use client";

import { RotateCcw, RotateCw, Trash2, Zap } from "lucide-react";
import { useScannerStore } from "@/lib/stores/scanner-store";
import { useLocale } from "@/lib/i18n/use-locale";

export function ImagePreview() {
  const { t } = useLocale();
  const previewUrl = useScannerStore((s) => s.previewUrl);
  const rotation = useScannerStore((s) => s.rotation);
  const rotate = useScannerStore((s) => s.rotate);
  const analyze = useScannerStore((s) => s.analyze);
  const reset = useScannerStore((s) => s.reset);

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {/* Image */}
      <div className="relative w-full max-w-[360px] aspect-[3/4] rounded-xl overflow-hidden bg-black/5 dark:bg-white/5">
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Receipt preview"
            className="w-full h-full object-contain transition-transform duration-300"
            style={{ transform: `rotate(${rotation}deg)` }}
          />
        )}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => rotate("left")}
          className="w-10 h-10 rounded-full bg-white/80 dark:bg-white/10 flex items-center justify-center
                     border border-stone-border dark:border-white/10 hover:bg-white dark:hover:bg-white/15 transition-colors"
        >
          <RotateCcw className="w-4 h-4 text-text-secondary-light dark:text-text-secondary-dark" />
        </button>
        <button
          onClick={() => rotate("right")}
          className="w-10 h-10 rounded-full bg-white/80 dark:bg-white/10 flex items-center justify-center
                     border border-stone-border dark:border-white/10 hover:bg-white dark:hover:bg-white/15 transition-colors"
        >
          <RotateCw className="w-4 h-4 text-text-secondary-light dark:text-text-secondary-dark" />
        </button>
        <button
          onClick={reset}
          className="w-10 h-10 rounded-full bg-error/10 flex items-center justify-center
                     hover:bg-error/20 transition-colors"
        >
          <Trash2 className="w-4 h-4 text-error" />
        </button>
      </div>

      {/* Analyze button */}
      <button onClick={analyze} className="btn-primary w-full max-w-[320px] flex items-center justify-center gap-2">
        <Zap className="w-5 h-5" />
        <span>{t("analyzeReceipt")}</span>
      </button>
    </div>
  );
}
