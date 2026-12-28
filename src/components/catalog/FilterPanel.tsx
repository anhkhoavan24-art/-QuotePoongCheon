import { useId, useMemo, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { copy } from "@/lib/copy";
import { normalizeVietnamese } from "@/lib/search";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

export type FilterOption = {
  id: string;
  name: string;
  count?: number;
};

type FilterPanelProps = {
  categories: FilterOption[];
  suppliers: FilterOption[];
  categoryId: string | null;
  supplierId: string | null;
  onCategoryChange: (id: string | null) => void;
  onSupplierChange: (id: string | null) => void;
  onReset: () => void;
  className?: string;
};

function FilterList({
  title,
  id,
  allLabel,
  options,
  value,
  onChange,
}: {
  title: string;
  id: string;
  allLabel: string;
  options: FilterOption[];
  value: string | null;
  onChange: (id: string | null) => void;
}) {
  const [filterQuery, setFilterQuery] = useState("");
  const showSearch = options.length > 8;

  const filteredOptions = useMemo(() => {
    const q = normalizeVietnamese(filterQuery);
    if (!q) return options;
    return options.filter((opt) => normalizeVietnamese(opt.name).includes(q));
  }, [options, filterQuery]);

  return (
    <section className="flex flex-col gap-2" aria-labelledby={id}>
      <div className="flex items-center justify-between gap-2">
        <h3
          id={id}
          className="text-xs font-semibold tracking-wide text-muted-foreground uppercase"
        >
          {title}
        </h3>
        {options.length > 0 ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {options.length}
          </span>
        ) : null}
      </div>

      {showSearch ? (
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={filterQuery}
            onChange={(event) => setFilterQuery(event.target.value)}
            placeholder={copy.catalog.filterSearchPlaceholder}
            aria-label={`${copy.catalog.filterSearchPlaceholder} ${title}`}
            className="h-7 pl-7 text-xs"
          />
        </div>
      ) : null}

      <ul className="flex max-h-60 flex-col gap-0.5 overflow-y-auto pr-0.5">
        {!filterQuery ? (
          <li>
            <Button
              type="button"
              variant={value === null ? "secondary" : "ghost"}
              size="sm"
              className="w-full justify-between"
              onClick={() => onChange(null)}
              aria-pressed={value === null}
            >
              <span className="truncate">{allLabel}</span>
            </Button>
          </li>
        ) : null}
        {filteredOptions.map((option) => (
          <li key={option.id}>
            <Button
              type="button"
              variant={value === option.id ? "secondary" : "ghost"}
              size="sm"
              className="w-full justify-between gap-2"
              onClick={() => onChange(option.id)}
              aria-pressed={value === option.id}
            >
              <span className="truncate">{option.name}</span>
              {typeof option.count === "number" ? (
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {option.count}
                </span>
              ) : null}
            </Button>
          </li>
        ))}
        {options.length === 0 ? (
          <li className="px-2 py-1 text-xs text-muted-foreground">
            {copy.catalog.noFilterOptions}
          </li>
        ) : filteredOptions.length === 0 ? (
          <li className="px-2 py-1 text-xs text-muted-foreground">
            {copy.catalog.noFilterMatch}
          </li>
        ) : null}
      </ul>
    </section>
  );
}

export function FilterPanel({
  categories,
  suppliers,
  categoryId,
  supplierId,
  onCategoryChange,
  onSupplierChange,
  onReset,
  className,
}: FilterPanelProps) {
  const filterId = useId();
  const hasActiveFilters = categoryId !== null || supplierId !== null;

  return (
    <aside className={cn("min-w-0", className)} aria-label={copy.catalog.filters}>
      <Card size="sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-primary" aria-hidden />
            {copy.catalog.filters}
          </CardTitle>
          {hasActiveFilters ? (
            <CardAction>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                title={copy.catalog.clearFilters}
                aria-label={copy.catalog.clearFilters}
                onClick={onReset}
              >
                <RotateCcw />
                <span className="sr-only">{copy.catalog.clearFilters}</span>
              </Button>
            </CardAction>
          ) : null}
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <FilterList
            id={`${filterId}-category`}
            title={copy.catalog.categories}
            allLabel={copy.catalog.allCategories}
            options={categories}
            value={categoryId}
            onChange={onCategoryChange}
          />
          <Separator />
          <FilterList
            id={`${filterId}-supplier`}
            title={copy.catalog.suppliers}
            allLabel={copy.catalog.allSuppliers}
            options={suppliers}
            value={supplierId}
            onChange={onSupplierChange}
          />
        </CardContent>
      </Card>
    </aside>
  );
}
