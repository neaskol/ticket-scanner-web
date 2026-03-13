"use client";

import { Sun, Moon } from "lucide-react";
import { useThemeStore } from "@/lib/stores/theme-store";

export function ThemeToggle() {
  const { mode, toggle } = useThemeStore();

  return (
    <button
      onClick={toggle}
      className="w-8 h-8 rounded-full flex items-center justify-center
                 bg-white/60 dark:bg-white/10
                 border border-black/[0.08] dark:border-white/[0.07]
                 hover:bg-white/80 dark:hover:bg-white/15
                 transition-colors duration-200"
      aria-label="Toggle theme"
    >
      {mode === "light" ? (
        <Moon className="w-4 h-4 text-text-primary-light" />
      ) : (
        <Sun className="w-4 h-4 text-text-primary-dark" />
      )}
    </button>
  );
}
