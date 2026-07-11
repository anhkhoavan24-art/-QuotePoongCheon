import { useState } from "react";
import { Search } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { StatsBar } from "@/components/layout/StatsBar";
import { FilterPanel } from "@/components/catalog/FilterPanel";
import { MobileFilters } from "@/components/catalog/MobileFilters";
import {
  SortToolbar,
  type SortKey,
} from "@/components/catalog/SortToolbar";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { copy } from "@/lib/copy";

/**
 * Public catalog shell (PR2).
 * Search/filter/sort UI ready; data from repository in PR3–PR4.
 */
export function CatalogPage() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("name_asc");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [supplierId, setSupplierId] = useState<string | null>(null);

  // Placeholder counts until LocalAdapter (PR3)
  const materialCount = 0;
  const supplierCount = 0;
  const categories: { id: string; name: string }[] = [];
  const suppliers: { id: string; name: string }[] = [];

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
          <StatsBar
            materialCount={materialCount}
            supplierCount={supplierCount}
          />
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

            <Card size="sm">
              <CardHeader className="border-b">
                <CardTitle>{copy.catalog.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-4 text-muted-foreground">
                <p>{copy.catalog.empty}</p>
                <p className="text-xs">{copy.catalog.placeholderNote}</p>
                {query || categoryId || supplierId ? (
                  <p className="text-xs">
                    {copy.catalog.noResults}
                    {query ? ` · “${query}”` : null}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
