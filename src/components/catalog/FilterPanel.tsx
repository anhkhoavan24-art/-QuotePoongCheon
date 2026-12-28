import { useId, useMemo, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { copy } from "@/lib/copy";
import { normalizeVietnamese, type PriceRangeKey } from "@/lib/search";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

export type FilterOption = {
  id: string;
  name: string;
  count?: number;
};

const PRICE_RANGE_OPTIONS: { key: PriceRangeKey; label: string }[] = [
  { key: "all", label: copy.catalog.priceAll },
  { key: "under_100k", label: copy.catalog.priceUnder100k },
  { key: "100k_500k", label: copy.catalog.price100kTo500k },
  { key: "500k_2m", label: copy.catalog.price500kTo2m },
  { key: "over_2m", label: copy.catalog.priceOver2m },
];

type FilterPanelProps = {
  categories: FilterOption[];
  suppliers: FilterOption[];
  categoryId: string | null;
  supplierId: string | null;
  priceRange?: PriceRangeKey;
  onCategoryChange: (id: string | null) => void;
  onSupplierChange: (id: string | null) => void;
  onPriceRangeChange?: (range: PriceRangeKey) => void;
  onReset: () => void;
  embedded?: boolean;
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
    <section className="flex flex-col gap-2.5" aria-labelledby={id}>
      <div className="flex items-center justify-between gap-2 px-1">
        <h3
          id={id}
          className="text-xs font-semibold text-foreground/80"
        >
          {title}
        </h3>
        {options.length > 0 ? (
          <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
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
            className="h-8 bg-surface/60 pl-8 text-xs"
          />
        </div>
      ) : null}

      <ul className="scrollbar-subtle flex max-h-80 flex-col gap-0.5 overflow-y-auto pr-1">
        {!filterQuery ? (
          <li>
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-pressed={value === null}
              className={cn(
                "ui-tactile flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring",
                value === null
                  ? "bg-primary/10 font-semibold text-primary"
                  : "text-foreground/80 hover:bg-muted/80 hover:text-foreground",
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full transition-colors",
                    value === null ? "bg-brand-accent" : "bg-transparent",
                  )}
                  aria-hidden
                />
                <span className="truncate">{allLabel}</span>
              </span>
            </button>
          </li>
        ) : null}
        {filteredOptions.map((option) => {
          const active = value === option.id;
          return (
            <li key={option.id}>
              <button
                type="button"
                onClick={() => onChange(option.id)}
                aria-pressed={active}
                className={cn(
                  "ui-tactile flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-foreground/80 hover:bg-muted/80 hover:text-foreground",
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      "size-1.5 shrink-0 rounded-full transition-colors",
                      active ? "bg-brand-accent" : "bg-transparent",
                    )}
                    aria-hidden
                  />
                  <span className="truncate">{option.name}</span>
                </span>
                {typeof option.count === "number" ? (
                  <span
                    className={cn(
                      "shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums",
                      active
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground",
                    )}
                  >
                    {option.count}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
        {options.length === 0 ? (
          <li className="px-2.5 py-1.5 text-xs text-muted-foreground">
            {copy.catalog.noFilterOptions}
          </li>
        ) : filteredOptions.length === 0 ? (
          <li className="px-2.5 py-1.5 text-xs text-muted-foreground">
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
  priceRange = "all",
  onCategoryChange,
  onSupplierChange,
  onPriceRangeChange,
  onReset,
  embedded = false,
  className,
}: FilterPanelProps) {
  const filterId = useId();
  const hasActiveFilters =
    categoryId !== null || supplierId !== null || priceRange !== "all";

  const content = (
    <>
      {!embedded ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <SlidersHorizontal className="size-3.5" aria-hidden />
              </span>
              {copy.catalog.filters}
            </div>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                title={copy.catalog.clearFilters}
                aria-label={copy.catalog.clearFilters}
                onClick={onReset}
                className="text-muted-foreground hover:text-foreground"
              >
                <RotateCcw data-icon="inline-start" />
                {copy.catalog.clearFilters}
              </Button>
            ) : null}
          </div>

          <Separator />
        </>
      ) : null}

      <FilterList
        id={`${filterId}-category`}
        title={copy.catalog.categories}
        allLabel={copy.catalog.allCategories}
        options={categories}
        value={categoryId}
        onChange={onCategoryChange}
      />

      {onPriceRangeChange ? (
        <>
          <Separator />
          <section
            className="flex flex-col gap-2"
            aria-labelledby={`${filterId}-price`}
          >
            <h3
              id={`${filterId}-price`}
              className="px-1 text-xs font-semibold text-foreground/80"
            >
              {copy.catalog.priceRange}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {PRICE_RANGE_OPTIONS.map((option) => {
                const active = priceRange === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => onPriceRangeChange(option.key)}
                    aria-pressed={active}
                    className={cn(
                      "ui-tactile cursor-pointer rounded-lg border px-2 py-1 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "border-primary/40 bg-primary/10 font-semibold text-primary"
                        : "border-border/70 bg-surface/60 text-muted-foreground hover:border-border hover:text-foreground",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </section>
        </>
      ) : null}

      <Separator />

      <FilterList
        id={`${filterId}-supplier`}
        title={copy.catalog.suppliers}
        allLabel={copy.catalog.allSuppliers}
        options={suppliers}
        value={supplierId}
        onChange={onSupplierChange}
      />
    </>
  );

  return (
    <aside className={cn("min-w-0", className)} aria-label={copy.catalog.filters}>
      {embedded ? (
        <div className="flex flex-col gap-4">{content}</div>
      ) : (
        <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          {content}
        </div>
      )}
    </aside>
  );
}
