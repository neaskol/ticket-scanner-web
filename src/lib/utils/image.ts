const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

/**
 * Convert storage path to public image URL.
 * Handles both full URLs and relative paths.
 */
export function getPublicImageUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/receipt-images/${path}`;
}
