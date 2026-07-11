import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { StatsBar } from "@/components/layout/StatsBar";
import { FilterPanel } from "@/components/catalog/FilterPanel";
import { MobileFilters } from "@/components/catalog/MobileFilters";
import { MaterialCard } from "@/components/catalog/MaterialCard";
import {
  SortToolbar,
  type SortKey,
} from "@/components/catalog/SortToolbar";
import { Input } from "@/components/ui/input";
import { copy } from "@/lib/copy";
import { dataSource } from "@/lib/data";
import type { MaterialWithRelations } from "@/lib/domain";
import { filterAndSortMaterials } from "@/lib/search";

/**
 * Public catalog: search / filter / sort + material cards from local seed.
 */
export function CatalogPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("name_asc");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [supplierId, setSupplierId] = useState<string | null>(null);
  const [materials, setMaterials] = useState<MaterialWithRelations[]>([]);
  const [materialCount, setMaterialCount] = useState(0);
  const [supplierCount, setSupplierCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query), 250);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const [list, counts] = await Promise.all([
          dataSource.materials.listWithRelations(),
          dataSource.materials.counts(),
        ]);
        if (cancelled) return;
        setMaterials(list);
        setMaterialCount(counts.materials);
        setSupplierCount(counts.suppliers);
        setError(null);
      } catch {
        if (!cancelled) setError(copy.common.error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of materials) {
      map.set(m.category.id, m.category.name);
    }
    return [...map.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [materials]);

  const suppliers = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of materials) {
      map.set(m.supplier.id, m.supplier.name);
    }
    return [...map.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [materials]);

  const visible = useMemo(
    () =>
      filterAndSortMaterials(
        materials,
        debouncedQuery,
        categoryId,
        supplierId,
        sort,
      ),
    [materials, debouncedQuery, categoryId, supplierId, sort],
  );

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <AppHeader>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.catalog.searchPlaceholder}
            aria-label={copy.catalog.searchLabel}
            className="h-10 pl-9"
          />
        </div>
      </AppHeader>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-4 sm:px-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <StatsBar
              materialCount={materialCount}
              supplierCount={supplierCount}
            />
            {!loading && materials.length > 0 ? (
              <p className="text-xs text-muted-foreground">
                Đang hiển thị {visible.length.toLocaleString("vi-VN")} /{" "}
                {materialCount.toLocaleString("vi-VN")}
              </p>
            ) : null}
          </div>
          <MobileFilters
            categories={categories}
            suppliers={suppliers}
            categoryId={categoryId}
            supplierId={supplierId}
            onCategoryChange={setCategoryId}
            onSupplierChange={setSupplierId}
          />
        </div>

        <div className="flex gap-6">
          <FilterPanel
            className="hidden w-52 shrink-0 lg:block"
            categories={categories}
            suppliers={suppliers}
            categoryId={categoryId}
            supplierId={supplierId}
            onCategoryChange={setCategoryId}
            onSupplierChange={setSupplierId}
          />

          <div className="min-w-0 flex-1 space-y-4">
            <SortToolbar value={sort} onChange={setSort} />

            {loading ? (
              <p className="text-sm text-muted-foreground">
                {copy.common.loading}
              </p>
            ) : null}
            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            {!loading && !error && materials.length === 0 ? (
              <p className="text-sm text-muted-foreground">{copy.catalog.empty}</p>
            ) : null}

            {!loading && !error && materials.length > 0 && visible.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {copy.catalog.noResults}
              </p>
            ) : null}

            {visible.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((m) => (
                  <li key={m.id}>
                    <MaterialCard material={m} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
