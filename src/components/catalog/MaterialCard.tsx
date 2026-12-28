import { useState } from "react";
import { Check, Copy, Factory, FileText, Hash } from "lucide-react";
import { toast } from "sonner";
import type { MaterialWithRelations } from "@/lib/domain";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { copy } from "@/lib/copy";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  onSelect?: (material: MaterialWithRelations) => void;
};

export function MaterialCard({ material, onSelect }: MaterialCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopyCode(event: React.MouseEvent) {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(material.productCode);
      setCopied(true);
      toast.success(copy.catalog.copyCodeSuccess);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error(copy.common.error);
    }
  }

  return (
    <Card
      className="h-full transition-[box-shadow,ring-color,transform] duration-200 ease-out hover:shadow-md hover:ring-primary/35"
    >
      <CardHeader>
        <CardTitle>
          <button
            type="button"
            onClick={() => onSelect?.(material)}
            className="group/title flex w-full cursor-pointer items-start gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              className="mt-0.5 h-5 w-1 shrink-0 rounded-full bg-brand-accent transition-transform duration-150 group-hover/title:scale-y-110"
              aria-hidden
            />
            <span className="line-clamp-2 group-hover/title:text-primary">
              {material.name}
            </span>
          </button>
        </CardTitle>
        <CardDescription className="flex items-center gap-1 font-mono text-xs">
          <Hash className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{material.productCode}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="ml-0.5 text-muted-foreground hover:text-foreground"
            aria-label={`${copy.catalog.copyCode}: ${material.productCode}`}
            title={copy.catalog.copyCode}
            onClick={(event) => void handleCopyCode(event)}
          >
            {copied ? <Check className="text-success" /> : <Copy />}
          </Button>
        </CardDescription>
        <CardAction>
          <Badge variant="secondary">{material.unit.name}</Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline">{material.category.name}</Badge>
          {material.note ? (
            <Badge
              variant="secondary"
              className="gap-1 bg-brand-accent/15 text-foreground"
            >
              <FileText className="size-3" aria-hidden />
              {copy.admin.note}
            </Badge>
          ) : null}
        </div>

        {material.specification ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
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
          <p className="text-xl font-semibold tracking-tight tabular-nums text-primary">
            {formatMoneyVnd(material.currentUnitPrice)}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <p className="text-right text-xs text-muted-foreground">
            {copy.catalog.priceUpdatedAt}
            <br />
            <span className="tabular-nums">
              {formatDateTimeVi(material.priceUpdatedAt)}
            </span>
          </p>
        </div>
      </CardFooter>
    </Card>
  );
}
