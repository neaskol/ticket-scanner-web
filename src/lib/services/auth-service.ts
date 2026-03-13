import { createClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/lib/types";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function signIn(email: string, password: string) {
  const supabase = createClient();
  return supabase.auth.signInWithPassword({
    email: normalizeEmail(email),
    password,
  });
}

export async function signUp(
  email: string,
  password: string,
  fullName: string,
  options?: {
    inviteCode?: string;
    orgName?: string;
    noOrg?: boolean;
  }
) {
  const supabase = createClient();
  const metadata: Record<string, string> = { full_name: fullName.trim() };

  if (options?.inviteCode) {
    metadata.invite_code = options.inviteCode.trim().toUpperCase();
  } else if (options?.orgName) {
    metadata.org_name = options.orgName.trim();
  } else if (options?.noOrg) {
    metadata.no_org = "true";
  }

  return supabase.auth.signUp({
    email: normalizeEmail(email),
    password,
    options: { data: metadata },
  });
}

export async function signOut() {
  const supabase = createClient();
  return supabase.auth.signOut();
}

export async function resetPassword(email: string) {
  const supabase = createClient();
  return supabase.auth.resetPasswordForEmail(normalizeEmail(email));
}

export async function updatePassword(newPassword: string) {
  const supabase = createClient();
  return supabase.auth.updateUser({ password: newPassword });
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("user_profiles")
    .select("id, full_name, role, organization_id, default_currency, default_language, is_premium, premium_until, avatar_url, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) return null;
  return data as UserProfile;
}

export async function updateProfile(userId: string, updates: Partial<UserProfile>) {
  const supabase = createClient();
  return supabase.from("user_profiles").update(updates).eq("id", userId);
}

export async function getUserStats(userId: string) {
  const supabase = createClient();
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [allRes, todayRes, monthRes] = await Promise.all([
    supabase.from("receipts").select("id, total_amount, created_at").eq("user_id", userId),
    supabase.from("receipts").select("id").eq("user_id", userId).gte("created_at", startOfDay),
    supabase.from("receipts").select("total_amount").eq("user_id", userId).gte("created_at", startOfMonth),
  ]);

  const totalAmount = (allRes.data ?? []).reduce((sum, r) => sum + (r.total_amount ?? 0), 0);
  const monthAmount = (monthRes.data ?? []).reduce((sum, r) => sum + (r.total_amount ?? 0), 0);

  return {
    totalReceipts: allRes.data?.length ?? 0,
    todayReceipts: todayRes.data?.length ?? 0,
    monthAmount,
    totalAmount,
  };
}
