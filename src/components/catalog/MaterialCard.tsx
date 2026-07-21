import { Factory, Hash } from "lucide-react";
import type { MaterialWithRelations } from "@/lib/domain";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { copy } from "@/lib/copy";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type MaterialCardProps = {
  material: MaterialWithRelations;
};

export function MaterialCard({ material }: MaterialCardProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>
          <span className="flex items-start gap-2">
            <span
              className="mt-0.5 h-5 w-1 shrink-0 rounded-full bg-brand-accent"
              aria-hidden
            />
            <span>{material.name}</span>
          </span>
        </CardTitle>
        <CardDescription className="flex items-center gap-1.5 font-mono text-xs">
          <Hash className="size-3.5" aria-hidden />
          {material.productCode}
        </CardDescription>
        <CardAction>
          <Badge variant="secondary">{material.unit.name}</Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline">{material.category.name}</Badge>
        </div>

        {material.specification ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {material.specification}
          </p>
        ) : null}

        <div className="mt-auto flex items-center gap-2 text-sm text-muted-foreground">
          <Factory className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{material.supplier.name}</span>
        </div>
      </CardContent>

      <CardFooter className="justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{copy.catalog.unitPrice}</p>
          <p className="text-xl font-semibold tabular-nums text-primary">
            {formatMoneyVnd(material.currentUnitPrice)}
          </p>
        </div>
        <p className="shrink-0 text-right text-xs text-muted-foreground">
          {copy.catalog.priceUpdatedAt}
          <br />
          <span className="tabular-nums">
            {formatDateTimeVi(material.priceUpdatedAt)}
          </span>
        </p>
      </CardFooter>
    </Card>
  );
}
