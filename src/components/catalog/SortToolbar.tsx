import { ArrowUpDown } from "lucide-react";
import { copy } from "@/lib/copy";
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
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <ArrowUpDown className="size-3.5" aria-hidden />
        {copy.catalog.sortLabel}
      </span>
      <div
        role="group"
        aria-label={copy.catalog.sortLabel}
        className="scrollbar-subtle inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-border/80 bg-surface/80 p-1"
      >
        {OPTIONS.map((option) => {
          const active = value === option.key;
          return (
            <button
              key={option.key}
              type="button"
              onClick={() => onChange(option.key)}
              aria-pressed={active}
              className={cn(
                "ui-tactile shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-card text-primary shadow-xs ring-1 ring-border/70"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
