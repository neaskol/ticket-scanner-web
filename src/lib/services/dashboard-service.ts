import { createClient } from "@/lib/supabase/client";
import type { Receipt, DashboardFilters, VatDetail } from "@/lib/types";

const RECEIPT_COLUMNS =
  "id, total_amount, currency, invoice_date, category, store_name, vat_details, vat_amount, vat_percentage, image_url, user_id, created_at, user_profiles(full_name)";

function mapRow(row: Record<string, unknown>): Receipt {
  const profile = row.user_profiles as { full_name: string } | null;
  const rawVat = row.vat_details as VatDetail[] | null;
  return {
    id: row.id as string,
    user_id: row.user_id as string,
    user_name: profile?.full_name ?? null,
    store_name: row.store_name as string,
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
}

/**
 * Fetch all receipts (lightweight, for stats & charts).
 */
export async function fetchAllReceipts(userId: string): Promise<Receipt[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("receipts")
    .select(RECEIPT_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapRow);
}

/**
 * Fetch filtered & paginated receipts.
 */
export async function fetchFilteredReceipts(
  userId: string,
  filters: DashboardFilters
): Promise<{ receipts: Receipt[]; totalCount: number }> {
  const supabase = createClient();

  // Build base query for count
  let countQuery = supabase
    .from("receipts")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  // Build data query
  let dataQuery = supabase
    .from("receipts")
    .select(RECEIPT_COLUMNS)
    .eq("user_id", userId);

  // Apply filters to both
  if (filters.search) {
    const searchFilter = `store_name.ilike.%${filters.search}%`;
    countQuery = countQuery.or(searchFilter);
    dataQuery = dataQuery.or(searchFilter);
  }
  if (filters.category) {
    countQuery = countQuery.eq("category", filters.category);
    dataQuery = dataQuery.eq("category", filters.category);
  }
  if (filters.store) {
    countQuery = countQuery.eq("store_name", filters.store);
    dataQuery = dataQuery.eq("store_name", filters.store);
  }
  if (filters.dateStart) {
    countQuery = countQuery.gte("invoice_date", filters.dateStart);
    dataQuery = dataQuery.gte("invoice_date", filters.dateStart);
  }
  if (filters.dateEnd) {
    countQuery = countQuery.lte("invoice_date", filters.dateEnd);
    dataQuery = dataQuery.lte("invoice_date", filters.dateEnd);
  }
  if (filters.minAmount != null) {
    countQuery = countQuery.gte("total_amount", filters.minAmount);
    dataQuery = dataQuery.gte("total_amount", filters.minAmount);
  }
  if (filters.maxAmount != null) {
    countQuery = countQuery.lte("total_amount", filters.maxAmount);
    dataQuery = dataQuery.lte("total_amount", filters.maxAmount);
  }

  // Sort
  const sortField =
    filters.sortColumn === "date"
      ? "invoice_date"
      : filters.sortColumn === "amount"
        ? "total_amount"
        : filters.sortColumn === "store"
          ? "store_name"
          : "created_at";
  dataQuery = dataQuery.order(sortField, { ascending: filters.sortAscending });

  // Paginate
  const from = (filters.page - 1) * filters.perPage;
  const to = from + filters.perPage - 1;
  dataQuery = dataQuery.range(from, to);

  const [countResult, dataResult] = await Promise.all([countQuery, dataQuery]);

  if (countResult.error) throw new Error(countResult.error.message);
  if (dataResult.error) throw new Error(dataResult.error.message);

  return {
    receipts: (dataResult.data ?? []).map(mapRow),
    totalCount: countResult.count ?? 0,
  };
}

/**
 * Fetch distinct store names for filter dropdown.
 */
export async function fetchStoreNames(userId: string): Promise<string[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("receipts")
    .select("store_name")
    .eq("user_id", userId)
    .order("store_name");

  if (error) throw new Error(error.message);
  const names = [...new Set((data ?? []).map((r) => r.store_name as string))];
  return names.filter(Boolean);
}

/**
 * Get signed image URL (1 hour).
 */
export async function getSignedImageUrl(path: string): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from("receipt-images")
    .createSignedUrl(path, 3600);

  if (error) throw new Error(error.message);
  return data.signedUrl;
}

/**
 * Delete a receipt.
 */
export async function deleteReceipt(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("receipts").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/**
 * Update receipt fields.
 */
export async function updateReceipt(
  id: string,
  data: Partial<Receipt>
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("receipts")
    .update({
      store_name: data.store_name,
      invoice_date: data.invoice_date,
      total_amount: data.total_amount,
      currency: data.currency,
      category: data.category,
      vat_details: data.vat_details,
      vat_amount: data.vat_amount,
      vat_percentage: data.vat_percentage,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}
