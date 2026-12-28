import { useMemo } from "react";
import { Download, Printer } from "lucide-react";
import { toast } from "sonner";
import {
  buildQuotePrintHtml,
  downloadQuotePrintHtml,
  printQuoteSheet,
  type QuoteDraftOptions,
  type QuoteExportItem,
} from "@/lib/export";
import { copy } from "@/lib/copy";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type QuotePreviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: QuoteExportItem[];
  options: QuoteDraftOptions;
};

export function QuotePreviewDialog({
  open,
  onOpenChange,
  items,
  options,
}: QuotePreviewDialogProps) {
  const { html, quoteNo } = useMemo(
    () => buildQuotePrintHtml(items, options),
    [items, options],
  );

  function handlePrintNow() {
    const ok = printQuoteSheet(items, options);
    if (!ok) {
      toast.error("Không thể mở hộp thoại in. Bạn có thể tải bản in HTML bên cạnh.");
    }
  }

  function handleDownloadHtml() {
    downloadQuotePrintHtml(items, options);
    toast.success(`Đã tải file báo giá ${quoteNo}.html`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[90svh] max-h-[90svh] flex-col gap-3 overflow-hidden sm:max-w-4xl">
        <DialogHeader className="shrink-0">
          <DialogTitle>Xem trước phiếu báo giá A4 ({quoteNo})</DialogTitle>
          <DialogDescription>
            Nhấn &ldquo;In / Lưu PDF&rdquo; và chọn đích &ldquo;Lưu dưới dạng PDF&rdquo; trong hộp thoại in của trình duyệt.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-border bg-white shadow-inner">
          <iframe
            title={`Xem trước báo giá ${quoteNo}`}
            srcDoc={html}
            className="size-full border-0 bg-white"
          />
        </div>

        <DialogFooter className="shrink-0 border-t border-border pt-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            {copy.common.close}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleDownloadHtml}
          >
            <Download data-icon="inline-start" />
            Tải bản in (.html)
          </Button>
          <Button type="button" onClick={handlePrintNow}>
            <Printer data-icon="inline-start" />
            In / Lưu PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
