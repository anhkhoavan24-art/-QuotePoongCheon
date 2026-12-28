import { useState } from "react";
import { ArrowUpRight, Check, Copy, Plus } from "lucide-react";
import { toast } from "sonner";
import type { MaterialWithRelations } from "@/lib/domain";
import { copy } from "@/lib/copy";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { HighlightText } from "@/components/catalog/HighlightText";
import { useQuoteCart } from "@/lib/quote-cart-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type MaterialTableProps = {
  materials: MaterialWithRelations[];
  highlightQuery?: string;
  onSelect: (material: MaterialWithRelations) => void;
};

export function MaterialTable({
  materials,
  highlightQuery = "",
  onSelect,
}: MaterialTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { hasItem, addItem } = useQuoteCart();

  async function handleCopyCode(
    event: React.MouseEvent,
    material: MaterialWithRelations,
  ) {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(material.productCode);
      setCopiedId(material.id);
      toast.success(copy.catalog.copyCodeSuccess);
      window.setTimeout(
        () => setCopiedId((prev) => (prev === material.id ? null : prev)),
        1600,
      );
    } catch {
      toast.error(copy.common.error);
    }
  }

  return (
    <div className="scrollbar-subtle overflow-x-auto rounded-2xl border border-border/80 bg-card shadow-xs">
      <Table>
        <TableHeader className="bg-surface/80">
          <TableRow>
            <TableHead className="font-semibold text-foreground/80">
              {copy.admin.name}
            </TableHead>
            <TableHead className="font-semibold text-foreground/80">
              {copy.catalog.productCode}
            </TableHead>
            <TableHead className="hidden font-semibold text-foreground/80 xl:table-cell">
              {copy.catalog.categories}
            </TableHead>
            <TableHead className="font-semibold text-foreground/80">
              {copy.catalog.suppliers}
            </TableHead>
            <TableHead className="font-semibold text-foreground/80">
              {copy.catalog.unit}
            </TableHead>
            <TableHead className="text-right font-semibold text-foreground/80">
              {copy.catalog.unitPrice}
            </TableHead>
            <TableHead className="w-10 text-right font-semibold text-foreground/80">
              <span className="sr-only">{copy.admin.actions}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {materials.map((material) => (
            <TableRow
              key={material.id}
              className="group cursor-pointer transition-colors hover:bg-primary/[0.04]"
              onClick={() => onSelect(material)}
            >
              <TableCell className="max-w-52 xl:max-w-68">
                <div className="flex items-start gap-2">
                  <span
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-accent"
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-foreground group-hover:text-primary">
                      <HighlightText
                        text={material.name}
                        query={highlightQuery}
                      />
                    </div>
                    {material.specification ? (
                      <div className="truncate text-xs text-muted-foreground">
                        <HighlightText
                          text={material.specification}
                          query={highlightQuery}
                        />
                      </div>
                    ) : null}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-surface/70 px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                  <span>
                    <HighlightText
                      text={material.productCode}
                      query={highlightQuery}
                    />
                  </span>
                  <button
                    type="button"
                    aria-label={`${copy.catalog.copyCode}: ${material.productCode}`}
                    title={copy.catalog.copyCode}
                    onClick={(event) => void handleCopyCode(event, material)}
                    className="inline-flex size-4 cursor-pointer items-center justify-center rounded hover:bg-muted hover:text-foreground"
                  >
                    {copiedId === material.id ? (
                      <Check className="size-3 text-success" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                  </button>
                </div>
              </TableCell>
              <TableCell className="hidden xl:table-cell">
                <span className="inline-flex rounded-md bg-primary/[0.08] px-2 py-0.5 text-xs font-medium text-primary">
                  {material.category.name}
                </span>
              </TableCell>
              <TableCell className="max-w-36 truncate text-sm text-muted-foreground xl:max-w-44">
                {material.supplier.name}
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{material.unit.name}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="font-bold tabular-nums text-primary">
                  {formatMoneyVnd(material.currentUnitPrice)}
                </div>
                <div className="text-[11px] tabular-nums text-muted-foreground">
                  {formatDateTimeVi(material.priceUpdatedAt)}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${copy.catalog.addToQuote}: ${material.name}`}
                    title={copy.catalog.addToQuote}
                    className={
                      hasItem(material.id) ? "text-success" : undefined
                    }
                    onClick={(event) => {
                      event.stopPropagation();
                      addItem(material, 1);
                      toast.success(
                        `${copy.catalog.addedToQuoteToast} (${material.name})`,
                      );
                    }}
                  >
                    {hasItem(material.id) ? <Check /> : <Plus />}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${copy.catalog.viewDetails}: ${material.name}`}
                    title={copy.catalog.viewDetails}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelect(material);
                    }}
                  >
                    <ArrowUpRight />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
