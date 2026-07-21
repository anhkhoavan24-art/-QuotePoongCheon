import { ArrowUpDown } from "lucide-react";
import { copy } from "@/lib/copy";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";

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
      <span className="flex shrink-0 items-center gap-2 text-sm font-medium text-muted-foreground">
        <ArrowUpDown className="size-4" aria-hidden />
        {copy.catalog.sortLabel}
      </span>
      <div className="min-w-0 overflow-x-auto pb-1">
        <ToggleGroup
          value={[value]}
          onValueChange={(next) => {
            const selected = next[0] as SortKey | undefined;
            if (selected) onChange(selected);
          }}
          variant="outline"
          size="sm"
          spacing={1}
          aria-label={copy.catalog.sortLabel}
        >
          {OPTIONS.map((option) => (
            <ToggleGroupItem key={option.key} value={option.key}>
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  );
}
