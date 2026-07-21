import { useCallback, useEffect, useMemo, useState } from "react";
import { CircleAlert, PackageSearch, Search, SearchX, X } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { StatsBar } from "@/components/layout/StatsBar";
import { DataPagination } from "@/components/layout/DataPagination";
import { FilterPanel } from "@/components/catalog/FilterPanel";
import { MobileFilters } from "@/components/catalog/MobileFilters";
import { MaterialCard } from "@/components/catalog/MaterialCard";
import { MaterialCardSkeleton } from "@/components/catalog/MaterialCardSkeleton";
import { SortToolbar, type SortKey } from "@/components/catalog/SortToolbar";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { copy } from "@/lib/copy";
import { dataSource } from "@/lib/data";
import type { MaterialWithRelations } from "@/lib/domain";
import { filterAndSortMaterials } from "@/lib/search";

const CATALOG_PAGE_SIZE = 12;

export function CatalogPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("name_asc");
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [supplierId, setSupplierId] = useState<string | null>(null);
  const [materials, setMaterials] = useState<MaterialWithRelations[]>([]);
  const [materialCount, setMaterialCount] = useState(0);
  const [supplierCount, setSupplierCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query), 250);
    return () => window.clearTimeout(timeout);
  }, [query]);

  const loadCatalog = useCallback(async () => {
    try {
      setLoading(true);
      const [list, counts] = await Promise.all([
        dataSource.materials.listWithRelations(),
        dataSource.materials.counts(),
      ]);
      setMaterials(list);
      setMaterialCount(counts.materials);
      setSupplierCount(counts.suppliers);
      setError(null);
    } catch {
      setError(copy.common.error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const material of materials) {
      map.set(material.category.id, material.category.name);
    }
    return [...map.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [materials]);

  const suppliers = useMemo(() => {
    const map = new Map<string, string>();
    for (const material of materials) {
      map.set(material.supplier.id, material.supplier.name);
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

  const totalPages = Math.max(
    1,
    Math.ceil(visible.length / CATALOG_PAGE_SIZE),
  );
  const activePage = Math.min(page, totalPages);
  const pageMaterials = visible.slice(
    (activePage - 1) * CATALOG_PAGE_SIZE,
    activePage * CATALOG_PAGE_SIZE,
  );

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, categoryId, supplierId, sort]);

  const activeCategory = categories.find((item) => item.id === categoryId);
  const activeSupplier = suppliers.find((item) => item.id === supplierId);
  const hasActiveFilters = categoryId !== null || supplierId !== null;
  const hasRefinements = query.trim().length > 0 || hasActiveFilters;

  function resetFilters() {
    setCategoryId(null);
    setSupplierId(null);
  }

  function resetAll() {
    setQuery("");
    setDebouncedQuery("");
    resetFilters();
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <AppHeader>
        <InputGroup className="h-11">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.catalog.searchPlaceholder}
            aria-label={copy.catalog.searchLabel}
          />
          {query ? (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label={copy.catalog.clearSearch}
                title={copy.catalog.clearSearch}
                onClick={() => setQuery("")}
              >
                <X />
              </InputGroupButton>
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      </AppHeader>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">
              {copy.catalog.eyebrow}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {copy.catalog.title}
            </h1>
            <p className="max-w-xl text-sm text-muted-foreground">
              {copy.catalog.description}
            </p>
          </div>
          <StatsBar
            materialCount={materialCount}
            supplierCount={supplierCount}
            loading={loading}
          />
        </section>

        <div className="flex items-center justify-between gap-3 border-y border-border py-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {loading ? (
              copy.common.loading
            ) : (
              <>
                {copy.catalog.showing}{" "}
                <strong className="font-semibold text-foreground tabular-nums">
                  {visible.length.toLocaleString("vi-VN")}
                </strong>{" "}
                / {materialCount.toLocaleString("vi-VN")}
              </>
            )}
          </p>
          <MobileFilters
            categories={categories}
            suppliers={suppliers}
            categoryId={categoryId}
            supplierId={supplierId}
            onCategoryChange={setCategoryId}
            onSupplierChange={setSupplierId}
            onReset={resetFilters}
          />
        </div>

        <div className="flex items-start gap-6">
          <FilterPanel
            className="sticky top-24 hidden w-60 shrink-0 lg:block"
            categories={categories}
            suppliers={suppliers}
            categoryId={categoryId}
            supplierId={supplierId}
            onCategoryChange={setCategoryId}
            onSupplierChange={setSupplierId}
            onReset={resetFilters}
          />

          <section
            className="flex min-w-0 flex-1 flex-col gap-4"
            aria-label={copy.catalog.title}
          >
            <SortToolbar value={sort} onChange={setSort} />

            {hasActiveFilters ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {copy.catalog.activeFilters}:
                </span>
                {activeCategory ? (
                  <Badge
                    variant="secondary"
                    render={
                      <button
                        type="button"
                        onClick={() => setCategoryId(null)}
                        aria-label={`${copy.catalog.removeFilter} ${activeCategory.name}`}
                      />
                    }
                  >
                    {activeCategory.name}
                    <X data-icon="inline-end" />
                  </Badge>
                ) : null}
                {activeSupplier ? (
                  <Badge
                    variant="secondary"
                    render={
                      <button
                        type="button"
                        onClick={() => setSupplierId(null)}
                        aria-label={`${copy.catalog.removeFilter} ${activeSupplier.name}`}
                      />
                    }
                  >
                    {activeSupplier.name}
                    <X data-icon="inline-end" />
                  </Badge>
                ) : null}
                <Button type="button" variant="link" size="xs" onClick={resetFilters}>
                  {copy.catalog.clearFilters}
                </Button>
              </div>
            ) : null}

            {error ? (
              <Alert variant="destructive">
                <CircleAlert />
                <AlertTitle>{copy.catalog.errorTitle}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
                <AlertAction>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void loadCatalog()}
                  >
                    {copy.common.retry}
                  </Button>
                </AlertAction>
              </Alert>
            ) : null}

            {loading ? (
              <ul
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                aria-label={copy.common.loading}
              >
                {Array.from({ length: 6 }, (_, index) => (
                  <li key={index}>
                    <MaterialCardSkeleton />
                  </li>
                ))}
              </ul>
            ) : null}

            {!loading && !error && materials.length === 0 ? (
              <Empty className="min-h-72 border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <PackageSearch />
                  </EmptyMedia>
                  <EmptyTitle>{copy.catalog.emptyTitle}</EmptyTitle>
                  <EmptyDescription>{copy.catalog.empty}</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : null}

            {!loading && !error && materials.length > 0 && visible.length === 0 ? (
              <Empty className="min-h-72 border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <SearchX />
                  </EmptyMedia>
                  <EmptyTitle>{copy.catalog.noResultsTitle}</EmptyTitle>
                  <EmptyDescription>{copy.catalog.noResults}</EmptyDescription>
                </EmptyHeader>
                {hasRefinements ? (
                  <EmptyContent>
                    <Button type="button" variant="outline" onClick={resetAll}>
                      {copy.catalog.clearAll}
                    </Button>
                  </EmptyContent>
                ) : null}
              </Empty>
            ) : null}

            {!loading && !error && visible.length > 0 ? (
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {pageMaterials.map((material) => (
                  <li key={material.id}>
                    <MaterialCard material={material} />
                  </li>
                ))}
              </ul>
            ) : null}

            {!loading && !error && visible.length > 0 ? (
              <DataPagination
                page={activePage}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            ) : null}
          </section>
        </div>
      </main>
    </div>
  );
}
