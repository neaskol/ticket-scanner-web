"use client";

import { useEffect, useState, useCallback } from "react";
import { Users, Shield, Trash2, Edit } from "lucide-react";
import { useLocale } from "@/lib/i18n/use-locale";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Toast } from "@/components/ui/toast";
import { listUsers, updateUser, deleteUser } from "@/lib/services/admin-service";
import type { AdminUser, UserRole } from "@/lib/types";

export default function AdminPage() {
  const { t } = useLocale();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [editRole, setEditRole] = useState<UserRole>("user");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listUsers();
      setUsers(data);
    } catch {
      setToast({ message: t("errorGeneric"), type: "error" });
    }
    setLoading(false);
  }, [t]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleDelete = useCallback(async (userId: string) => {
    if (!confirm(t("confirmDeleteUser"))) return;
    if (!confirm(t("confirmDeleteUserFinal"))) return;
    try {
      await deleteUser(userId);
      loadUsers();
      setToast({ message: t("userDeleted"), type: "success" });
    } catch {
      setToast({ message: t("errorGeneric"), type: "error" });
    }
  }, [loadUsers, t]);

  const handleUpdateRole = useCallback(async () => {
    if (!editingUser) return;
    try {
      await updateUser(editingUser.id, editRole);
      setEditingUser(null);
      loadUsers();
      setToast({ message: t("roleUpdated"), type: "success" });
    } catch {
      setToast({ message: t("errorGeneric"), type: "error" });
    }
  }, [editingUser, editRole, loadUsers, t]);

  const totalAdmins = users.filter((u) => u.role === "super_admin").length;

  if (loading && users.length === 0) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <LoadingSkeleton className="h-10 w-48" />
        <LoadingSkeleton className="h-20" />
        <LoadingSkeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="title-page">Admin</h1>
        <ThemeToggle />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-[1px] uppercase text-text-light-light dark:text-text-light-dark">
              {t("totalUsers")}
            </p>
            <p className="text-lg font-bold">{users.length}</p>
          </div>
        </div>
        <div className="glass-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-error/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-error" />
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-[1px] uppercase text-text-light-light dark:text-text-light-dark">
              {t("adminsLabel")}
            </p>
            <p className="text-lg font-bold">{totalAdmins}</p>
          </div>
        </div>
      </div>

      {/* User list */}
      <div className="space-y-2">
        {users.map((u) => (
          <div key={u.id} className="glass-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <span className="text-sm font-bold text-primary">
                {u.fullName?.charAt(0)?.toUpperCase() ?? "?"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark truncate">
                {u.fullName || "No name"}
              </p>
              <p className="text-xs text-text-light-light dark:text-text-light-dark truncate">
                {u.email}
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-[1px] uppercase bg-primary/10 text-primary shrink-0">
              {u.role}
            </span>
            <div className="flex gap-1 shrink-0">
              <button
                onClick={() => {
                  setEditingUser(u);
                  setEditRole(u.role);
                }}
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-primary/10"
              >
                <Edit className="w-3.5 h-3.5 text-primary" />
              </button>
              <button
                onClick={() => handleDelete(u.id)}
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-error/10"
              >
                <Trash2 className="w-3.5 h-3.5 text-error" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Role edit modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setEditingUser(null)}>
          <div className="glass-card p-6 w-full max-w-sm space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="title-page text-center">{t("changeRole")}</h3>
            <p className="text-sm text-center text-text-secondary-light dark:text-text-secondary-dark">
              {editingUser.fullName} ({editingUser.email})
            </p>
            <div className="space-y-2">
              {(["user", "manager", "super_admin"] as UserRole[]).map((role) => (
                <label key={role} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                  <input
                    type="radio"
                    name="role"
                    value={role}
                    checked={editRole === role}
                    onChange={() => setEditRole(role)}
                    className="accent-primary"
                  />
                  <span className="text-sm font-medium capitalize">{role.replace("_", " ")}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setEditingUser(null)} className="btn-secondary flex-1">
                {t("cancel")}
              </button>
              <button onClick={handleUpdateRole} className="btn-primary flex-1">
                {t("save")}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
    </div>
  );
}
