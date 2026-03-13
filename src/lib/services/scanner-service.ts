import { createClient } from "@/lib/supabase/client";
import type { ReceiptInsert, AnalysisResponse } from "@/lib/types";

export class ScannerError extends Error {
  statusCode: number;
  retryAfter: number | null;

  constructor(message: string, statusCode = 0, retryAfter: number | null = null) {
    super(message);
    this.statusCode = statusCode;
    this.retryAfter = retryAfter;
  }

  get isRateLimit() {
    return this.statusCode === 429;
  }
}

/**
 * Resize image to max 1024px and compress to JPEG 70%.
 * Returns base64 data URL.
 */
export async function processImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 1024;
        let { width, height } = img;

        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

/**
 * Call Edge Function analyze-receipt with base64 image.
 */
export async function analyzeReceipt(
  base64DataUrl: string,
  type: string = "image"
): Promise<AnalysisResponse> {
  const supabase = createClient();

  // Get fresh token
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new ScannerError("Not authenticated");
  }

  const { data, error } = await supabase.functions.invoke("analyze-receipt", {
    body: { image: base64DataUrl, type },
    headers: { Authorization: `Bearer ${session.access_token}` },
  });

  if (error) {
    // Check rate limit
    const statusCode = (error as unknown as { status?: number }).status ?? 0;
    if (statusCode === 429) {
      const retryAfter = parseInt(
        (error as unknown as { headers?: Record<string, string> }).headers?.["retry-after"] ?? "60"
      );
      throw new ScannerError(`rateLimit:${retryAfter}`, 429, retryAfter);
    }
    throw new ScannerError(error.message || "Analysis failed", statusCode);
  }

  return data as AnalysisResponse;
}

/**
 * Upload image to Supabase Storage bucket "receipt-images".
 */
export async function uploadImage(
  userId: string,
  file: File
): Promise<string> {
  const supabase = createClient();
  const timestamp = Date.now();
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/${timestamp}_receipt.${ext}`;

  const { error } = await supabase.storage
    .from("receipt-images")
    .upload(path, file);

  if (error) {
    throw new ScannerError(`Upload failed: ${error.message}`);
  }

  return path;
}

/**
 * Save receipt to database.
 */
export async function saveReceipt(data: ReceiptInsert): Promise<string> {
  const supabase = createClient();

  const { data: result, error } = await supabase
    .from("receipts")
    .insert(data)
    .select("id")
    .single();

  if (error) {
    throw new ScannerError(`Save failed: ${error.message}`);
  }

  return result.id;
}
