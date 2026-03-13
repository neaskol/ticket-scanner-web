"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/lib/stores/theme-store";
import { useAuthStore } from "@/lib/stores/auth-store";

export function Providers({ children }: { children: React.ReactNode }) {
  const initTheme = useThemeStore((s) => s.init);
  const initAuth = useAuthStore((s) => s.init);

  useEffect(() => {
    initTheme();
    initAuth();
  }, [initTheme, initAuth]);

  return <>{children}</>;
}
