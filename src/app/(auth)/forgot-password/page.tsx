"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, KeyRound } from "lucide-react";
import { resetPassword } from "@/lib/services/auth-service";
import { RateLimits } from "@/lib/utils/rate-limiter";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useLocale } from "@/lib/i18n/use-locale";

export default function ForgotPasswordPage() {
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const limit = RateLimits.passwordReset();
    if (!limit.allowed) {
      const secs = Math.ceil(limit.retryAfterMs / 1000);
      setError(`Too many attempts. Try again in ${secs}s.`);
      return;
    }

    setLoading(true);

    const { error: authError } = await resetPassword(email);
    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  return (
    <div className="glass-card overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-6 pb-2">
        <div className="flex items-center justify-between mb-3">
          <Link href="/login" className="w-8 h-8 rounded-full flex items-center justify-center bg-white/60 dark:bg-white/10">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <ThemeToggle />
        </div>
        <h1 className="title-page text-center">{t("forgotPasswordTitle")}</h1>
        <div className="flex items-center justify-center gap-1 mt-1">
          <KeyRound className="w-[11px] h-[11px] text-primary" />
          <span className="text-[9px] font-bold tracking-[2px] text-primary-dark">PASSWORD RESET</span>
        </div>
      </div>

      {/* Form */}
      <div className="px-6 py-4">
        {success ? (
          <div className="text-center space-y-3 py-4">
            <Mail className="w-10 h-10 text-success mx-auto" />
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
              {t("forgotPasswordSuccess")}
            </p>
            <Link href="/login" className="btn-primary inline-block px-8 leading-[50px]">
              {t("forgotPasswordBack")}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-uppercase ml-0.5">{t("forgotPasswordEmail")}</label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="input-field pl-10"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            {error && <p className="text-sm text-error dark:text-error-dark text-center">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? (
                <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                t("forgotPasswordButton")
              )}
            </button>

            <p className="text-center">
              <Link href="/login" className="text-[13px] font-semibold text-primary">
                {t("forgotPasswordBack")}
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
