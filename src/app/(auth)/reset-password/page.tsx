"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Eye, EyeOff, KeyRound } from "lucide-react";
import { updatePassword } from "@/lib/services/auth-service";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { PasswordStrengthBar } from "@/components/ui/password-strength-bar";
import { useLocale } from "@/lib/i18n/use-locale";

export default function ResetPasswordPage() {
  const { t } = useLocale();
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError(t("profilePasswordMismatch"));
      return;
    }
    if (newPassword.length < 6) {
      setError(t("validationPasswordMinLength"));
      return;
    }

    setLoading(true);
    const { error: authError } = await updatePassword(newPassword);
    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="glass-card p-8 text-center space-y-4">
        <KeyRound className="w-12 h-12 text-success mx-auto" />
        <h2 className="title-page">{t("resetPasswordTitle")}</h2>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
          {t("resetPasswordSuccess")}
        </p>
        <Link href="/login" className="btn-primary inline-block px-8 leading-[50px]">
          {t("loginButton")}
        </Link>
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-6 pb-2">
        <div className="flex justify-end mb-3">
          <ThemeToggle />
        </div>
        <h1 className="title-page text-center">{t("resetPasswordTitle")}</h1>
        <div className="flex items-center justify-center gap-1 mt-1">
          <KeyRound className="w-[11px] h-[11px] text-primary" />
          <span className="text-[9px] font-bold tracking-[2px] text-primary-dark">{t("newPasswordBadge")}</span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
        <div>
          <label className="label-uppercase ml-0.5">{t("resetPasswordNew")}</label>
          <div className="relative mt-1.5">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
            <input
              type={showPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              className="input-field pl-10 pr-10"
              placeholder="••••••••"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2">
              {showPassword ? <Eye className="w-[18px] h-[18px] text-stone-muted" /> : <EyeOff className="w-[18px] h-[18px] text-stone-muted" />}
            </button>
          </div>
          <PasswordStrengthBar password={newPassword} />
        </div>

        <div>
          <label className="label-uppercase ml-0.5">{t("resetPasswordConfirm")}</label>
          <div className="relative mt-1.5">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              className="input-field pl-10"
              placeholder="••••••••"
            />
          </div>
        </div>

        {error && <p className="text-sm text-error dark:text-error-dark text-center">{error}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? (
            <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            t("resetPasswordButton")
          )}
        </button>
      </form>
    </div>
  );
}
