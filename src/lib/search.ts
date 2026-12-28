import type { MaterialWithRelations } from "@/lib/domain";
import type { SortKey } from "@/components/catalog/SortToolbar";

function norm(s: string): string {
  return s.trim().toLowerCase();
}

/** Normalize Vietnamese text for diacritic-insensitive search (e.g. "ong thep" -> "Ống thép"). */
export function normalizeVietnamese(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .trim()
    .toLowerCase();
}

/** Any-field multi-token search with Vietnamese diacritic-insensitive matching. */
export function matchesMaterial(
  m: MaterialWithRelations,
  query: string,
  categoryId: string | null,
  supplierId: string | null,
): boolean {
  if (categoryId && m.categoryId !== categoryId) return false;
  if (supplierId && m.supplierId !== supplierId) return false;
  const q = norm(query);
  if (!q) return true;
  const hayRaw = [
    m.name,
    m.productCode,
    m.specification ?? "",
    m.note ?? "",
    m.supplier.name,
    m.category.name,
    m.unit.name,
  ]
    .join(" ")
    .toLowerCase();
  const hayFolded = normalizeVietnamese(hayRaw);
  const tokens = normalizeVietnamese(q).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  return tokens.every((token) => hayRaw.includes(token) || hayFolded.includes(token));
}

export function sortMaterials(
  items: MaterialWithRelations[],
  sort: SortKey,
): MaterialWithRelations[] {
  const list = [...items];
  list.sort((a, b) => {
    switch (sort) {
      case "name_asc":
        return a.name.localeCompare(b.name, "vi");
      case "price_asc":
        return a.currentUnitPrice - b.currentUnitPrice;
      case "price_desc":
        return b.currentUnitPrice - a.currentUnitPrice;
      case "supplier_asc": {
        const s = a.supplier.name.localeCompare(b.supplier.name, "vi");
        return s !== 0 ? s : a.name.localeCompare(b.name, "vi");
      }
      default:
        return 0;
    }
  });
  return list;
}

export function filterAndSortMaterials(
  items: MaterialWithRelations[],
  query: string,
  categoryId: string | null,
  supplierId: string | null,
  sort: SortKey,
): MaterialWithRelations[] {
  const filtered = items.filter((m) =>
    matchesMaterial(m, query, categoryId, supplierId),
  );
  return sortMaterials(filtered, sort);
}
