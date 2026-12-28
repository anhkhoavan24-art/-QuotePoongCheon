import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CircleAlert,
  Download,
  LayoutGrid,
  PackageSearch,
  Search,
  SearchX,
  TableProperties,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppHeader } from "@/components/layout/AppHeader";
import { StatsBar } from "@/components/layout/StatsBar";
import { TetHeroArtwork } from "@/components/layout/TetDecorations";
import { DataPagination } from "@/components/layout/DataPagination";
import { FilterPanel } from "@/components/catalog/FilterPanel";
import { MobileFilters } from "@/components/catalog/MobileFilters";
import { MaterialCard } from "@/components/catalog/MaterialCard";
import { MaterialCardSkeleton } from "@/components/catalog/MaterialCardSkeleton";
import { MaterialTable } from "@/components/catalog/MaterialTable";
import { MaterialDetailDialog } from "@/components/catalog/MaterialDetailDialog";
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
import { downloadMaterialsCsv } from "@/lib/export";
import { filterAndSortMaterials, matchesMaterial } from "@/lib/search";
import { useTet } from "@/lib/tet-context";
import { cn } from "@/lib/utils";

const CATALOG_PAGE_SIZE = 12;
const TABLE_PAGE_SIZE = 20;

const VALID_SORTS: SortKey[] = [
  "name_asc",
  "price_asc",
  "price_desc",
  "supplier_asc",
];

type ViewMode = "grid" | "table";

function parseSort(raw: string | null): SortKey {
  return raw && VALID_SORTS.includes(raw as SortKey)
    ? (raw as SortKey)
    : "name_asc";
}

function parseView(raw: string | null): ViewMode {
  return raw === "table" ? "table" : "grid";
}

function parsePage(raw: string | null): number {
  const num = Number(raw);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { enabled: tetEnabled } = useTet();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const catalogSectionRef = useRef<HTMLElement>(null);
  const lastWrittenParams = useRef(searchParams.toString());

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [debouncedQuery, setDebouncedQuery] = useState(
    () => searchParams.get("q") ?? "",
  );
  const [sort, setSort] = useState<SortKey>(() =>
    parseSort(searchParams.get("sort")),
  );
  const [view, setView] = useState<ViewMode>(() =>
    parseView(searchParams.get("view")),
  );
  const [page, setPage] = useState(() => parsePage(searchParams.get("page")));
  const [categoryId, setCategoryId] = useState<string | null>(
    () => searchParams.get("cat") || null,
  );
  const [supplierId, setSupplierId] = useState<string | null>(
    () => searchParams.get("sup") || null,
  );

  const [materials, setMaterials] = useState<MaterialWithRelations[]>([]);
  const [materialCount, setMaterialCount] = useState(0);
  const [supplierCount, setSupplierCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMaterial, setSelectedMaterial] =
    useState<MaterialWithRelations | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query), 200);
    return () => window.clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      searchInputRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Re-sync local state when external navigation changes URL (e.g. clicking Logo or Back/Forward)
  useEffect(() => {
    const currentStr = searchParams.toString();
    if (currentStr === lastWrittenParams.current) return;
    lastWrittenParams.current = currentStr;
    const urlQ = searchParams.get("q") ?? "";
    setQuery(urlQ);
    setDebouncedQuery(urlQ);
    setCategoryId(searchParams.get("cat") || null);
    setSupplierId(searchParams.get("sup") || null);
    setSort(parseSort(searchParams.get("sort")));
    setView(parseView(searchParams.get("view")));
    setPage(parsePage(searchParams.get("page")));
  }, [searchParams]);

  useEffect(() => {
    const next = new URLSearchParams();
    const trimmed = debouncedQuery.trim();
    if (trimmed) next.set("q", trimmed);
    if (categoryId) next.set("cat", categoryId);
    if (supplierId) next.set("sup", supplierId);
    if (sort !== "name_asc") next.set("sort", sort);
    if (view !== "grid") next.set("view", view);
    if (page > 1) next.set("page", String(page));

    const nextStr = next.toString();
    if (nextStr !== searchParams.toString()) {
      lastWrittenParams.current = nextStr;
      setSearchParams(next, { replace: true });
    }
  }, [
    debouncedQuery,
    categoryId,
    supplierId,
    sort,
    view,
    page,
    searchParams,
    setSearchParams,
  ]);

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
    const map = new Map<string, { name: string; count: number }>();
    for (const material of materials) {
      const existing = map.get(material.category.id);
      const matches = matchesMaterial(material, debouncedQuery, null, supplierId);
      if (!existing) {
        map.set(material.category.id, {
          name: material.category.name,
          count: matches ? 1 : 0,
        });
      } else if (matches) {
        existing.count += 1;
      }
    }
    return [...map.entries()]
      .map(([id, { name, count }]) => ({ id, name, count }))
      .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [materials, debouncedQuery, supplierId]);

  const suppliers = useMemo(() => {
    const map = new Map<string, { name: string; count: number }>();
    for (const material of materials) {
      const existing = map.get(material.supplier.id);
      const matches = matchesMaterial(material, debouncedQuery, categoryId, null);
      if (!existing) {
        map.set(material.supplier.id, {
          name: material.supplier.name,
          count: matches ? 1 : 0,
        });
      } else if (matches) {
        existing.count += 1;
      }
    }
    return [...map.entries()]
      .map(([id, { name, count }]) => ({ id, name, count }))
      .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [materials, debouncedQuery, categoryId]);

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

  const pageSize = view === "table" ? TABLE_PAGE_SIZE : CATALOG_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const activePage = Math.min(page, totalPages);
  const pageMaterials = visible.slice(
    (activePage - 1) * pageSize,
    activePage * pageSize,
  );

  const prevFilterSig = useRef(
    `${debouncedQuery}|${categoryId ?? ""}|${supplierId ?? ""}|${sort}|${view}`,
  );
  useEffect(() => {
    const sig = `${debouncedQuery}|${categoryId ?? ""}|${supplierId ?? ""}|${sort}|${view}`;
    if (sig !== prevFilterSig.current) {
      prevFilterSig.current = sig;
      setPage(1);
    }
  }, [debouncedQuery, categoryId, supplierId, sort, view]);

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

  function handleExportCsv() {
    if (visible.length === 0) return;
    downloadMaterialsCsv(visible);
    toast.success(copy.catalog.exportCsvSuccess);
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <AppHeader>
        <InputGroup className="h-10 rounded-xl bg-surface/65 shadow-xs focus-within:bg-card">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                if (query) setQuery("");
                else event.currentTarget.blur();
              }
            }}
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
          ) : (
            <InputGroupAddon align="inline-end" className="hidden sm:flex">
              <kbd
                className="pointer-events-none rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground shadow-xs"
                title={copy.catalog.searchShortcutHint}
              >
                /
              </kbd>
            </InputGroupAddon>
          )}
        </InputGroup>
      </AppHeader>

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-5 sm:px-6 lg:py-7"
      >
        {/* Architectural Hero Command Band (Tết Crimson-Gold / Steel-Navy) */}
        <section
          className={cn(
            "relative overflow-hidden rounded-2xl border px-5 py-6 text-hero-foreground shadow-md sm:px-7 sm:py-7",
            tetEnabled
              ? "bg-tet-hero border-amber-400/25 shadow-lg"
              : "border-white/10 bg-hero",
          )}
        >
          {tetEnabled ? (
            <TetHeroArtwork />
          ) : (
            <>
              <div
                className="bg-blueprint-grid pointer-events-none absolute inset-0 text-white/35 opacity-60"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand-accent/18 blur-3xl"
                aria-hidden
              />
            </>
          )}
          <div className="relative flex flex-col gap-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex max-w-xl flex-col gap-2">
                <div
                  className={cn(
                    "inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
                    tetEnabled
                      ? "border-amber-300/35 bg-amber-400/15 text-amber-100"
                      : "border-white/15 bg-white/[0.07] text-hero-muted",
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      tetEnabled ? "bg-amber-300" : "bg-brand-accent",
                    )}
                    aria-hidden
                  />
                  {tetEnabled
                    ? "Chúc Mừng Năm Mới • An Khang Thịnh Vượng — Poong Cheon Vina"
                    : "Công ty TNHH Poong Cheon Vina"}
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-hero-foreground sm:text-3xl">
                  {copy.catalog.title}
                </h1>
                <p className="text-sm leading-relaxed text-hero-muted">
                  {copy.catalog.description}
                </p>
              </div>
              <StatsBar
                materialCount={materialCount}
                supplierCount={supplierCount}
                categoryCount={categories.length}
                loading={loading}
              />
            </div>

            {!loading && categories.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setCategoryId(null)}
                  aria-pressed={categoryId === null}
                  className={cn(
                    "ui-tactile shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-brand-accent",
                    categoryId === null
                      ? "bg-brand-accent font-semibold text-brand-accent-foreground shadow-xs"
                      : "border border-white/12 bg-white/[0.06] text-hero-muted hover:bg-white/[0.12] hover:text-hero-foreground",
                  )}
                >
                  {copy.catalog.allCategories}
                </button>
                {categories.map((cat) => {
                  const active = categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(active ? null : cat.id)}
                      aria-pressed={active}
                      className={cn(
                        "ui-tactile inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-brand-accent",
                        active
                          ? "bg-brand-accent font-semibold text-brand-accent-foreground shadow-xs"
                          : "border border-white/12 bg-white/[0.06] text-hero-muted hover:bg-white/[0.12] hover:text-hero-foreground",
                      )}
                    >
                      <span>{cat.name}</span>
                      <span
                        className={cn(
                          "font-mono text-[11px] tabular-nums",
                          active
                            ? "text-brand-accent-foreground/80"
                            : "text-hero-muted/75",
                        )}
                      >
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </section>

        <div className="flex items-start gap-6">
          <FilterPanel
            className="sticky top-20 hidden w-64 shrink-0 lg:block"
            categories={categories}
            suppliers={suppliers}
            categoryId={categoryId}
            supplierId={supplierId}
            onCategoryChange={setCategoryId}
            onSupplierChange={setSupplierId}
            onReset={resetFilters}
          />

          <section
            ref={catalogSectionRef}
            className="flex min-w-0 flex-1 scroll-mt-20 flex-col gap-4"
            aria-label={copy.catalog.title}
          >
            {/* Unified Workspace Toolbar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <p
                    className="text-sm text-muted-foreground"
                    aria-live="polite"
                  >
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
                </div>

                <div className="flex items-center gap-2">
                  {!loading && visible.length > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleExportCsv}
                    >
                      <Download data-icon="inline-start" />
                      <span className="hidden sm:inline">
                        {copy.catalog.exportCsv}
                      </span>
                    </Button>
                  ) : null}

                  <div
                    role="group"
                    aria-label={copy.catalog.viewMode}
                    className="hidden items-center gap-0.5 rounded-xl border border-border/80 bg-surface/80 p-0.5 md:inline-flex"
                  >
                    <button
                      type="button"
                      onClick={() => setView("grid")}
                      aria-pressed={view === "grid"}
                      aria-label={copy.catalog.viewGrid}
                      title={copy.catalog.viewGrid}
                      className={cn(
                        "ui-tactile flex size-7 cursor-pointer items-center justify-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        view === "grid"
                          ? "bg-card text-primary shadow-xs ring-1 ring-border/70"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <LayoutGrid className="size-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setView("table")}
                      aria-pressed={view === "table"}
                      aria-label={copy.catalog.viewTable}
                      title={copy.catalog.viewTable}
                      className={cn(
                        "ui-tactile flex size-7 cursor-pointer items-center justify-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        view === "table"
                          ? "bg-card text-primary shadow-xs ring-1 ring-border/70"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <TableProperties className="size-3.5" aria-hidden />
                    </button>
                  </div>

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
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                <SortToolbar value={sort} onChange={setSort} />

                {hasActiveFilters ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeCategory ? (
                      <Badge
                        variant="secondary"
                        className="gap-1 bg-primary/10 text-primary hover:bg-primary/15"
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
                        className="gap-1 bg-primary/10 text-primary hover:bg-primary/15"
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
                    <Button
                      type="button"
                      variant="link"
                      size="xs"
                      onClick={resetFilters}
                    >
                      {copy.catalog.clearFilters}
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>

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
              <Empty className="min-h-72 rounded-2xl border bg-card">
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
              <Empty className="min-h-72 rounded-2xl border bg-card">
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
              view === "table" ? (
                <>
                  <div className="hidden md:block">
                    <MaterialTable
                      materials={pageMaterials}
                      onSelect={setSelectedMaterial}
                    />
                  </div>
                  <ul className="grid gap-4 sm:grid-cols-2 md:hidden">
                    {pageMaterials.map((material) => (
                      <li key={material.id}>
                        <MaterialCard
                          material={material}
                          onSelect={setSelectedMaterial}
                        />
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {pageMaterials.map((material) => (
                    <li key={material.id}>
                      <MaterialCard
                        material={material}
                        onSelect={setSelectedMaterial}
                      />
                    </li>
                  ))}
                </ul>
              )
            ) : null}

            {!loading && !error && visible.length > 0 ? (
              <DataPagination
                page={activePage}
                totalPages={totalPages}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  catalogSectionRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
              />
            ) : null}
          </section>
        </div>
      </main>

      <MaterialDetailDialog
        material={selectedMaterial}
        open={selectedMaterial !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedMaterial(null);
        }}
      />
    </div>
  );
}
