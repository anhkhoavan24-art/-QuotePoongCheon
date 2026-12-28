import type { MaterialWithRelations } from "@/lib/domain";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/** Build a UTF-8 BOM CSV string for Excel-compatible Vietnamese export. */
export function buildMaterialsCsv(materials: MaterialWithRelations[]): string {
  const headers = [
    "Mã hàng",
    "Tên vật tư",
    "Quy cách",
    "Danh mục",
    "Nhà cung cấp",
    "ĐVT",
    "Đơn giá (VND)",
    "Cập nhật lúc",
    "Ghi chú",
  ];
  const rows = materials.map((m) => [
    m.productCode,
    m.name,
    m.specification ?? "",
    m.category.name,
    m.supplier.name,
    m.unit.name,
    String(m.currentUnitPrice),
    formatDateTimeVi(m.priceUpdatedAt),
    m.note ?? "",
  ]);

  const lines = [headers, ...rows].map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(","),
  );
  return `\uFEFF${lines.join("\r\n")}`;
}

export function downloadMaterialsCsv(
  materials: MaterialWithRelations[],
  filename = "bao-gia-vat-tu.csv",
) {
  const csv = buildMaterialsCsv(materials);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/** Format a concise single-line Vietnamese quote summary for clipboard sharing. */
export function formatQuoteSummary(material: MaterialWithRelations): string {
  const parts = [
    `${material.name} (${material.productCode})`,
    material.specification ? `Quy cách: ${material.specification}` : null,
    `Đơn giá: ${formatMoneyVnd(material.currentUnitPrice)} / ${material.unit.name}`,
    `NCC: ${material.supplier.name}`,
  ].filter(Boolean);
  return parts.join(" | ");
}

export type QuoteExportItem = {
  material: MaterialWithRelations;
  quantity: number;
};

/** Format a multi-item quote draft for Zalo/Email clipboard sharing. */
export function formatQuoteDraftText(items: QuoteExportItem[]): string {
  const lines = ["BẢNG DỰ TOÁN VẬT TƯ — POONG CHEON VINA", ""];
  let total = 0;
  items.forEach(({ material, quantity }, idx) => {
    const lineTotal = material.currentUnitPrice * quantity;
    total += lineTotal;
    lines.push(
      `${idx + 1}. ${material.name} (${material.productCode}) — SL: ${quantity} ${material.unit.name} × ${formatMoneyVnd(material.currentUnitPrice)} = ${formatMoneyVnd(lineTotal)}`,
    );
  });
  lines.push("", `TỔNG DỰ TOÁN TẠM TÍNH: ${formatMoneyVnd(total)}`);
  return lines.join("\n");
}

/** Export a multi-item quote draft to UTF-8 BOM CSV with quantities & totals. */
export function buildQuoteDraftCsv(items: QuoteExportItem[]): string {
  const headers = [
    "STT",
    "Mã hàng",
    "Tên vật tư",
    "Quy cách",
    "Nhà cung cấp",
    "ĐVT",
    "Số lượng",
    "Đơn giá (VND)",
    "Thành tiền (VND)",
  ];
  let total = 0;
  const rows = items.map(({ material, quantity }, idx) => {
    const lineTotal = material.currentUnitPrice * quantity;
    total += lineTotal;
    return [
      String(idx + 1),
      material.productCode,
      material.name,
      material.specification ?? "",
      material.supplier.name,
      material.unit.name,
      String(quantity),
      String(material.currentUnitPrice),
      String(lineTotal),
    ];
  });
  rows.push(["", "", "TỔNG CỘNG", "", "", "", "", "", String(total)]);
  const lines = [headers, ...rows].map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(","),
  );
  return `\uFEFF${lines.join("\r\n")}`;
}

export function downloadQuoteDraftCsv(
  items: QuoteExportItem[],
  filename = "du-toan-vat-tu-poongcheon.csv",
) {
  const csv = buildQuoteDraftCsv(items);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
