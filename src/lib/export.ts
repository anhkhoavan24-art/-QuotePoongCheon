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

export type QuoteDraftOptions = {
  vatRate?: 0 | 8 | 10;
  customerName?: string;
};

export function computeQuoteTotals(
  items: QuoteExportItem[],
  vatRate: 0 | 8 | 10 = 0,
) {
  const subtotal = items.reduce(
    (sum, { material, quantity }) => sum + material.currentUnitPrice * quantity,
    0,
  );
  const vatAmount = Math.round((subtotal * vatRate) / 100);
  const grandTotal = subtotal + vatAmount;
  return { subtotal, vatAmount, grandTotal };
}

/** Format a multi-item quote draft for Zalo/Email clipboard sharing. */
export function formatQuoteDraftText(
  items: QuoteExportItem[],
  options: QuoteDraftOptions = {},
): string {
  const vatRate = options.vatRate ?? 0;
  const customer = options.customerName?.trim();
  const lines = ["BẢNG DỰ TOÁN VẬT TƯ — CÔNG TY TNHH POONG CHEON VINA"];
  if (customer) {
    lines.push(`Khách hàng / Công trình: ${customer}`);
  }
  lines.push("");

  items.forEach(({ material, quantity }, idx) => {
    const lineTotal = material.currentUnitPrice * quantity;
    lines.push(
      `${idx + 1}. ${material.name} (${material.productCode}) — SL: ${quantity} ${material.unit.name} × ${formatMoneyVnd(material.currentUnitPrice)} = ${formatMoneyVnd(lineTotal)}`,
    );
  });

  const { subtotal, vatAmount, grandTotal } = computeQuoteTotals(items, vatRate);
  lines.push("");
  if (vatRate > 0) {
    lines.push(`Tạm tính (chưa VAT): ${formatMoneyVnd(subtotal)}`);
    lines.push(`Thuế VAT (${vatRate}%): ${formatMoneyVnd(vatAmount)}`);
    lines.push(`TỔNG CỘNG (ĐÃ GỒM VAT): ${formatMoneyVnd(grandTotal)}`);
  } else {
    lines.push(`TỔNG DỰ TOÁN TẠM TÍNH: ${formatMoneyVnd(grandTotal)}`);
  }
  return lines.join("\n");
}

/** Export a multi-item quote draft to UTF-8 BOM CSV with quantities, VAT & totals. */
export function buildQuoteDraftCsv(
  items: QuoteExportItem[],
  options: QuoteDraftOptions = {},
): string {
  const vatRate = options.vatRate ?? 0;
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
  const rows = items.map(({ material, quantity }, idx) => {
    const lineTotal = material.currentUnitPrice * quantity;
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
  const { subtotal, vatAmount, grandTotal } = computeQuoteTotals(items, vatRate);
  if (vatRate > 0) {
    rows.push(["", "", "TẠM TÍNH (CHƯA VAT)", "", "", "", "", "", String(subtotal)]);
    rows.push(["", "", `THUẾ VAT (${vatRate}%)`, "", "", "", "", "", String(vatAmount)]);
    rows.push(["", "", "TỔNG CỘNG (ĐÃ GỒM VAT)", "", "", "", "", "", String(grandTotal)]);
  } else {
    rows.push(["", "", "TỔNG CỘNG", "", "", "", "", "", String(grandTotal)]);
  }
  const lines = [headers, ...rows].map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(","),
  );
  return `\uFEFF${lines.join("\r\n")}`;
}

export function downloadQuoteDraftCsv(
  items: QuoteExportItem[],
  options: QuoteDraftOptions = {},
  filename = "du-toan-vat-tu-poongcheon.csv",
) {
  const csv = buildQuoteDraftCsv(items, options);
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

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Generate a self-contained Vietnamese A4 quotation HTML document. */
export function buildQuotePrintHtml(
  items: QuoteExportItem[],
  options: QuoteDraftOptions = {},
): { html: string; quoteNo: string } {
  const vatRate = options.vatRate ?? 0;
  const customer = options.customerName?.trim() || "";
  const { subtotal, vatAmount, grandTotal } = computeQuoteTotals(items, vatRate);
  const now = new Date();
  const dateStr = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(now);
  const quoteNo = `QPC-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  const origin =
    typeof window !== "undefined" ? window.location.origin : "";

  const rowsHtml = items
    .map(({ material, quantity }, idx) => {
      const lineTotal = material.currentUnitPrice * quantity;
      return `
        <tr>
          <td class="num center">${idx + 1}</td>
          <td class="mono">${escapeHtml(material.productCode)}</td>
          <td>
            <div class="name">${escapeHtml(material.name)}</div>
            ${material.specification ? `<div class="spec">${escapeHtml(material.specification)}</div>` : ""}
          </td>
          <td>${escapeHtml(material.supplier.name)}</td>
          <td class="center">${escapeHtml(material.unit.name)}</td>
          <td class="num">${quantity.toLocaleString("vi-VN")}</td>
          <td class="num">${escapeHtml(formatMoneyVnd(material.currentUnitPrice))}</td>
          <td class="num bold">${escapeHtml(formatMoneyVnd(lineTotal))}</td>
        </tr>
      `;
    })
    .join("");

  const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Báo giá vật tư — ${escapeHtml(quoteNo)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Be Vietnam Pro', system-ui, -apple-system, sans-serif; color: #0f172a; margin: 0; padding: 24px; font-size: 12.5px; line-height: 1.5; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1e3a5f; padding-bottom: 14px; margin-bottom: 18px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand img { width: 48px; height: 48px; object-fit: contain; border-radius: 8px; border: 1px solid #e2e8f0; }
    .company { font-size: 15px; font-weight: 700; color: #0f294a; }
    .sub { font-size: 11.5px; color: #475569; }
    .meta { text-align: right; font-size: 11.5px; color: #334155; }
    .title { text-align: center; font-size: 20px; font-weight: 700; letter-spacing: 0.04em; color: #0f294a; margin: 8px 0 4px; }
    .customer { text-align: center; font-size: 13px; color: #334155; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 8px; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 600; font-size: 11.5px; text-align: left; color: #1e293b; }
    .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .center { text-align: center; }
    .mono { font-family: ui-monospace, Menlo, monospace; font-size: 11px; white-space: nowrap; }
    .name { font-weight: 600; }
    .spec { font-size: 11px; color: #475569; margin-top: 2px; }
    .bold { font-weight: 700; }
    .totals { width: 320px; margin-left: auto; margin-top: 14px; }
    .totals td { border: none; border-bottom: 1px solid #e2e8f0; padding: 5px 4px; }
    .totals .grand td { border-top: 2px solid #0f294a; border-bottom: none; font-size: 14.5px; font-weight: 700; color: #0f294a; padding-top: 8px; }
    .signatures { display: flex; justify-content: space-between; margin-top: 36px; text-align: center; }
    .sig-box { width: 42%; }
    .sig-title { font-weight: 600; font-size: 12px; }
    .sig-hint { font-size: 11px; color: #64748b; font-style: italic; margin-top: 2px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      ${origin ? `<img src="${escapeHtml(origin)}/poongcheon-logo.jfif" alt="Logo" />` : ""}
      <div>
        <div class="company">CÔNG TY TNHH POONG CHEON VINA</div>
        <div class="sub">Hệ thống báo giá nguyên vật liệu — QuotePoongCheon</div>
      </div>
    </div>
    <div class="meta">
      <div><strong>Số phiếu:</strong> ${escapeHtml(quoteNo)}</div>
      <div><strong>Ngày lập:</strong> ${escapeHtml(dateStr)}</div>
    </div>
  </div>
  <div class="title">BẢNG BÁO GIÁ VẬT TƯ</div>
  ${customer ? `<div class="customer">Kính gửi / Công trình: <strong>${escapeHtml(customer)}</strong></div>` : `<div class="customer">Dự toán tham khảo nội bộ</div>`}
  <table>
    <thead>
      <tr>
        <th class="center">STT</th>
        <th>Mã hàng</th>
        <th>Tên vật tư & Quy cách</th>
        <th>Nhà cung cấp</th>
        <th class="center">ĐVT</th>
        <th class="num">SL</th>
        <th class="num">Đơn giá</th>
        <th class="num">Thành tiền</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <table class="totals">
    <tr><td>Tạm tính (chưa VAT)</td><td class="num bold">${escapeHtml(formatMoneyVnd(subtotal))}</td></tr>
    ${vatRate > 0 ? `<tr><td>Thuế VAT (${vatRate}%)</td><td class="num">${escapeHtml(formatMoneyVnd(vatAmount))}</td></tr>` : ""}
    <tr class="grand"><td>TỔNG CỘNG</td><td class="num">${escapeHtml(formatMoneyVnd(grandTotal))}</td></tr>
  </table>
  <div class="signatures">
    <div class="sig-box"><div class="sig-title">Người lập báo giá</div><div class="sig-hint">(Ký, ghi rõ họ tên)</div></div>
    <div class="sig-box"><div class="sig-title">Xác nhận phê duyệt</div><div class="sig-hint">(Ký, đóng dấu)</div></div>
  </div>
</body>
</html>`;

  return { html, quoteNo };
}

/** Print the A4 quotation via a hidden same-origin iframe (never blocked by popup blockers). */
export function printQuoteSheet(
  items: QuoteExportItem[],
  options: QuoteDraftOptions = {},
): boolean {
  if (typeof document === "undefined" || items.length === 0) return false;
  const { html } = buildQuotePrintHtml(items, options);

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.visibility = "hidden";
  document.body.appendChild(iframe);

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  };

  const doc = iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    cleanup();
    return false;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  };

  if (iframe.contentWindow) {
    iframe.contentWindow.onafterprint = cleanup;
  }
  window.setTimeout(triggerPrint, 250);
  return true;
}

/** Download the standalone printable A4 quotation HTML file (open in any browser → Save as PDF). */
export function downloadQuotePrintHtml(
  items: QuoteExportItem[],
  options: QuoteDraftOptions = {},
) {
  const { html, quoteNo } = buildQuotePrintHtml(items, options);
  const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `bao-gia-${quoteNo.toLowerCase()}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
