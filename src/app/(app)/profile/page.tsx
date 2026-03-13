"use client";

import { useState, useEffect, useCallback } from "react";
import { User, Mail, Lock, LogOut, Copy, Check, Globe, DollarSign } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useLocale } from "@/lib/i18n/use-locale";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { PasswordStrengthBar } from "@/components/ui/password-strength-bar";
import { Toast } from "@/components/ui/toast";
import { updateProfile, updatePassword, getUserStats, signOut } from "@/lib/services/auth-service";
import { CURRENCIES } from "@/lib/types";
import type { Locale } from "@/lib/i18n";

const LANG_OPTIONS = [
  { code: "fr", label: "Francais", flag: "🇫🇷" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "es", label: "Espanol", flag: "🇪🇸" },
];

export default function ProfilePage() {
  const { t, locale, setLocale } = useLocale();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);

  const [stats, setStats] = useState({ totalReceipts: 0, todayReceipts: 0, monthAmount: 0, totalAmount: 0 });
  const [fullName, setFullName] = useState(user?.profile?.full_name ?? "");
  const [selectedLang, setSelectedLang] = useState(locale);
  const [selectedCurrency, setSelectedCurrency] = useState(user?.profile?.default_currency ?? "EUR");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const profile = user?.profile;
  const isManager = profile?.role === "manager" || profile?.role === "super_admin";

  useEffect(() => {
    if (user?.id) {
      getUserStats(user.id).then(setStats).catch(() => {});
    }
  }, [user?.id]);

  const initials = profile?.full_name
    ? profile.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  const handleSaveInfo = useCallback(async () => {
    if (!user?.id) return;
    setSaving(true);
    const { error } = await updateProfile(user.id, { full_name: fullName.trim() });
    if (error) {
      setToast({ message: error.message, type: "error" });
    } else {
      await refreshProfile();
      setToast({ message: t("profileSaved"), type: "success" });
    }
    setSaving(false);
  }, [user?.id, fullName, refreshProfile, t]);

  const handleSavePrefs = useCallback(async () => {
    if (!user?.id) return;
    setSaving(true);
    setLocale(selectedLang as Locale);
    const { error } = await updateProfile(user.id, {
      default_currency: selectedCurrency,
      default_language: selectedLang,
    });
    if (error) {
      setToast({ message: error.message, type: "error" });
    } else {
      await refreshProfile();
      setToast({ message: t("profileSaved"), type: "success" });
    }
    setSaving(false);
  }, [user?.id, selectedLang, selectedCurrency, refreshProfile, setLocale, t]);

  const handleChangePassword = useCallback(async () => {
    if (newPassword !== confirmPassword) {
      setToast({ message: t("profilePasswordMismatch"), type: "error" });
      return;
    }
    if (newPassword.length < 6) {
      setToast({ message: t("validationPasswordMinLength"), type: "error" });
      return;
    }
    setSaving(true);
    const { error } = await updatePassword(newPassword);
    if (error) {
      setToast({ message: error.message, type: "error" });
    } else {
      setNewPassword("");
      setConfirmPassword("");
      setToast({ message: t("profilePasswordChanged"), type: "success" });
    }
    setSaving(false);
  }, [newPassword, confirmPassword, t]);

  const handleLogout = useCallback(async () => {
    await signOut();
    router.push("/login");
  }, [router]);

  const [inviteCode, setInviteCode] = useState<string | null>(null);

  useEffect(() => {
    if (isManager && profile?.organization_id) {
      const supabase = (async () => {
        const { createClient } = await import("@/lib/supabase/client");
        const client = createClient();
        const { data } = await client
          .from("organizations")
          .select("invite_code")
          .eq("id", profile.organization_id!)
          .maybeSingle();
        if (data?.invite_code) setInviteCode(data.invite_code);
      })();
    }
  }, [isManager, profile?.organization_id]);

  const handleCopyInvite = useCallback(async () => {
    if (!inviteCode) return;
    await navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [inviteCode]);

  return (
    <div className="max-w-lg mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="title-page">{t("profile")}</h1>
        <ThemeToggle />
      </div>

      {/* Avatar + Info */}
      <div className="glass-card p-6 flex flex-col items-center gap-3">
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
          <span className="text-2xl font-bold text-primary">{initials}</span>
        </div>
        <h2 className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark">
          {profile?.full_name ?? "User"}
        </h2>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">{user?.email}</p>
        <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-[1px] uppercase bg-primary/10 text-primary">
          {profile?.role ?? "user"}
        </span>
        <p className="text-xs text-text-light-light dark:text-text-light-dark">
          {t("memberSince")} {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : "—"}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: t("statsTotal"), value: String(stats.totalReceipts) },
          { label: t("statsToday"), value: String(stats.todayReceipts) },
          { label: t("statsMonth"), value: `${stats.monthAmount.toFixed(2)} €` },
          { label: t("statsTotalAmount"), value: `${stats.totalAmount.toFixed(2)} €` },
        ].map((s) => (
          <div key={s.label} className="glass-card p-4 text-center">
            <p className="text-[10px] font-bold tracking-[1px] uppercase text-text-light-light dark:text-text-light-dark">
              {s.label}
            </p>
            <p className="text-lg font-bold text-text-primary-light dark:text-text-primary-dark mt-1">
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Personal info */}
      <div className="glass-card p-5 space-y-3">
        <h3 className="label-uppercase">{t("personalInfo")}</h3>
        <div>
          <label className="text-xs text-text-light-light dark:text-text-light-dark">{t("fullName")}</label>
          <div className="relative mt-1">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-muted" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="input-field pl-9"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-text-light-light dark:text-text-light-dark">{t("email")}</label>
          <div className="relative mt-1">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-muted" />
            <input type="email" value={user?.email ?? ""} disabled className="input-field pl-9 opacity-50" />
          </div>
        </div>
        <button onClick={handleSaveInfo} disabled={saving} className="btn-primary w-full">
          {t("save")}
        </button>
      </div>

      {/* Preferences */}
      <div className="glass-card p-5 space-y-3">
        <h3 className="label-uppercase">{t("preferences")}</h3>
        <div>
          <label className="text-xs text-text-light-light dark:text-text-light-dark">{t("language")}</label>
          <div className="relative mt-1">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-muted" />
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value as Locale)}
              className="input-field pl-9"
            >
              {LANG_OPTIONS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs text-text-light-light dark:text-text-light-dark">{t("currency")}</label>
          <div className="relative mt-1">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-muted" />
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="input-field pl-9"
            >
              {Object.entries(CURRENCIES).map(([code, symbol]) => (
                <option key={code} value={code}>
                  {code} ({symbol})
                </option>
              ))}
            </select>
          </div>
        </div>
        <button onClick={handleSavePrefs} disabled={saving} className="btn-primary w-full">
          {t("save")}
        </button>
      </div>

      {/* Security */}
      <div className="glass-card p-5 space-y-3">
        <h3 className="label-uppercase">{t("security")}</h3>
        <div>
          <label className="text-xs text-text-light-light dark:text-text-light-dark">{t("resetPasswordNew")}</label>
          <div className="relative mt-1">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-muted" />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-field pl-9"
              placeholder="••••••••"
            />
          </div>
          <PasswordStrengthBar password={newPassword} />
        </div>
        <div>
          <label className="text-xs text-text-light-light dark:text-text-light-dark">{t("resetPasswordConfirm")}</label>
          <div className="relative mt-1">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-muted" />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-field pl-9"
              placeholder="••••••••"
            />
          </div>
        </div>
        <button onClick={handleChangePassword} disabled={saving || !newPassword} className="btn-secondary w-full">
          {t("changePassword")}
        </button>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full h-[50px] rounded-[14px] border border-error/30 text-error font-semibold flex items-center justify-center gap-2
                   hover:bg-error/5 transition-colors"
      >
        <LogOut className="w-5 h-5" />
        {t("logout")}
      </button>

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
    </div>
  );
}
