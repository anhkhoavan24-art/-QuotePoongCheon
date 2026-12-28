import { useState } from "react";
import {
  Calculator,
  Check,
  Copy,
  Download,
  Minus,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { copy } from "@/lib/copy";
import { formatMoneyVnd } from "@/lib/format";
import {
  computeQuoteTotals,
  downloadQuoteDraftCsv,
  formatQuoteDraftText,
} from "@/lib/export";
import { useQuoteCart } from "@/lib/quote-cart-context";
import { QuotePreviewDialog } from "@/components/catalog/QuotePreviewDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

const VAT_OPTIONS: (0 | 8 | 10)[] = [0, 8, 10];

export function QuoteDrawer() {
  const { items, totalItems, setQuantity, removeItem, clear } = useQuoteCart();
  const [open, setOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [vatRate, setVatRate] = useState<0 | 8 | 10>(0);
  const [customerName, setCustomerName] = useState("");

  const { subtotal, vatAmount, grandTotal } = computeQuoteTotals(items, vatRate);

  async function handleCopy() {
    if (items.length === 0) return;
    try {
      await navigator.clipboard.writeText(
        formatQuoteDraftText(items, { vatRate, customerName }),
      );
      setCopied(true);
      toast.success(copy.catalog.quoteCartCopySuccess);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(copy.common.error);
    }
  }

  function handleExport() {
    if (items.length === 0) return;
    downloadQuoteDraftCsv(items, { vatRate, customerName });
    toast.success(copy.catalog.exportCsvSuccess);
  }

  function handlePrint() {
    if (items.length === 0) return;
    setOpen(false);
    setPreviewOpen(true);
  }

  return (
    <>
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
        className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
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
            <div className="flex flex-col gap-3">
              <Input
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Tên khách hàng / công trình (tùy chọn khi in báo giá)…"
                aria-label="Tên khách hàng hoặc công trình"
                className="h-9 bg-surface/60 text-xs"
              />

              <ul className="flex flex-col gap-2.5">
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
            </div>
          )}
        </div>

        {items.length > 0 ? (
          <SheetFooter className="flex-col gap-3 border-t border-border bg-surface/65 p-4 sm:flex-col">
            {/* VAT Selector */}
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Thuế VAT
              </span>
              <div
                role="group"
                aria-label="Chọn thuế suất VAT"
                className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5"
              >
                {VAT_OPTIONS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setVatRate(rate)}
                    aria-pressed={vatRate === rate}
                    className={cn(
                      "ui-tactile cursor-pointer rounded-md px-2 py-0.5 font-mono text-xs font-medium",
                      vatRate === rate
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {rate === 0 ? "Không" : `${rate}%`}
                  </button>
                ))}
              </div>
            </div>

            {/* Totals Breakdown */}
            <div className="flex w-full flex-col gap-1 border-t border-border/60 pt-2">
              {vatRate > 0 ? (
                <>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Tạm tính</span>
                    <span className="font-mono tabular-nums">
                      {formatMoneyVnd(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>VAT ({vatRate}%)</span>
                    <span className="font-mono tabular-nums">
                      {formatMoneyVnd(vatAmount)}
                    </span>
                  </div>
                </>
              ) : null}
              <div className="flex w-full items-baseline justify-between gap-3 pt-0.5">
                <span className="text-xs font-semibold text-foreground">
                  {copy.catalog.quoteCartTotal}
                </span>
                <span className="text-xl font-bold tracking-tight tabular-nums text-primary">
                  {formatMoneyVnd(grandTotal)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid w-full grid-cols-3 gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleExport}
              >
                <Download data-icon="inline-start" />
                CSV
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePrint}
              >
                <Printer data-icon="inline-start" />
                In PDF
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
                Sao chép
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
    <QuotePreviewDialog
      open={previewOpen}
      onOpenChange={setPreviewOpen}
      items={items}
      options={{ vatRate, customerName }}
    />
    </>
  );
}
