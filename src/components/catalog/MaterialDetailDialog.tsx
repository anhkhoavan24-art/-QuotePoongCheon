import { useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Factory,
  FileText,
  Hash,
  Ruler,
  Tags,
} from "lucide-react";
import { toast } from "sonner";
import type { MaterialWithRelations } from "@/lib/domain";
import { copy } from "@/lib/copy";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { formatQuoteSummary } from "@/lib/export";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

type MaterialDetailDialogProps = {
  material: MaterialWithRelations | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MaterialDetailDialog({
  material,
  open,
  onOpenChange,
}: MaterialDetailDialogProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);

  async function copyText(text: string, kind: "code" | "quote") {
    try {
      await navigator.clipboard.writeText(text);
      if (kind === "code") {
        setCopiedCode(true);
        toast.success(copy.catalog.copyCodeSuccess);
        window.setTimeout(() => setCopiedCode(false), 1800);
      } else {
        setCopiedQuote(true);
        toast.success(copy.catalog.copyQuoteSuccess);
        window.setTimeout(() => setCopiedQuote(false), 1800);
      }
    } catch {
      toast.error(copy.common.error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        {material ? (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{material.category.name}</Badge>
                <Badge variant="secondary">{material.unit.name}</Badge>
              </div>
              <DialogTitle className="pt-1 text-lg leading-snug">
                {material.name}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2 font-mono text-xs">
                <span className="inline-flex items-center gap-1">
                  <Hash className="size-3.5" aria-hidden />
                  {material.productCode}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => void copyText(material.productCode, "code")}
                >
                  {copiedCode ? (
                    <Check className="text-success" data-icon="inline-start" />
                  ) : (
                    <Copy data-icon="inline-start" />
                  )}
                  {copy.catalog.copyCode}
                </Button>
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {copy.catalog.unitPrice}
                  </p>
                  <p className="mt-0.5 text-2xl font-semibold tracking-tight tabular-nums text-primary">
                    {formatMoneyVnd(material.currentUnitPrice)}
                    <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                      / {material.unit.name}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="size-3.5" aria-hidden />
                  <span className="tabular-nums">
                    {formatDateTimeVi(material.priceUpdatedAt)}
                  </span>
                </div>
              </div>
            </div>

            <dl className="grid gap-3 text-sm">
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-2">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Factory className="size-3.5 shrink-0" aria-hidden />
                  {copy.admin.supplier}
                </dt>
                <dd className="font-medium text-foreground">
                  {material.supplier.name}
                </dd>
              </div>
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-2">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Tags className="size-3.5 shrink-0" aria-hidden />
                  {copy.admin.category}
                </dt>
                <dd className="font-medium text-foreground">
                  {material.category.name}
                </dd>
              </div>
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-2">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Ruler className="size-3.5 shrink-0" aria-hidden />
                  {copy.admin.unit}
                </dt>
                <dd className="font-medium text-foreground">
                  {material.unit.name}
                </dd>
              </div>
            </dl>

            {material.specification || material.note ? <Separator /> : null}

            {material.specification ? (
              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {copy.catalog.specification}
                </p>
                <p className="text-sm leading-relaxed text-foreground">
                  {material.specification}
                </p>
              </div>
            ) : null}

            {material.note ? (
              <div className="flex flex-col gap-1 rounded-lg border border-border/80 bg-muted/40 p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <FileText className="size-3.5" aria-hidden />
                  {copy.admin.note}
                </p>
                <p className="text-sm leading-relaxed text-foreground">
                  {material.note}
                </p>
              </div>
            ) : null}

            <DialogFooter className="border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                {copy.common.close}
              </Button>
              <Button
                type="button"
                onClick={() =>
                  void copyText(formatQuoteSummary(material), "quote")
                }
              >
                {copiedQuote ? (
                  <Check data-icon="inline-start" />
                ) : (
                  <Copy data-icon="inline-start" />
                )}
                {copy.catalog.copyQuote}
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
