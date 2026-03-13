"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ScanLine, BarChart3, FileSpreadsheet, Users, Sparkles } from "lucide-react";
import { useLocale } from "@/lib/i18n/use-locale";

const SLIDES = [
  {
    icon: Sparkles,
    titleKey: "onboardingWelcomeTitle",
    descKey: "onboardingWelcomeDesc",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: ScanLine,
    titleKey: "onboardingScanTitle",
    descKey: "onboardingScanDesc",
    color: "text-success",
    bg: "bg-success/10",
  },
  {
    icon: BarChart3,
    titleKey: "onboardingDashboardTitle",
    descKey: "onboardingDashboardDesc",
    color: "text-info",
    bg: "bg-info/10",
  },
  {
    icon: FileSpreadsheet,
    titleKey: "onboardingExportTitle",
    descKey: "onboardingExportDesc",
    color: "text-export-green",
    bg: "bg-export-green/10",
  },
  {
    icon: Users,
    titleKey: "onboardingTeamTitle",
    descKey: "onboardingTeamDesc",
    color: "text-primary",
    bg: "bg-primary/10",
  },
];

export default function OnboardingPage() {
  const { t } = useLocale();
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);

  const finish = useCallback(() => {
    localStorage.setItem("hasSeenOnboarding", "true");
    router.push("/scanner");
  }, [router]);

  const next = useCallback(() => {
    if (currentSlide < SLIDES.length - 1) {
      setCurrentSlide((s) => s + 1);
    } else {
      finish();
    }
  }, [currentSlide, finish]);

  const slide = SLIDES[currentSlide];
  const Icon = slide.icon;
  const isLast = currentSlide === SLIDES.length - 1;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-md overflow-hidden">
        {/* Skip */}
        <div className="flex justify-end px-4 pt-4">
          <button onClick={finish} className="text-xs font-medium text-text-light-light dark:text-text-light-dark hover:text-primary transition-colors">
            {t("skip")}
          </button>
        </div>

        {/* Slide content */}
        <div className="px-8 py-12 flex flex-col items-center gap-6 text-center transition-all duration-300">
          <div className={`w-24 h-24 rounded-3xl ${slide.bg} flex items-center justify-center`}>
            <Icon className={`w-12 h-12 ${slide.color}`} />
          </div>
          <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
            {t(slide.titleKey)}
          </h2>
          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark max-w-[280px]">
            {t(slide.descKey)}
          </p>
        </div>

        {/* Dots + Button */}
        <div className="px-8 pb-8 flex flex-col items-center gap-6">
          {/* Dot indicators */}
          <div className="flex gap-2">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`rounded-full transition-all ${
                  i === currentSlide
                    ? "w-6 h-2 bg-primary"
                    : "w-2 h-2 bg-black/15 dark:bg-white/15"
                }`}
              />
            ))}
          </div>

          {/* Next / Get Started */}
          <button
            onClick={next}
            className={`w-full h-[50px] rounded-[14px] font-bold text-[15px] text-white transition-all ${
              isLast
                ? "bg-gradient-to-r from-primary via-primary-dark to-primary animate-shimmer bg-[length:200%_100%]"
                : "bg-gradient-to-br from-primary to-primary-dark"
            } shadow-[0_6px_16px_rgba(194,123,66,0.25)]`}
          >
            {isLast ? t("getStarted") : t("next")}
          </button>
        </div>
      </div>
    </div>
  );
}
