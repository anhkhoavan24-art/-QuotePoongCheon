import { Package, Factory } from "lucide-react";
import { copy } from "@/lib/copy";

type StatsBarProps = {
  materialCount: number;
  supplierCount: number;
};

/**
 * System-wide totals (not filtered by search/category).
 * Counts wire to repository in PR3+.
 */
export function StatsBar({ materialCount, supplierCount }: StatsBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm sm:gap-6">
      <div className="flex items-center gap-2 text-foreground">
        <Package className="size-4 text-muted-foreground" aria-hidden />
        <span className="font-semibold tabular-nums">
          {materialCount.toLocaleString("vi-VN")}
        </span>
        <span className="text-muted-foreground">{copy.catalog.statsItems}</span>
      </div>
      <div className="flex items-center gap-2 text-foreground">
        <Factory className="size-4 text-muted-foreground" aria-hidden />
        <span className="font-semibold tabular-nums">
          {supplierCount.toLocaleString("vi-VN")}
        </span>
        <span className="text-muted-foreground">{copy.catalog.statsSuppliers}</span>
      </div>
    </div>
  );
}
