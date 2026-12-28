import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Factory,
  FileText,
  Hash,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import type { MaterialWithRelations } from "@/lib/domain";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { copy } from "@/lib/copy";
import { HighlightText } from "@/components/catalog/HighlightText";
import { useQuoteCart } from "@/lib/quote-cart-context";
import { cn } from "@/lib/utils";

type MaterialCardProps = {
  material: MaterialWithRelations;
  highlightQuery?: string;
  onSelect?: (material: MaterialWithRelations) => void;
  onFilterCategory?: (categoryId: string) => void;
  onFilterSupplier?: (supplierId: string) => void;
};

export function MaterialCard({
  material,
  highlightQuery = "",
  onSelect,
  onFilterCategory,
  onFilterSupplier,
}: MaterialCardProps) {
  const [copied, setCopied] = useState(false);
  const { hasItem, addItem } = useQuoteCart();
  const inQuote = hasItem(material.id);

  function handleAddToQuote(event: React.MouseEvent) {
    event.stopPropagation();
    addItem(material, 1);
    toast.success(`${copy.catalog.addedToQuoteToast} (${material.name})`);
  }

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
    <article className="group/card relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card text-card-foreground shadow-xs transition-[border-color,box-shadow] duration-200 ease-out hover:border-primary/40 hover:shadow-md">
      {/* Top subtle accent rail on hover */}
      <span
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-brand-accent/80 via-primary/60 to-transparent opacity-0 transition-opacity duration-200 group-hover/card:opacity-100"
        aria-hidden
      />

      <div className="flex flex-1 flex-col gap-3 p-4">
        {/* Top metadata row: Category + Unit */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onFilterCategory?.(material.category.id)}
            title={`Lọc theo danh mục: ${material.category.name}`}
            className="inline-flex max-w-[75%] cursor-pointer items-center gap-1.5 truncate rounded-md bg-primary/[0.08] px-2 py-0.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              className="size-1.5 shrink-0 rounded-full bg-brand-accent"
              aria-hidden
            />
            <span className="truncate">{material.category.name}</span>
          </button>
          <span className="shrink-0 rounded-md border border-border/80 bg-surface px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {material.unit.name}
          </span>
        </div>

        {/* Title & Code */}
        <div className="flex flex-col gap-1.5">
          <h3 className="text-[15px] leading-snug font-semibold tracking-tight text-foreground">
            <button
              type="button"
              onClick={() => onSelect?.(material)}
              className="line-clamp-2 w-full cursor-pointer rounded-sm text-left outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
            >
              <HighlightText text={material.name} query={highlightQuery} />
            </button>
          </h3>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-surface/80 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
              <Hash className="size-3 shrink-0 opacity-70" aria-hidden />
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
                onClick={(event) => void handleCopyCode(event)}
                className="ml-0.5 inline-flex size-4 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {copied ? (
                  <Check className="size-3 text-success" />
                ) : (
                  <Copy className="size-3" />
                )}
              </button>
            </span>

            {material.note ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-brand-accent/15 px-1.5 py-0.5 text-[11px] font-medium text-brand-accent-foreground dark:text-brand-accent">
                <FileText className="size-3" aria-hidden />
                {copy.admin.note}
              </span>
            ) : null}
          </div>
        </div>

        {/* Specification */}
        {material.specification ? (
          <p className="line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
            <HighlightText
              text={material.specification}
              query={highlightQuery}
            />
          </p>
        ) : null}

        {/* Supplier (1-click filter) */}
        <div className="mt-auto flex items-center gap-2 pt-1 text-xs font-medium text-muted-foreground">
          <Factory className="size-3.5 shrink-0 text-primary/70" aria-hidden />
          <button
            type="button"
            onClick={() => onFilterSupplier?.(material.supplier.id)}
            title={`Lọc theo nhà cung cấp: ${material.supplier.name}`}
            className="cursor-pointer truncate text-left transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <HighlightText
              text={material.supplier.name}
              query={highlightQuery}
            />
          </button>
        </div>
      </div>

      {/* Elevated Price Footer */}
      <div className="flex items-end justify-between gap-2 border-t border-border/75 bg-surface/75 px-4 py-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-muted-foreground">
            {copy.catalog.unitPrice}
          </p>
          <p className="mt-0.5 flex items-baseline gap-1">
            <span className="text-lg font-bold tracking-tight tabular-nums text-primary sm:text-xl">
              {formatMoneyVnd(material.currentUnitPrice)}
            </span>
            <span className="text-xs font-normal text-muted-foreground">
              / {material.unit.name}
            </span>
          </p>
          <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
            {formatDateTimeVi(material.priceUpdatedAt)}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={handleAddToQuote}
            className={cn(
              "ui-tactile inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
              inQuote
                ? "border-success/40 bg-success/10 text-success hover:bg-success/15"
                : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary",
            )}
          >
            {inQuote ? (
              <Check className="size-3" aria-hidden />
            ) : (
              <Plus className="size-3" aria-hidden />
            )}
            <span>
              {inQuote ? copy.catalog.addedToQuote : copy.catalog.addToQuote}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelect?.(material)}
            className="inline-flex cursor-pointer items-center gap-0.5 text-xs font-medium text-primary/85 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>{copy.catalog.viewDetails}</span>
            <ArrowUpRight
              className="size-3.5 transition-transform duration-150 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5"
              aria-hidden
            />
          </button>
        </div>
      </div>
    </article>
  );
}
