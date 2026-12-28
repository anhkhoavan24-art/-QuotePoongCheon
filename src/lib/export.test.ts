import { describe, expect, it } from "vitest";
import type { MaterialWithRelations } from "@/lib/domain";
import {
  buildMaterialsCsv,
  buildQuoteDraftCsv,
  buildQuotePrintHtml,
  computeQuoteTotals,
  formatQuoteDraftText,
  formatQuoteSummary,
} from "@/lib/export";

const sample: MaterialWithRelations = {
  id: "m1",
  name: 'Ống thép "SUS 304"',
  productCode: "=CMD123",
  specification: "Dày 2mm, dài 6m",
  note: "Giao trong 3 ngày",
  categoryId: "c1",
  supplierId: "s1",
  unitId: "u1",
  currentUnitPrice: 250000,
  priceUpdatedAt: "2026-05-01T08:00:00.000Z",
  createdAt: "2026-05-01T08:00:00.000Z",
  deletedAt: null,
  category: {
    id: "c1",
    name: "Thép không gỉ",
    slug: "thep-khong-gi",
    sortOrder: 0,
    createdAt: "",
    deletedAt: null,
  },
  supplier: { id: "s1", name: "Công ty A", createdAt: "", deletedAt: null },
  unit: { id: "u1", name: "Cây", createdAt: "", deletedAt: null },
};

describe("export utilities", () => {
  it("builds UTF-8 BOM CSV and neutralizes formula cells", () => {
    const csv = buildMaterialsCsv([sample]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("'=CMD123");
    expect(csv).toContain('"Ống thép ""SUS 304"""');
    expect(csv).toContain("250000");
  });

  it("formats concise Vietnamese quote summary", () => {
    const summary = formatQuoteSummary(sample);
    expect(summary).toContain('Ống thép "SUS 304" (=CMD123)');
    expect(summary).toContain("Quy cách: Dày 2mm, dài 6m");
    expect(summary).toContain("NCC: Công ty A");
    expect(summary).toContain("/ Cây");
  });

  it("formats multi-item quote draft text, VAT totals, and CSV", () => {
    const totals = computeQuoteTotals([{ material: sample, quantity: 3 }], 8);
    expect(totals).toEqual({
      subtotal: 750_000,
      vatAmount: 60_000,
      grandTotal: 810_000,
    });

    const text = formatQuoteDraftText([{ material: sample, quantity: 3 }], {
      vatRate: 8,
      customerName: "Công trình Bình Dương",
    });
    expect(text).toContain("Công trình Bình Dương");
    expect(text).toContain("SL: 3 Cây");
    expect(text).toContain("VAT (8%)");
    expect(text).toContain("810.000");

    const csv = buildQuoteDraftCsv([{ material: sample, quantity: 3 }], {
      vatRate: 10,
    });
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("750000");
    expect(csv).toContain("THUẾ VAT (10%)");
    expect(csv).toContain("825000");
    const { html, quoteNo } = buildQuotePrintHtml(
      [{ material: sample, quantity: 2 }],
      { vatRate: 8, customerName: "Nhà máy A" },
    );
    expect(quoteNo).toMatch(/^QPC-\d{8}-\d{4}$/);
    expect(html).toContain("BẢNG BÁO GIÁ VẬT TƯ");
    expect(html).toContain("Nhà máy A");
    expect(html).toContain("Thuế VAT (8%)");
  });
});
