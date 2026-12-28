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
