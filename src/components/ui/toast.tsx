"use client";

import { useEffect, useState } from "react";
import { CheckCircle, XCircle, X } from "lucide-react";

interface ToastProps {
  message: string;
  type: "success" | "error";
  onDismiss: () => void;
  duration?: number;
}

export function Toast({ message, type, onDismiss, duration = 3000 }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 300);
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  const Icon = type === "success" ? CheckCircle : XCircle;
  const color = type === "success" ? "text-success" : "text-error";
  const bg = type === "success" ? "bg-success/10" : "bg-error/10";

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50
                  flex items-center gap-3 px-5 py-3.5
                  glass-card ${bg}
                  transition-all duration-300
                  ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
    >
      <Icon className={`w-5 h-5 ${color} shrink-0`} />
      <span className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
        {message}
      </span>
      <button onClick={onDismiss} className="ml-2 opacity-50 hover:opacity-100">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
