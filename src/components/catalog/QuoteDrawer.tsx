import { useState } from "react";
import {
  Calculator,
  Check,
  Copy,
  Download,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { copy } from "@/lib/copy";
import { formatMoneyVnd } from "@/lib/format";
import {
  downloadQuoteDraftCsv,
  formatQuoteDraftText,
} from "@/lib/export";
import { useQuoteCart } from "@/lib/quote-cart-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function QuoteDrawer() {
  const { items, totalItems, totalAmount, setQuantity, removeItem, clear } =
    useQuoteCart();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (items.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatQuoteDraftText(items));
      setCopied(true);
      toast.success(copy.catalog.quoteCartCopySuccess);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(copy.common.error);
    }
  }

  function handleExport() {
    if (items.length === 0) return;
    downloadQuoteDraftCsv(items);
    toast.success(copy.catalog.exportCsvSuccess);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant={items.length > 0 ? "default" : "outline"}
            size="sm"
            aria-label={copy.catalog.quoteCartTitle}
            className={cn("gap-1.5", items.length > 0 && "shadow-xs")}
          />
        }
      >
        <Calculator data-icon="inline-start" />
        <span className="hidden sm:inline">{copy.catalog.addToQuote}</span>
        {items.length > 0 ? (
          <Badge
            variant="secondary"
            className="ml-0.5 h-5 min-w-5 justify-center bg-brand-accent px-1.5 font-mono text-[11px] font-bold text-brand-accent-foreground tabular-nums"
          >
            {items.length}
          </Badge>
        ) : null}
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex w-[min(100%,28rem)] flex-col gap-0 p-0"
      >
        <SheetHeader className="border-b border-border px-5 py-4">
          <div className="flex items-center justify-between gap-2 pr-6">
            <SheetTitle className="flex items-center gap-2">
              <Calculator className="size-4 text-primary" aria-hidden />
              {copy.catalog.quoteCartTitle}
            </SheetTitle>
            {items.length > 0 ? (
              <Badge variant="secondary" className="font-mono tabular-nums">
                {items.length} mục · {totalItems} SL
              </Badge>
            ) : null}
          </div>
          <SheetDescription>{copy.catalog.quoteCartDescription}</SheetDescription>
        </SheetHeader>

        <div className="scrollbar-subtle flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <Empty className="min-h-64 border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Calculator />
                </EmptyMedia>
                <EmptyTitle>{copy.catalog.quoteCartEmpty}</EmptyTitle>
                <EmptyDescription>
                  {copy.catalog.quoteCartEmptyHint}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map(({ material, quantity }) => {
                const lineTotal = material.currentUnitPrice * quantity;
                return (
                  <li
                    key={material.id}
                    className="flex flex-col gap-2.5 rounded-xl border border-border/80 bg-card p-3.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
                          {material.name}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {material.productCode} ·{" "}
                          {formatMoneyVnd(material.currentUnitPrice)} /{" "}
                          {material.unit.name}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`${copy.admin.delete} ${material.name}`}
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                        onClick={() => removeItem(material.id)}
                      >
                        <Trash2 />
                      </Button>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-2.5">
                      <div className="inline-flex items-center rounded-lg border border-border bg-surface/70 p-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Giảm số lượng ${material.name}`}
                          onClick={() =>
                            setQuantity(material.id, quantity - 1)
                          }
                        >
                          <Minus />
                        </Button>
                        <input
                          type="number"
                          min={1}
                          max={999999}
                          value={quantity}
                          aria-label={`Số lượng ${material.name}`}
                          onChange={(event) => {
                            const val = Number(event.target.value);
                            if (Number.isFinite(val) && val >= 1) {
                              setQuantity(material.id, val);
                            }
                          }}
                          className="w-12 bg-transparent text-center font-mono text-xs font-semibold tabular-nums text-foreground outline-none"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Tăng số lượng ${material.name}`}
                          onClick={() =>
                            setQuantity(material.id, quantity + 1)
                          }
                        >
                          <Plus />
                        </Button>
                      </div>

                      <p className="text-sm font-bold tabular-nums text-primary">
                        {formatMoneyVnd(lineTotal)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <SheetFooter className="flex-col gap-3 border-t border-border bg-surface/60 p-4 sm:flex-col">
            <div className="flex w-full items-baseline justify-between gap-3">
              <span className="text-xs font-medium text-muted-foreground">
                {copy.catalog.quoteCartTotal}
              </span>
              <span className="text-xl font-bold tracking-tight tabular-nums text-primary">
                {formatMoneyVnd(totalAmount)}
              </span>
            </div>

            <div className="grid w-full grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExport}
              >
                <Download data-icon="inline-start" />
                {copy.catalog.quoteCartExport}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => void handleCopy()}
              >
                {copied ? (
                  <Check data-icon="inline-start" />
                ) : (
                  <Copy data-icon="inline-start" />
                )}
                {copy.catalog.quoteCartCopy}
              </Button>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="w-full text-muted-foreground hover:text-destructive"
              onClick={clear}
            >
              <Trash2 data-icon="inline-start" />
              {copy.catalog.quoteCartClear}
            </Button>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
