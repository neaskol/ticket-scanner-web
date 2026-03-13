"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { signIn } from "@/lib/services/auth-service";
import { useAuthStore } from "@/lib/stores/auth-store";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useLocale } from "@/lib/i18n/use-locale";

export default function LoginPage() {
  const { t } = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: authError } = await signIn(email, password);
    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/scanner");
  }

  return (
    <div className="glass-card overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-6 pb-2">
        <div className="flex justify-end mb-3">
          <ThemeToggle />
        </div>
        <h1 className="title-page text-center">{t("loginTitle")}</h1>
        <div className="flex items-center justify-center gap-1 mt-1">
          <Lock className="w-[11px] h-[11px] text-primary" />
          <span className="text-[9px] font-bold tracking-[2px] text-primary-dark">
            SECURE SESSION
          </span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
        {/* Email */}
        <div>
          <label className="label-uppercase ml-0.5">{t("loginEmail")}</label>
          <div className="relative mt-1.5">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="label-uppercase ml-0.5">{t("loginPassword")}</label>
          <div className="relative mt-1.5">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="input-field pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2"
            >
              {showPassword ? (
                <Eye className="w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
              ) : (
                <EyeOff className="w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
              )}
            </button>
          </div>
        </div>

        {/* Forgot password */}
        <div className="text-right">
          <Link
            href="/forgot-password"
            className="text-[11px] font-semibold text-primary-dark hover:underline"
          >
            {t("loginForgotPassword")}
          </Link>
        </div>

        {/* Error */}
        {error && (
          <p className="text-sm text-error dark:text-error-dark text-center">{error}</p>
        )}

        {/* Submit */}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? (
            <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            t("loginButton")
          )}
        </button>

        {/* Signup link */}
        <p className="text-center text-[13px] text-text-secondary-light dark:text-text-secondary-dark">
          {t("loginNoAccount")}{" "}
          <Link href="/signup" className="font-semibold text-primary">
            {t("loginSignupLink")}
          </Link>
        </p>
      </form>

      {/* Footer */}
      <div className="px-6 py-3 border-t border-stone-border/40 dark:border-white/5 bg-white/40 dark:bg-white/[0.03] text-center">
        <div className="flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-success/70" />
          <span className="text-[9px] font-bold tracking-[2px] text-stone-muted/80 dark:text-text-light-dark/80">
            BANK-LEVEL SECURITY
          </span>
        </div>
        <p className="text-[9px] text-stone-muted/60 dark:text-text-light-dark/50 mt-1.5 leading-relaxed">
          European SME Expense Management.
          <br />
          Protected by industry standard encryption.
        </p>
      </div>
    </div>
  );
}
