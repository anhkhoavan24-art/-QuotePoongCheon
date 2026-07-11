import { copy } from "@/lib/copy";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type SortKey =
  | "name_asc"
  | "price_asc"
  | "price_desc"
  | "supplier_asc";

const OPTIONS: { key: SortKey; label: string }[] = [
  { key: "name_asc", label: copy.catalog.sortNameAsc },
  { key: "price_asc", label: copy.catalog.sortPriceAsc },
  { key: "price_desc", label: copy.catalog.sortPriceDesc },
  { key: "supplier_asc", label: copy.catalog.sortSupplier },
];

type SortToolbarProps = {
  value: SortKey;
  onChange: (key: SortKey) => void;
};

export function SortToolbar({ value, onChange }: SortToolbarProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <span className="shrink-0 text-sm font-medium text-muted-foreground">
        {copy.catalog.sortLabel}
      </span>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={copy.catalog.sortLabel}>
        {OPTIONS.map((opt) => (
          <Button
            key={opt.key}
            type="button"
            size="sm"
            variant={value === opt.key ? "default" : "outline"}
            className={cn(value === opt.key && "pointer-events-none")}
            onClick={() => onChange(opt.key)}
            aria-pressed={value === opt.key}
          >
            {opt.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
