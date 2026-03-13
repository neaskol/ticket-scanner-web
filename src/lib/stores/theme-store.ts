import { create } from "zustand";

type ThemeMode = "light" | "dark";

interface ThemeStore {
  mode: ThemeMode;
  toggle: () => void;
  setMode: (mode: ThemeMode) => void;
  init: () => void;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  mode: "light",
  toggle: () =>
    set((state) => {
      const next = state.mode === "light" ? "dark" : "light";
      localStorage.setItem("theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return { mode: next };
    }),
  setMode: (mode) => {
    localStorage.setItem("theme", mode);
    document.documentElement.classList.toggle("dark", mode === "dark");
    set({ mode });
  },
  init: () => {
    const saved = localStorage.getItem("theme") as ThemeMode | null;
    const mode = saved ?? "light";
    document.documentElement.classList.toggle("dark", mode === "dark");
    set({ mode });
  },
}));
