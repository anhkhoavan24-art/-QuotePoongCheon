import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type FilterOption = {
  id: string;
  name: string;
};

type FilterPanelProps = {
  categories: FilterOption[];
  suppliers: FilterOption[];
  categoryId: string | null;
  supplierId: string | null;
  onCategoryChange: (id: string | null) => void;
  onSupplierChange: (id: string | null) => void;
  className?: string;
};

function FilterList({
  title,
  allLabel,
  options,
  value,
  onChange,
}: {
  title: string;
  allLabel: string;
  options: FilterOption[];
  value: string | null;
  onChange: (id: string | null) => void;
}) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h3>
      <ul className="space-y-0.5">
        <li>
          <Button
            type="button"
            variant={value === null ? "secondary" : "ghost"}
            size="sm"
            className="h-8 w-full justify-start font-normal"
            onClick={() => onChange(null)}
            aria-pressed={value === null}
          >
            {allLabel}
          </Button>
        </li>
        {options.map((opt) => (
          <li key={opt.id}>
            <Button
              type="button"
              variant={value === opt.id ? "secondary" : "ghost"}
              size="sm"
              className="h-8 w-full justify-start font-normal"
              onClick={() => onChange(opt.id)}
              aria-pressed={value === opt.id}
            >
              {opt.name}
            </Button>
          </li>
        ))}
        {options.length === 0 ? (
          <li className="px-2 py-1 text-xs text-muted-foreground">
            {copy.common.comingSoon}
          </li>
        ) : null}
      </ul>
    </div>
  );
}

/**
 * Desktop sidebar filters. Mobile uses Sheet wrapping this panel.
 * Single control for supplier (no duplicate dropdown).
 */
export function FilterPanel({
  categories,
  suppliers,
  categoryId,
  supplierId,
  onCategoryChange,
  onSupplierChange,
  className,
}: FilterPanelProps) {
  return (
    <aside className={cn("space-y-6", className)} aria-label={copy.catalog.filters}>
      <FilterList
        title={copy.catalog.categories}
        allLabel={copy.catalog.allCategories}
        options={categories}
        value={categoryId}
        onChange={onCategoryChange}
      />
      <FilterList
        title={copy.catalog.suppliers}
        allLabel={copy.catalog.allSuppliers}
        options={suppliers}
        value={supplierId}
        onChange={onSupplierChange}
      />
    </aside>
  );
}
