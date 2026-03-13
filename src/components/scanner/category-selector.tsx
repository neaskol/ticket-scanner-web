"use client";

import {
  ShoppingCart, Bus, Gamepad2, Heart, Home,
  ShoppingBag, UtensilsCrossed, Wrench, MoreHorizontal,
} from "lucide-react";
import { CATEGORIES, CATEGORY_COLORS } from "@/lib/types";
import { useLocale } from "@/lib/i18n/use-locale";

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  alimentation: ShoppingCart,
  transport: Bus,
  loisirs: Gamepad2,
  sante: Heart,
  logement: Home,
  shopping: ShoppingBag,
  restaurant: UtensilsCrossed,
  services: Wrench,
  autre: MoreHorizontal,
};

interface CategorySelectorProps {
  value: string;
  onChange: (cat: string) => void;
}

export function CategorySelector({ value, onChange }: CategorySelectorProps) {
  const { t } = useLocale();

  return (
    <div className="grid grid-cols-3 gap-2">
      {CATEGORIES.map((cat) => {
        const Icon = CATEGORY_ICONS[cat] ?? MoreHorizontal;
        const color = CATEGORY_COLORS[cat] ?? "#9E9E9E";
        const active = value === cat;

        return (
          <button
            key={cat}
            type="button"
            onClick={() => onChange(cat)}
            className={`flex flex-col items-center gap-1.5 py-2.5 rounded-xl border transition-all
              ${active
                ? "border-primary bg-primary/10"
                : "border-transparent bg-white/50 dark:bg-white/[0.04] hover:bg-white/80 dark:hover:bg-white/[0.08]"
              }`}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${color}20` }}
            >
              <Icon className="w-4 h-4" style={{ color }} />
            </div>
            <span className="text-[10px] font-medium text-text-secondary-light dark:text-text-secondary-dark capitalize">
              {t(`category_${cat}`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
