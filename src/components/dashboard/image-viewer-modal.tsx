"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { getSignedImageUrl } from "@/lib/services/dashboard-service";

interface ImageViewerModalProps {
  imagePath: string;
  onClose: () => void;
}

export function ImageViewerModal({ imagePath, onClose }: ImageViewerModalProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getSignedImageUrl(imagePath)
      .then(setUrl)
      .catch(() => setError(true));
  }, [imagePath]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-2xl max-h-[80vh] w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30"
        >
          <X className="w-5 h-5 text-white" />
        </button>

        {error ? (
          <div className="glass-card p-8 text-center text-error">
            Failed to load image
          </div>
        ) : url ? (
          <img
            src={url}
            alt="Receipt"
            className="w-full h-full object-contain rounded-2xl"
          />
        ) : (
          <div className="glass-card p-8 flex items-center justify-center">
            <span className="inline-block w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
}
