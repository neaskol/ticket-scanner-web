"use client";

import { useRef } from "react";
import { Camera, Upload } from "lucide-react";
import { useScannerStore } from "@/lib/stores/scanner-store";
import { useLocale } from "@/lib/i18n/use-locale";

export function CaptureButtons() {
  const { t } = useLocale();
  const setFile = useScannerStore((s) => s.setFile);
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setFile(file);
  }

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
        <Camera className="w-10 h-10 text-primary" />
      </div>

      <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark text-center max-w-[260px]">
        {t("scannerCaptureHint")}
      </p>

      <div className="flex gap-3 w-full max-w-[320px]">
        <button
          onClick={() => cameraRef.current?.click()}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          <Camera className="w-5 h-5" />
          <span>{t("captureFromCamera")}</span>
        </button>
        <button
          onClick={() => uploadRef.current?.click()}
          className="btn-secondary flex-1 flex items-center justify-center gap-2"
        >
          <Upload className="w-5 h-5" />
          <span>{t("importFile")}</span>
        </button>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
      />
      <input
        ref={uploadRef}
        type="file"
        accept="image/*,application/pdf"
        onChange={handleFile}
        className="hidden"
      />
    </div>
  );
}
