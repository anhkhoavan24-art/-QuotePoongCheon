import type { Counts, MaterialWithRelations } from "@/lib/domain";

const CACHE_TTL_MS = 60_000;

type CatalogSnapshot = {
  materials: MaterialWithRelations[];
  counts: Counts;
  fetchedAt: number;
};

let snapshot: CatalogSnapshot | null = null;

export function getCachedCatalog(): CatalogSnapshot | null {
  if (!snapshot) return null;
  if (Date.now() - snapshot.fetchedAt > CACHE_TTL_MS) {
    return null;
  }
  return snapshot;
}

export function setCachedCatalog(
  materials: MaterialWithRelations[],
  counts: Counts,
) {
  snapshot = { materials, counts, fetchedAt: Date.now() };
}

export function invalidateCatalogCache() {
  snapshot = null;
}
