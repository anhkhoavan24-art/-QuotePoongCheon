import { useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Factory,
  FileText,
  Hash,
  Plus,
  Ruler,
  Tags,
} from "lucide-react";
import { toast } from "sonner";
import type { MaterialWithRelations } from "@/lib/domain";
import { copy } from "@/lib/copy";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { formatQuoteSummary } from "@/lib/export";
import { useQuoteCart } from "@/lib/quote-cart-context";
import { useTet } from "@/lib/tet-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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
  const { enabled: tetEnabled } = useTet();
  const { hasItem, addItem } = useQuoteCart();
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
                <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                  <span
                    className="size-1.5 rounded-full bg-brand-accent"
                    aria-hidden
                  />
                  {material.category.name}
                </span>
                <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {material.unit.name}
                </span>
              </div>
              <DialogTitle className="pt-1 text-lg font-bold tracking-tight">
                {material.name}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2 font-mono text-xs">
                <span className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5">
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

            {/* Price Highlight Band */}
            <div
              className={cn(
                "relative overflow-hidden rounded-xl border p-4 text-hero-foreground shadow-sm",
                tetEnabled
                  ? "bg-tet-hero border-amber-400/25"
                  : "border-white/10 bg-hero",
              )}
            >
              <div
                className={cn(
                  "pointer-events-none absolute inset-0",
                  tetEnabled
                    ? "bg-tet-lattice opacity-25"
                    : "bg-blueprint-grid text-white/30 opacity-50",
                )}
                aria-hidden
              />
              <div className="relative flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-hero-muted">
                    {copy.catalog.unitPrice}
                  </p>
                  <p className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold tracking-tight tabular-nums text-hero-foreground sm:text-3xl">
                      {formatMoneyVnd(material.currentUnitPrice)}
                    </span>
                    <span className="text-sm font-medium text-brand-accent">
                      / {material.unit.name}
                    </span>
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.06] px-2.5 py-1 text-xs text-hero-muted">
                  <Clock className="size-3.5 text-brand-accent" aria-hidden />
                  <span className="tabular-nums">
                    {formatDateTimeVi(material.priceUpdatedAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Technical Spec Table */}
            <dl className="divide-y divide-border/70 rounded-xl border border-border/80 bg-surface/50 px-3.5 text-sm">
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-2 py-2.5">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Factory className="size-3.5 shrink-0 text-primary/70" aria-hidden />
                  {copy.admin.supplier}
                </dt>
                <dd className="font-semibold text-foreground">
                  {material.supplier.name}
                </dd>
              </div>
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-2 py-2.5">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Tags className="size-3.5 shrink-0 text-primary/70" aria-hidden />
                  {copy.admin.category}
                </dt>
                <dd className="font-medium text-foreground">
                  {material.category.name}
                </dd>
              </div>
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-2 py-2.5">
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <Ruler className="size-3.5 shrink-0 text-primary/70" aria-hidden />
                  {copy.admin.unit}
                </dt>
                <dd className="font-medium text-foreground">
                  {material.unit.name}
                </dd>
              </div>
              {material.specification ? (
                <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-2 py-2.5">
                  <dt className="text-muted-foreground">
                    {copy.catalog.specification}
                  </dt>
                  <dd className="leading-relaxed text-foreground">
                    {material.specification}
                  </dd>
                </div>
              ) : null}
            </dl>

            {material.note ? (
              <div className="flex flex-col gap-1 rounded-xl border border-brand-accent/30 bg-brand-accent/10 p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-accent-foreground dark:text-brand-accent">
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
                onClick={() => {
                  addItem(material, 1);
                  toast.success(
                    `${copy.catalog.addedToQuoteToast} (${material.name})`,
                  );
                }}
              >
                {hasItem(material.id) ? (
                  <Check className="text-success" data-icon="inline-start" />
                ) : (
                  <Plus data-icon="inline-start" />
                )}
                {hasItem(material.id)
                  ? copy.catalog.addedToQuote
                  : copy.catalog.addToQuote}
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
