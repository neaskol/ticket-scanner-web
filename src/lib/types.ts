// ─── User & Auth ───

export type UserRole = "user" | "manager" | "super_admin";

export interface UserProfile {
  id: string;
  full_name: string;
  role: UserRole;
  organization_id: string | null;
  default_currency: string;
  default_language: string;
  is_premium: boolean;
  premium_until: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  profile: UserProfile | null;
}

// ─── Receipts ───

export interface VatDetail {
  rate: string;
  amount: string;
}

export interface Receipt {
  id: string;
  user_id: string;
  organization_id: string | null;
  store_name: string | null;
  invoice_date: string | null;
  total_amount: number | null;
  vat_amount: number | null;
  vat_percentage: number | null;
  currency: string;
  category: string;
  vat_details: VatDetail[] | null;
  image_url: string | null;
  created_at: string;
  user_profiles?: { full_name: string } | null;
}

export interface ReceiptInsert {
  user_id: string;
  store_name: string;
  invoice_date: string | null;
  total_amount: number | null;
  vat_amount: number | null;
  vat_percentage: number | null;
  currency: string;
  category: string;
  vat_details: VatDetail[];
  image_url: string | null;
}

// ─── Edge Function Response ───

export interface AnalysisResponse {
  companyName: string;
  invoiceDate: string;
  totalCost: string;
  currency: string;
  category: string;
  vatDetails: VatDetail[];
}

// ─── Dashboard ───

export type SortColumn = "created" | "date" | "amount" | "store";

export interface DashboardFilters {
  search: string;
  category: string | null;
  store: string | null;
  dateStart: string | null;
  dateEnd: string | null;
  minAmount: number | null;
  maxAmount: number | null;
  sortColumn: SortColumn;
  sortAscending: boolean;
  page: number;
  perPage: number;
  currencyFilter: string | null;
}

export interface DashboardStats {
  totalReceipts: number;
  totalByCurrency: Record<string, number>;
  monthByCurrency: Record<string, number>;
}

// ─── Manager ───

export interface OrgStats {
  totalReceipts: number;
  totalSpending: Record<string, number>;
  employeeCount: number;
  monthReceipts: number;
  monthSpending: Record<string, number>;
}

export interface EmployeeWithStats {
  id: string;
  name: string;
  role: UserRole;
  receiptCount: number;
  totalSpent: number;
  currency: string;
}

// ─── Admin ───

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
  organizationId: string | null;
  organizationName: string | null;
}

export interface Organization {
  id: string;
  name: string;
  invite_code: string;
  created_at: string;
}

// ─── Constants ───

export const CATEGORIES = [
  "alimentation", "transport", "loisirs", "sante",
  "logement", "shopping", "restaurant", "services", "autre",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CURRENCIES: Record<string, string> = {
  EUR: "€",
  MGA: "Ar",
  USD: "$",
  GBP: "£",
  ILS: "₪",
  TRY: "₺",
  CHF: "CHF",
  CAD: "CA$",
  MAD: "MAD",
  XOF: "CFA",
};

export const CATEGORY_COLORS: Record<string, string> = {
  alimentation: "#4CAF50",
  transport: "#2196F3",
  loisirs: "#9C27B0",
  sante: "#E91E63",
  logement: "#FF9800",
  shopping: "#00BCD4",
  restaurant: "#FF5722",
  services: "#607D8B",
  autre: "#9E9E9E",
};
