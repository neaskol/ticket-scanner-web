import { createClient } from "@/lib/supabase/client";
import type { Receipt, EmployeeWithStats, OrgStats } from "@/lib/types";

/**
 * Fetch organization stats.
 */
export async function fetchOrgStats(orgId: string): Promise<OrgStats> {
  const supabase = createClient();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [allRes, monthRes, empRes] = await Promise.all([
    supabase
      .from("receipts")
      .select("total_amount, currency, user_id")
      .eq("organization_id", orgId),
    supabase
      .from("receipts")
      .select("total_amount, currency")
      .eq("organization_id", orgId)
      .gte("created_at", startOfMonth),
    supabase
      .from("user_profiles")
      .select("id")
      .eq("organization_id", orgId),
  ]);

  const totalSpending: Record<string, number> = {};
  const monthSpending: Record<string, number> = {};

  for (const r of allRes.data ?? []) {
    const cur = (r.currency as string) || "EUR";
    totalSpending[cur] = (totalSpending[cur] ?? 0) + ((r.total_amount as number) ?? 0);
  }

  for (const r of monthRes.data ?? []) {
    const cur = (r.currency as string) || "EUR";
    monthSpending[cur] = (monthSpending[cur] ?? 0) + ((r.total_amount as number) ?? 0);
  }

  return {
    totalReceipts: allRes.data?.length ?? 0,
    totalSpending,
    employeeCount: empRes.data?.length ?? 0,
    monthReceipts: monthRes.data?.length ?? 0,
    monthSpending,
  };
}

/**
 * Fetch employees with receipt stats.
 */
export async function fetchEmployees(orgId: string): Promise<EmployeeWithStats[]> {
  const supabase = createClient();

  const { data: profiles } = await supabase
    .from("user_profiles")
    .select("id, full_name, role")
    .eq("organization_id", orgId);

  if (!profiles || profiles.length === 0) return [];

  const { data: receipts } = await supabase
    .from("receipts")
    .select("user_id, total_amount, currency")
    .eq("organization_id", orgId);

  // Aggregate per user
  const statsMap: Record<string, { count: number; total: number; currency: string }> = {};
  for (const r of receipts ?? []) {
    const uid = r.user_id as string;
    if (!statsMap[uid]) statsMap[uid] = { count: 0, total: 0, currency: (r.currency as string) || "EUR" };
    statsMap[uid].count++;
    statsMap[uid].total += (r.total_amount as number) ?? 0;
  }

  return profiles.map((p) => ({
    id: p.id,
    name: p.full_name,
    role: p.role,
    receiptCount: statsMap[p.id]?.count ?? 0,
    totalSpent: statsMap[p.id]?.total ?? 0,
    currency: statsMap[p.id]?.currency ?? "EUR",
  }));
}

/**
 * Fetch organization receipts with user names.
 */
export async function fetchOrgReceipts(orgId: string): Promise<Receipt[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("receipts")
    .select("id, total_amount, currency, invoice_date, category, store_name, vat_details, vat_amount, vat_percentage, image_url, user_id, created_at, user_profiles(full_name)")
    .eq("organization_id", orgId)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const profile = row.user_profiles as unknown as { full_name: string } | null;
    const rawVat = row.vat_details as unknown as { rate: string; amount: string }[] | null;
    return {
      id: row.id as string,
      user_id: row.user_id as string,
      user_name: profile?.full_name ?? null,
      store_name: (row.store_name as string) ?? "",
      invoice_date: row.invoice_date as string | null,
      total_amount: row.total_amount as number | null,
      vat_amount: row.vat_amount as number | null,
      vat_percentage: row.vat_percentage as number | null,
      currency: (row.currency as string) ?? "EUR",
      category: (row.category as string) ?? "autre",
      vat_details: rawVat && rawVat.length > 0 ? rawVat : [{ rate: "0", amount: "0.00" }],
      image_url: row.image_url as string | null,
      created_at: row.created_at as string,
    };
  });
}

/**
 * Update employee role via Edge Function.
 */
export async function updateEmployeeRole(userId: string, newRole: string): Promise<void> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Not authenticated");

  const { error } = await supabase.functions.invoke("admin-users", {
    body: { action: "update_role", user_id: userId, role: newRole },
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  if (error) throw new Error(error.message);
}

/**
 * Remove user from organization.
 */
export async function removeFromOrg(userId: string): Promise<void> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Not authenticated");

  const { error } = await supabase.functions.invoke("admin-users", {
    body: { action: "remove_from_org", user_id: userId },
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  if (error) throw new Error(error.message);
}

/**
 * Regenerate invite code.
 */
export async function regenerateInviteCode(): Promise<string> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Not authenticated");

  const { data, error } = await supabase.functions.invoke("admin-users", {
    body: { action: "regenerate_invite_code" },
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  if (error) throw new Error(error.message);
  return (data as { invite_code: string }).invite_code;
}
