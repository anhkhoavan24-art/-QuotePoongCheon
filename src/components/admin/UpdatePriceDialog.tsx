import { useEffect, useState, type FormEvent } from "react";
import type { MaterialWithRelations } from "@/lib/domain";
import { formatMoneyVnd } from "@/lib/format";
import { copy } from "@/lib/copy";
import { useAuth } from "@/lib/auth";
import { dataSource } from "@/lib/data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

type UpdatePriceDialogProps = {
  open: boolean;
  material: MaterialWithRelations | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

export function UpdatePriceDialog({
  open,
  material,
  onOpenChange,
  onSaved,
}: UpdatePriceDialogProps) {
  const { user } = useAuth();
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open && material) {
      setPrice(String(material.currentUnitPrice));
      setNote("");
      setError(null);
    }
  }, [open, material]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!material) return;
    const unitPrice = Number(price.replace(/,/g, "").trim());
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      setError(copy.admin.priceInvalid);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await dataSource.materials.updatePrice(material.id, {
        unitPrice,
        note: note.trim() || null,
        updatedBy: user?.email ?? null,
      });
      onSaved();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.common.error);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle>{copy.admin.updatePrice}</DialogTitle>
            <DialogDescription>
              {material?.name ?? "—"}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              {copy.admin.currentPrice}:{" "}
              <span className="font-semibold text-foreground tabular-nums">
                {material
                  ? formatMoneyVnd(material.currentUnitPrice)
                  : "—"}
              </span>
            </p>
            <div className="space-y-2">
              <Label htmlFor="new-price">{copy.admin.newPrice} (₫)</Label>
              <Input
                id="new-price"
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price-note">{copy.admin.priceNote}</Label>
              <Textarea
                id="price-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                rows={3}
              />
            </div>
            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              {copy.admin.cancel}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? copy.common.loading : copy.admin.savePrice}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
