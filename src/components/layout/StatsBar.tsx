import { Factory, Package } from "lucide-react";
import { copy } from "@/lib/copy";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type StatsBarProps = {
  materialCount: number;
  supplierCount: number;
  loading?: boolean;
};

const stats = [
  { key: "materials", label: copy.catalog.statsItems, icon: Package },
  { key: "suppliers", label: copy.catalog.statsSuppliers, icon: Factory },
] as const;

export function StatsBar({
  materialCount,
  supplierCount,
  loading = false,
}: StatsBarProps) {
  const values = { materials: materialCount, suppliers: supplierCount };

  return (
    <div className="grid grid-cols-2 gap-2 sm:min-w-md">
      {stats.map(({ key, label, icon: Icon }) => (
        <Card key={key} size="sm" className="min-w-0">
          <CardHeader className="gap-0.5">
            <CardDescription className="truncate">{label}</CardDescription>
            <CardTitle>
              {loading ? (
                <Skeleton className="mt-1 h-7 w-16" />
              ) : (
                <span className="text-2xl font-semibold tabular-nums">
                  {values[key].toLocaleString("vi-VN")}
                </span>
              )}
            </CardTitle>
            <CardAction>
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4" aria-hidden />
              </span>
            </CardAction>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
