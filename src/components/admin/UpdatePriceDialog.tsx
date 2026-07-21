import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import type { MaterialWithRelations } from "@/lib/domain";
import { formatMoneyVnd, parseMoneyVndInput } from "@/lib/format";
import { copy } from "@/lib/copy";
import { useAuth } from "@/lib/auth";
import { dataSource } from "@/lib/data";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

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
  const [priceError, setPriceError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open && material) {
      setPrice(String(material.currentUnitPrice));
      setNote("");
      setPriceError(null);
      setSubmitError(null);
    }
  }, [open, material]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!material) return;
    const unitPrice = parseMoneyVndInput(price);
    if (unitPrice === null) {
      setPriceError(copy.admin.priceInvalid);
      return;
    }

    setPending(true);
    setPriceError(null);
    setSubmitError(null);
    try {
      await dataSource.materials.updatePrice(material.id, {
        unitPrice,
        note: note.trim() || null,
        updatedBy: user?.email ?? null,
      });
      toast.success(copy.admin.successPrice);
      onSaved();
      onOpenChange(false);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : copy.common.error;
      setSubmitError(message);
      toast.error(message);
    } finally {
      setPending(false);
    }
  }

  const pricePreview = parseMoneyVndInput(price);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{copy.admin.updatePrice}</DialogTitle>
            <DialogDescription>{material?.name ?? "—"}</DialogDescription>
          </DialogHeader>

          <div className="rounded-xl bg-muted p-3">
            <p className="text-xs text-muted-foreground">
              {copy.admin.currentPrice}
            </p>
            <p className="text-xl font-semibold tabular-nums text-primary">
              {material ? formatMoneyVnd(material.currentUnitPrice) : "—"}
            </p>
          </div>

          <FieldGroup>
            <Field data-invalid={Boolean(priceError)}>
              <FieldLabel htmlFor="new-price">{copy.admin.newPrice} *</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="new-price"
                  inputMode="numeric"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  aria-invalid={Boolean(priceError)}
                  required
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>₫</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              {pricePreview !== null ? (
                <FieldDescription>
                  {copy.admin.pricePreview}: {formatMoneyVnd(pricePreview)}
                </FieldDescription>
              ) : null}
              <FieldError>{priceError}</FieldError>
            </Field>

            <Field>
              <FieldLabel htmlFor="price-note">{copy.admin.priceNote}</FieldLabel>
              <Textarea
                id="price-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={500}
                rows={3}
              />
              <FieldDescription>{note.length}/500</FieldDescription>
            </Field>

            {submitError ? (
              <Alert variant="destructive">
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            ) : null}
          </FieldGroup>

          <DialogFooter className="border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              {copy.admin.cancel}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? (
                <Spinner data-icon="inline-start" aria-label={copy.common.loading} />
              ) : null}
              {copy.admin.savePrice}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
