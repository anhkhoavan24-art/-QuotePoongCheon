import type { MaterialWithRelations } from "@/lib/domain";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { copy } from "@/lib/copy";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type MaterialCardProps = {
  material: MaterialWithRelations;
};

export function MaterialCard({ material }: MaterialCardProps) {
  return (
    <Card size="sm" className="h-full">
      <CardContent className="flex h-full flex-col gap-2 pt-(--card-spacing)">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-base leading-snug font-medium text-foreground">
            {material.name}
          </h3>
          <Badge variant="secondary" className="shrink-0 font-normal">
            {material.unit.name}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>
            {copy.catalog.productCode}:{" "}
            <span className="text-foreground">{material.productCode}</span>
          </span>
          <span>
            {copy.catalog.supplier}:{" "}
            <span className="text-foreground">{material.supplier.name}</span>
          </span>
        </div>

        {material.specification ? (
          <p className="text-sm text-muted-foreground">
            {material.specification}
          </p>
        ) : null}

        <div className="mt-auto border-t border-border pt-2">
          <p className="text-lg font-semibold tabular-nums text-foreground">
            {formatMoneyVnd(material.currentUnitPrice)}
          </p>
          <p className="text-xs text-muted-foreground">
            {copy.catalog.priceUpdatedAt}:{" "}
            {formatDateTimeVi(material.priceUpdatedAt)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
