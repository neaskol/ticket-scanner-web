import { createClient } from "@/lib/supabase/client";
import type { AdminUser } from "@/lib/types";

/**
 * List all users (super_admin only).
 */
export async function listUsers(): Promise<AdminUser[]> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Not authenticated");

  const { data, error } = await supabase.functions.invoke("admin-users", {
    body: { action: "list-users" },
    headers: { Authorization: `Bearer ${session.access_token}` },
  });

  if (error) throw new Error(error.message);
  return (data as { users: AdminUser[] })?.users ?? [];
}

/**
 * Update user role and/or org.
 */
export async function updateUser(
  userId: string,
  role: string,
  orgId?: string | null
): Promise<void> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Not authenticated");

  const { error } = await supabase.functions.invoke("admin-users", {
    body: { action: "update-user", user_id: userId, role, organization_id: orgId },
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  if (error) throw new Error(error.message);
}

/**
 * Delete user.
 */
export async function deleteUser(userId: string): Promise<void> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Not authenticated");

  const { error } = await supabase.functions.invoke("admin-users", {
    body: { action: "delete-user", user_id: userId },
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  if (error) throw new Error(error.message);
}
