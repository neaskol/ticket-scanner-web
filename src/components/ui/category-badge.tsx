import {
  ShoppingCart, Car, Gamepad2, HeartPulse, Home,
  ShoppingBag, UtensilsCrossed, Briefcase, HelpCircle,
} from "lucide-react";
import { CATEGORY_COLORS } from "@/lib/types";

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  alimentation: ShoppingCart,
  transport: Car,
  loisirs: Gamepad2,
  sante: HeartPulse,
  logement: Home,
  shopping: ShoppingBag,
  restaurant: UtensilsCrossed,
  services: Briefcase,
  autre: HelpCircle,
};

interface CategoryBadgeProps {
  category: string;
  size?: number;
}

export function CategoryBadge({ category, size = 42 }: CategoryBadgeProps) {
  const Icon = CATEGORY_ICONS[category] ?? HelpCircle;
  const color = CATEGORY_COLORS[category] ?? "#9E9E9E";

  return (
    <div
      className="rounded-full flex items-center justify-center shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: `${color}20`,
      }}
    >
      <Icon
        className="w-1/2 h-1/2"
        style={{ color }}
      />
    </div>
  );
}
