import { describe, expect, it } from "vitest";
import type { MaterialWithRelations } from "@/lib/domain";
import { matchesMaterial, sortMaterials } from "@/lib/search";

function mat(
  partial: Partial<MaterialWithRelations> & { name: string },
): MaterialWithRelations {
  const base: MaterialWithRelations = {
    id: "1",
    name: partial.name,
    productCode: "CODE-1",
    specification: null,
    note: null,
    categoryId: "c1",
    supplierId: "s1",
    unitId: "u1",
    currentUnitPrice: 1000,
    priceUpdatedAt: "2026-01-01T00:00:00.000Z",
    createdAt: "2026-01-01T00:00:00.000Z",
    deletedAt: null,
    category: {
      id: "c1",
      name: "Thép",
      slug: "thep",
      sortOrder: 0,
      createdAt: "",
      deletedAt: null,
    },
    supplier: {
      id: "s1",
      name: "NCC A",
      createdAt: "",
      deletedAt: null,
    },
    unit: { id: "u1", name: "Cây", createdAt: "", deletedAt: null },
  };
  return { ...base, ...partial };
}

describe("matchesMaterial", () => {
  it("matches name substring", () => {
    expect(matchesMaterial(mat({ name: "Ống đen 49" }), "ống", null, null)).toBe(
      true,
    );
  });

  it("matches Vietnamese text without diacritics and across multiple tokens", () => {
    const item = mat({
      name: "Ống thép đen ĐK 49",
      specification: "Dày 2.0mm, dài 6m",
    });
    expect(matchesMaterial(item, "ong thep", null, null)).toBe(true);
    expect(matchesMaterial(item, "ong 49 2.0mm", null, null)).toBe(true);
    expect(matchesMaterial(item, "dk 49", null, null)).toBe(true);
    expect(matchesMaterial(item, "ong inox", null, null)).toBe(false);
  });

  it("filters by category, supplier, and price range", () => {
    const m = mat({
      name: "X",
      categoryId: "c2",
      supplierId: "s2",
      currentUnitPrice: 250_000,
    });
    expect(matchesMaterial(m, "", "c1", null)).toBe(false);
    expect(matchesMaterial(m, "", "c2", "s2")).toBe(true);
    expect(matchesMaterial(m, "", "c2", "s2", "100k_500k")).toBe(true);
    expect(matchesMaterial(m, "", "c2", "s2", "under_100k")).toBe(false);
    expect(matchesMaterial(m, "", "c2", "s2", "over_2m")).toBe(false);
  });
});

describe("sortMaterials", () => {
  it("sorts by price ascending", () => {
    const a = mat({ id: "a", name: "A", currentUnitPrice: 300 });
    const b = mat({ id: "b", name: "B", currentUnitPrice: 100 });
    const sorted = sortMaterials([a, b], "price_asc");
    expect(sorted.map((x) => x.id)).toEqual(["b", "a"]);
  });
});
