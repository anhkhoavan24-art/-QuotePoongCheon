import { Factory, Package, Tags } from "lucide-react";
import { copy } from "@/lib/copy";
import { Skeleton } from "@/components/ui/skeleton";

type StatsBarProps = {
  materialCount: number;
  supplierCount: number;
  categoryCount?: number;
  loading?: boolean;
};

export function StatsBar({
  materialCount,
  supplierCount,
  categoryCount,
  loading = false,
}: StatsBarProps) {
  const items = [
    {
      key: "materials",
      label: copy.catalog.statsItems,
      value: materialCount,
      icon: Package,
    },
    {
      key: "suppliers",
      label: copy.catalog.statsSuppliers,
      value: supplierCount,
      icon: Factory,
    },
    ...(typeof categoryCount === "number"
      ? [
          {
            key: "categories",
            label: copy.catalog.categories.toLowerCase(),
            value: categoryCount,
            icon: Tags,
          },
        ]
      : []),
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:min-w-[27.5rem]">
      {items.map(({ key, label, value, icon: Icon }) => (
        <div
          key={key}
          className="flex flex-col justify-between gap-2 rounded-xl border border-white/12 bg-white/[0.06] px-3 py-3 backdrop-blur-xs"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-xs font-medium whitespace-nowrap text-hero-muted capitalize">
              {label}
            </span>
            <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-brand-accent/20 text-brand-accent">
              <Icon className="size-3.5" aria-hidden />
            </span>
          </div>
          {loading ? (
            <Skeleton className="h-7 w-14 bg-white/15" />
          ) : (
            <span className="text-2xl font-bold tracking-tight tabular-nums text-hero-foreground">
              {value.toLocaleString("vi-VN")}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
