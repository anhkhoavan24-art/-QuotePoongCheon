import { useState } from "react";
import { Check, Copy, Eye } from "lucide-react";
import { toast } from "sonner";
import type { MaterialWithRelations } from "@/lib/domain";
import { copy } from "@/lib/copy";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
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
  onSelect: (material: MaterialWithRelations) => void;
};

export function MaterialTable({ materials, onSelect }: MaterialTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleCopyCode(event: React.MouseEvent, material: MaterialWithRelations) {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(material.productCode);
      setCopiedId(material.id);
      toast.success(copy.catalog.copyCodeSuccess);
      window.setTimeout(() => setCopiedId((prev) => (prev === material.id ? null : prev)), 1600);
    } catch {
      toast.error(copy.common.error);
    }
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>{copy.admin.name}</TableHead>
            <TableHead>{copy.catalog.productCode}</TableHead>
            <TableHead>{copy.catalog.categories}</TableHead>
            <TableHead>{copy.catalog.suppliers}</TableHead>
            <TableHead>{copy.catalog.unit}</TableHead>
            <TableHead className="text-right">{copy.catalog.unitPrice}</TableHead>
            <TableHead className="w-12 text-right">{copy.admin.actions}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {materials.map((material) => (
            <TableRow
              key={material.id}
              className="cursor-pointer transition-colors hover:bg-muted/40"
              onClick={() => onSelect(material)}
            >
              <TableCell className="max-w-72">
                <div className="flex items-start gap-2">
                  <span
                    className="mt-1 h-4 w-1 shrink-0 rounded-full bg-brand-accent"
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <div className="truncate font-medium text-foreground">
                      {material.name}
                    </div>
                    {material.specification ? (
                      <div className="truncate text-xs text-muted-foreground">
                        {material.specification}
                      </div>
                    ) : null}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1 font-mono text-xs">
                  <span>{material.productCode}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`${copy.catalog.copyCode}: ${material.productCode}`}
                    title={copy.catalog.copyCode}
                    onClick={(event) => void handleCopyCode(event, material)}
                  >
                    {copiedId === material.id ? (
                      <Check className="text-success" />
                    ) : (
                      <Copy />
                    )}
                  </Button>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{material.category.name}</Badge>
              </TableCell>
              <TableCell className="max-w-44 truncate text-sm text-muted-foreground">
                {material.supplier.name}
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{material.unit.name}</Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="font-semibold tabular-nums text-primary">
                  {formatMoneyVnd(material.currentUnitPrice)}
                </div>
                <div className="text-xs tabular-nums text-muted-foreground">
                  {formatDateTimeVi(material.priceUpdatedAt)}
                </div>
              </TableCell>
              <TableCell className="text-right">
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
                  <Eye />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
