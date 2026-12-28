import { useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { copy } from "@/lib/copy";
import type { PriceRangeKey } from "@/lib/search";
import {
  FilterPanel,
  type FilterOption,
} from "@/components/catalog/FilterPanel";

type MobileFiltersProps = {
  categories: FilterOption[];
  suppliers: FilterOption[];
  categoryId: string | null;
  supplierId: string | null;
  priceRange?: PriceRangeKey;
  onCategoryChange: (id: string | null) => void;
  onSupplierChange: (id: string | null) => void;
  onPriceRangeChange?: (range: PriceRangeKey) => void;
  onReset: () => void;
};

export function MobileFilters({
  categories,
  suppliers,
  categoryId,
  supplierId,
  priceRange = "all",
  onCategoryChange,
  onSupplierChange,
  onPriceRangeChange,
  onReset,
}: MobileFiltersProps) {
  const [open, setOpen] = useState(false);
  const activeCount =
    Number(categoryId !== null) +
    Number(supplierId !== null) +
    Number(priceRange !== "all");

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="lg:hidden"
            aria-label={copy.catalog.openFilters}
          />
        }
      >
        <SlidersHorizontal data-icon="inline-start" />
        {copy.catalog.filters}
        {activeCount > 0 ? <Badge variant="secondary">{activeCount}</Badge> : null}
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex w-[min(100%,22rem)] flex-col gap-0 p-0"
      >
        <SheetHeader className="border-b border-border px-4 py-3">
          <SheetTitle>{copy.catalog.filters}</SheetTitle>
          <SheetDescription>{copy.catalog.filterDescription}</SheetDescription>
        </SheetHeader>
        <div className="scrollbar-subtle flex-1 overflow-y-auto p-4">
          <FilterPanel
            embedded
            categories={categories}
            suppliers={suppliers}
            categoryId={categoryId}
            supplierId={supplierId}
            priceRange={priceRange}
            onCategoryChange={onCategoryChange}
            onSupplierChange={onSupplierChange}
            onPriceRangeChange={onPriceRangeChange}
            onReset={onReset}
          />
        </div>
        <SheetFooter className="border-t border-border p-4 sm:flex-row">
          {activeCount > 0 ? (
            <Button type="button" variant="outline" onClick={onReset}>
              <RotateCcw data-icon="inline-start" />
              {copy.catalog.clearFilters}
            </Button>
          ) : null}
          <SheetClose render={<Button type="button" className="flex-1" />}>
            {copy.catalog.applyFilters}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
