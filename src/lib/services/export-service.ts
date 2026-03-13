import ExcelJS from "exceljs";
import type { Receipt } from "@/lib/types";
import { t as translate } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { getSignedImageUrl } from "./dashboard-service";

/**
 * Export receipts to Excel (.xlsx).
 */
export async function exportToExcel(
  receipts: Receipt[],
  locale: Locale,
  isManager: boolean = false
): Promise<void> {
  const t = (key: string) => translate(key, locale);
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Tickets");

  // Build columns
  const columns: Partial<ExcelJS.Column>[] = [];
  if (isManager) {
    columns.push({ header: t("user"), key: "user", width: 20 });
  }
  columns.push(
    { header: t("storeName"), key: "store", width: 25 },
    { header: t("category"), key: "category", width: 15 },
    { header: t("date"), key: "date", width: 14 },
    { header: t("totalAmount"), key: "amount", width: 12 },
    { header: t("currency"), key: "currency", width: 8 },
    { header: t("vatDetails"), key: "vat", width: 25 },
    { header: t("vatAmount"), key: "vatTotal", width: 12 },
    { header: "Photo", key: "photo", width: 40 }
  );
  sheet.columns = columns;

  // Style header row
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFC27B42" },
  };

  // Generate signed URLs for images in parallel
  const signedUrls = await Promise.all(
    receipts.map(async (r) => {
      if (!r.image_url) return "-";
      try {
        return await getSignedImageUrl(r.image_url);
      } catch {
        return "-";
      }
    })
  );

  // Add rows
  receipts.forEach((receipt, i) => {
    const vatStr = receipt.vat_details
      .map((v) => `${v.rate}%:${v.amount}`)
      .join("; ");
    const vatTotal = receipt.vat_details.reduce(
      (sum, v) => sum + (parseFloat(v.amount) || 0),
      0
    );

    const row: Record<string, unknown> = {
      store: receipt.store_name,
      category: t(`category_${receipt.category}`),
      date: receipt.invoice_date ?? "-",
      amount: receipt.total_amount ?? 0,
      currency: receipt.currency,
      vat: vatStr,
      vatTotal,
      photo: signedUrls[i],
    };

    if (isManager) {
      row.user = receipt.user_name ?? receipt.user_id;
    }

    sheet.addRow(row);
  });

  // Generate and download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().split("T")[0];
  link.href = url;
  link.download = `tickets_export_${date}.xlsx`;
  link.click();
  URL.revokeObjectURL(url);
}
