"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, User, Mail, Lock, Eye, EyeOff, Users, Building2, UserCircle } from "lucide-react";
import { signUp } from "@/lib/services/auth-service";
import { RateLimits } from "@/lib/utils/rate-limiter";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { PasswordStrengthBar } from "@/components/ui/password-strength-bar";
import { useLocale } from "@/lib/i18n/use-locale";

type OrgChoice = "join" | "create" | "personal";

export default function SignupPage() {
  const { t } = useLocale();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [orgChoice, setOrgChoice] = useState<OrgChoice>("personal");
  const [inviteCode, setInviteCode] = useState("");
  const [orgName, setOrgName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError(t("profilePasswordMismatch"));
      return;
    }
    if (password.length < 6) {
      setError(t("validationPasswordMinLength"));
      return;
    }

    const limit = RateLimits.signup();
    if (!limit.allowed) {
      const secs = Math.ceil(limit.retryAfterMs / 1000);
      setError(`Too many attempts. Try again in ${secs}s.`);
      return;
    }

    setLoading(true);
    const { error: authError } = await signUp(email, password, fullName, {
      inviteCode: orgChoice === "join" ? inviteCode : undefined,
      orgName: orgChoice === "create" ? orgName : undefined,
      noOrg: orgChoice === "personal",
    });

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
        <Mail className="w-12 h-12 text-primary mx-auto" />
        <h2 className="title-page">{t("signupTitle")}</h2>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
          {t("authCheckEmail")}
        </p>
        <Link href="/login" className="btn-primary inline-block px-8 leading-[50px]">
          {t("signupLoginLink")}
        </Link>
      </div>
    );
  }

  const orgOptions: { key: OrgChoice; icon: React.ElementType; label: string }[] = [
    { key: "join", icon: Users, label: t("signupOrgJoin") },
    { key: "create", icon: Building2, label: t("signupOrgCreate") },
    { key: "personal", icon: UserCircle, label: t("signupOrgPersonal") },
  ];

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
        <h1 className="title-page text-center">{t("signupTitle")}</h1>
        <div className="flex items-center justify-center gap-1 mt-1">
          <User className="w-[11px] h-[11px] text-primary" />
          <span className="text-[9px] font-bold tracking-[2px] text-primary-dark">{t("newAccount")}</span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
        {/* Full Name */}
        <div>
          <label className="label-uppercase ml-0.5">{t("signupName")}</label>
          <div className="relative mt-1.5">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} className="input-field pl-10" placeholder="John Doe" />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="label-uppercase ml-0.5">{t("signupEmail")}</label>
          <div className="relative mt-1.5">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="input-field pl-10" placeholder="name@company.com" />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="label-uppercase ml-0.5">{t("signupPassword")}</label>
          <div className="relative mt-1.5">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="input-field pl-10 pr-10"
              placeholder="••••••••"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2">
              {showPassword ? <Eye className="w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" /> : <EyeOff className="w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />}
            </button>
          </div>
          <PasswordStrengthBar password={password} />
        </div>

        {/* Confirm Password */}
        <div>
          <label className="label-uppercase ml-0.5">{t("signupConfirmPassword")}</label>
          <div className="relative mt-1.5">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-stone-muted dark:text-text-light-dark" />
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} className="input-field pl-10" placeholder="••••••••" />
          </div>
        </div>

        {/* Organization choice */}
        <div>
          <label className="label-uppercase ml-0.5">{t("signupOrgChoice")}</label>
          <div className="flex gap-2 mt-2">
            {orgOptions.map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setOrgChoice(key)}
                className={`flex-1 flex flex-col items-center gap-1.5 p-3 rounded-[14px] border text-[11px] font-medium transition-all ${
                  orgChoice === key
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-stone-border/60 dark:border-white/10 text-text-secondary-light dark:text-text-secondary-dark"
                }`}
              >
                <Icon className="w-5 h-5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Conditional fields */}
        {orgChoice === "join" && (
          <div>
            <label className="label-uppercase ml-0.5">{t("signupInviteCode")}</label>
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              required
              className="input-field mt-1.5"
              placeholder={t("signupInviteCodeHint")}
            />
          </div>
        )}
        {orgChoice === "create" && (
          <div>
            <label className="label-uppercase ml-0.5">{t("signupOrgName")}</label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              required
              className="input-field mt-1.5"
              placeholder={t("signupOrgNameHint")}
            />
          </div>
        )}

        {/* Error */}
        {error && <p className="text-sm text-error dark:text-error-dark text-center">{error}</p>}

        {/* Submit */}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? (
            <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            t("signupButton")
          )}
        </button>

        {/* Login link */}
        <p className="text-center text-[13px] text-text-secondary-light dark:text-text-secondary-dark">
          {t("signupHaveAccount")}{" "}
          <Link href="/login" className="font-semibold text-primary">
            {t("signupLoginLink")}
          </Link>
        </p>
      </form>
    </div>
  );
}
