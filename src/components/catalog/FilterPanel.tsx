import { useId } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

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
  return (
    <section className="flex flex-col gap-2" aria-labelledby={id}>
      <h3
        id={id}
        className="text-xs font-semibold tracking-wide text-muted-foreground uppercase"
      >
        {title}
      </h3>
      <ul className="flex flex-col gap-0.5">
        <li>
          <Button
            type="button"
            variant={value === null ? "secondary" : "ghost"}
            size="sm"
            className="w-full justify-start"
            onClick={() => onChange(null)}
            aria-pressed={value === null}
          >
            {allLabel}
          </Button>
        </li>
        {options.map((option) => (
          <li key={option.id}>
            <Button
              type="button"
              variant={value === option.id ? "secondary" : "ghost"}
              size="sm"
              className="w-full justify-start"
              onClick={() => onChange(option.id)}
              aria-pressed={value === option.id}
            >
              <span className="truncate">{option.name}</span>
            </Button>
          </li>
        ))}
        {options.length === 0 ? (
          <li className="px-2 py-1 text-xs text-muted-foreground">
            {copy.common.comingSoon}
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
