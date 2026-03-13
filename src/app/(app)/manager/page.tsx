"use client";

import { useEffect, useState, useCallback } from "react";
import { Users, Receipt, TrendingUp, UserMinus, Copy, Check, RefreshCw } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import { useManagerStore } from "@/lib/stores/manager-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useLocale } from "@/lib/i18n/use-locale";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Toast } from "@/components/ui/toast";
import { ReceiptCard } from "@/components/dashboard/receipt-card";
import { ImageViewerModal } from "@/components/dashboard/image-viewer-modal";
import { updateEmployeeRole, removeFromOrg, regenerateInviteCode } from "@/lib/services/manager-service";
import { CURRENCIES } from "@/lib/types";

export default function ManagerPage() {
  const { t } = useLocale();
  const user = useAuthStore((s) => s.user);
  const orgStats = useManagerStore((s) => s.orgStats);
  const employees = useManagerStore((s) => s.employees);
  const orgReceipts = useManagerStore((s) => s.orgReceipts);
  const loading = useManagerStore((s) => s.loading);
  const fetchAll = useManagerStore((s) => s.fetchAll);
  const selectedEmployeeId = useManagerStore((s) => s.selectedEmployeeId);
  const selectEmployee = useManagerStore((s) => s.selectEmployee);

  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [copied, setCopied] = useState(false);

  const orgId = user?.profile?.organization_id;

  useEffect(() => {
    if (orgId) fetchAll(orgId);
  }, [orgId, fetchAll]);

  const handleRoleToggle = useCallback(async (empId: string, currentRole: string) => {
    const newRole = currentRole === "manager" ? "user" : "manager";
    try {
      await updateEmployeeRole(empId, newRole);
      if (orgId) fetchAll(orgId);
      setToast({ message: t("roleUpdated"), type: "success" });
    } catch {
      setToast({ message: t("errorGeneric"), type: "error" });
    }
  }, [orgId, fetchAll, t]);

  const handleRemove = useCallback(async (empId: string) => {
    if (!confirm(t("confirmRemoveEmployee"))) return;
    try {
      await removeFromOrg(empId);
      if (orgId) fetchAll(orgId);
      setToast({ message: t("employeeRemoved"), type: "success" });
    } catch {
      setToast({ message: t("errorGeneric"), type: "error" });
    }
  }, [orgId, fetchAll, t]);

  const handleRegenerateCode = useCallback(async () => {
    try {
      await regenerateInviteCode();
      if (orgId) fetchAll(orgId);
      setToast({ message: t("inviteCodeRegenerated"), type: "success" });
    } catch {
      setToast({ message: t("errorGeneric"), type: "error" });
    }
  }, [orgId, fetchAll, t]);

  const formatSpending = (amounts: Record<string, number>) =>
    Object.entries(amounts)
      .filter(([, v]) => v > 0)
      .map(([code, val]) => `${val.toFixed(2)} ${CURRENCIES[code] ?? code}`)
      .join(" / ") || "0.00 €";

  // Filter receipts by selected employee
  const displayReceipts = selectedEmployeeId
    ? orgReceipts.filter((r) => r.user_id === selectedEmployeeId)
    : orgReceipts;

  // Chart data: top 10 employees by spending
  const chartData = employees
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 10)
    .map((e) => ({ name: e.name.split(" ")[0], amount: Math.round(e.totalSpent * 100) / 100 }));

  if (loading && !orgStats) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <LoadingSkeleton className="h-10 w-56" />
        <div className="grid grid-cols-2 gap-3">
          <LoadingSkeleton className="h-20" />
          <LoadingSkeleton className="h-20" />
          <LoadingSkeleton className="h-20" />
          <LoadingSkeleton className="h-20" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="title-page">{t("managerDashboard")}</h1>
        <ThemeToggle />
      </div>

      {/* Stat cards */}
      {orgStats && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: t("teamSize"), value: String(orgStats.employeeCount), icon: Users, color: "text-primary", bg: "bg-primary/10" },
            { label: t("statsTotal"), value: String(orgStats.totalReceipts), icon: Receipt, color: "text-success", bg: "bg-success/10" },
            { label: t("statsTotalAmount"), value: formatSpending(orgStats.totalSpending), icon: TrendingUp, color: "text-info", bg: "bg-info/10" },
            { label: t("statsMonth"), value: formatSpending(orgStats.monthSpending), icon: TrendingUp, color: "text-warning", bg: "bg-warning/10" },
          ].map((card) => (
            <div key={card.label} className="glass-card p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center shrink-0`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-[1px] uppercase text-text-light-light dark:text-text-light-dark">
                  {card.label}
                </p>
                <p className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark truncate">
                  {card.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Employee spending chart */}
      {chartData.length > 0 && (
        <div className="glass-card p-4">
          <h3 className="label-uppercase mb-3">{t("employeeSpending")}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={60} />
              <Tooltip />
              <Bar dataKey="amount" fill="#C27B42" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Employee list */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="label-uppercase">{t("employees")}</h3>
          {selectedEmployeeId && (
            <button onClick={() => selectEmployee(null)} className="text-xs text-primary font-medium">
              {t("showAll")}
            </button>
          )}
        </div>
        {employees.map((emp) => (
          <div
            key={emp.id}
            className={`glass-card p-4 flex items-center gap-3 cursor-pointer transition-colors ${
              selectedEmployeeId === emp.id ? "ring-1 ring-primary" : ""
            }`}
            onClick={() => selectEmployee(selectedEmployeeId === emp.id ? null : emp.id)}
          >
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <span className="text-sm font-bold text-primary">
                {emp.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark truncate">
                {emp.name}
              </p>
              <p className="text-xs text-text-light-light dark:text-text-light-dark">
                {emp.receiptCount} {t("receipts")} · {emp.totalSpent.toFixed(2)} {CURRENCIES[emp.currency] ?? emp.currency}
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-[1px] uppercase bg-primary/10 text-primary">
              {emp.role}
            </span>
            {emp.id !== user?.id && (
              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => handleRoleToggle(emp.id, emp.role)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-primary/10"
                  title={emp.role === "manager" ? t("demoteToUser") : t("promoteToManager")}
                >
                  <Users className="w-3.5 h-3.5 text-primary" />
                </button>
                <button
                  onClick={() => handleRemove(emp.id)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-error/10"
                >
                  <UserMinus className="w-3.5 h-3.5 text-error" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Org receipts */}
      <div className="space-y-3">
        <h3 className="label-uppercase">{t("organizationReceipts")}</h3>
        {displayReceipts.length === 0 ? (
          <div className="glass-card p-6 text-center text-text-light-light dark:text-text-light-dark">
            {t("noReceipts")}
          </div>
        ) : (
          displayReceipts.slice(0, 20).map((receipt) => (
            <ReceiptCard
              key={receipt.id}
              receipt={receipt}
              onEdit={() => {}}
              onDelete={() => {}}
              onViewImage={() => receipt.image_url && setViewingImage(receipt.image_url)}
            />
          ))
        )}
      </div>

      {/* Image viewer */}
      {viewingImage && (
        <ImageViewerModal imagePath={viewingImage} onClose={() => setViewingImage(null)} />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
    </div>
  );
}
