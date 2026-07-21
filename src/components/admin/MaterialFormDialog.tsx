import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import type {
  Category,
  MaterialWithRelations,
  Supplier,
  Unit,
} from "@/lib/domain";
import { copy } from "@/lib/copy";
import { dataSource } from "@/lib/data";
import { formatMoneyVnd, parseMoneyVndInput } from "@/lib/format";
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
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

type MaterialFormDialogProps = {
  open: boolean;
  mode: "create" | "edit";
  material: MaterialWithRelations | null;
  categories: Category[];
  suppliers: Supplier[];
  units: Unit[];
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

type FieldErrors = Partial<
  Record<"name" | "productCode" | "category" | "supplier" | "unit" | "price", string>
>;

export function MaterialFormDialog({
  open,
  mode,
  material,
  categories,
  suppliers,
  units,
  onOpenChange,
  onSaved,
}: MaterialFormDialogProps) {
  const [name, setName] = useState("");
  const [productCode, setProductCode] = useState("");
  const [specification, setSpecification] = useState("");
  const [note, setNote] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && material) {
      setName(material.name);
      setProductCode(material.productCode);
      setSpecification(material.specification ?? "");
      setNote(material.note ?? "");
      setCategoryId(material.categoryId);
      setSupplierId(material.supplierId);
      setUnitId(material.unitId);
      setUnitPrice(String(material.currentUnitPrice));
    } else {
      setName("");
      setProductCode("");
      setSpecification("");
      setNote("");
      setCategoryId(categories[0]?.id ?? "");
      setSupplierId(suppliers[0]?.id ?? "");
      setUnitId(units[0]?.id ?? "");
      setUnitPrice("");
    }
    setFieldErrors({});
    setSubmitError(null);
  }, [open, mode, material, categories, suppliers, units]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const price = mode === "create" ? parseMoneyVndInput(unitPrice) : null;
    const nextErrors: FieldErrors = {};

    if (!name.trim()) nextErrors.name = copy.admin.requiredField;
    if (!productCode.trim()) nextErrors.productCode = copy.admin.requiredField;
    if (!categoryId) nextErrors.category = copy.admin.requiredField;
    if (!supplierId) nextErrors.supplier = copy.admin.requiredField;
    if (!unitId) nextErrors.unit = copy.admin.requiredField;
    if (mode === "create" && price === null) {
      nextErrors.price = copy.admin.priceInvalid;
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPending(true);
    setSubmitError(null);
    try {
      if (mode === "create" && price !== null) {
        await dataSource.materials.create({
          name: name.trim(),
          productCode: productCode.trim(),
          specification: specification.trim() || null,
          note: note.trim() || null,
          categoryId,
          supplierId,
          unitId,
          unitPrice: price,
        });
      } else if (material) {
        await dataSource.materials.updateMeta(material.id, {
          name: name.trim(),
          productCode: productCode.trim(),
          specification: specification.trim() || null,
          note: note.trim() || null,
          categoryId,
          supplierId,
          unitId,
        });
      }
      toast.success(copy.admin.successSave);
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

  const pricePreview = parseMoneyVndInput(unitPrice);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-hidden sm:max-w-xl">
        <form onSubmit={onSubmit} className="flex min-h-0 flex-col">
          <DialogHeader className="shrink-0">
            <DialogTitle>
              {mode === "create" ? copy.admin.addMaterial : copy.admin.editMaterial}
            </DialogTitle>
            <DialogDescription>
              {mode === "create"
                ? copy.admin.addMaterialDescription
                : copy.admin.editMaterialDescription}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto py-4 pr-1">
            <FieldGroup>
              <Field data-invalid={Boolean(fieldErrors.name)}>
                <FieldLabel htmlFor="mat-name">{copy.admin.name} *</FieldLabel>
                <Input
                  id="mat-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={200}
                  aria-invalid={Boolean(fieldErrors.name)}
                  required
                />
                <FieldError>{fieldErrors.name}</FieldError>
              </Field>

              <Field data-invalid={Boolean(fieldErrors.productCode)}>
                <FieldLabel htmlFor="mat-code">
                  {copy.admin.productCode} *
                </FieldLabel>
                <Input
                  id="mat-code"
                  value={productCode}
                  onChange={(event) => setProductCode(event.target.value)}
                  maxLength={64}
                  aria-invalid={Boolean(fieldErrors.productCode)}
                  required
                />
                <FieldError>{fieldErrors.productCode}</FieldError>
              </Field>

              <Field>
                <FieldLabel htmlFor="mat-spec">{copy.admin.specification}</FieldLabel>
                <Input
                  id="mat-spec"
                  value={specification}
                  onChange={(event) => setSpecification(event.target.value)}
                  maxLength={500}
                />
              </Field>

              <FieldGroup className="grid gap-4 sm:grid-cols-3">
                <Field data-invalid={Boolean(fieldErrors.category)}>
                  <FieldLabel htmlFor="mat-cat">{copy.admin.category} *</FieldLabel>
                  <Select
                    items={categories.map((category) => ({
                      label: category.name,
                      value: category.id,
                    }))}
                    value={categoryId}
                    onValueChange={(value) => setCategoryId(value ?? "")}
                  >
                    <SelectTrigger
                      id="mat-cat"
                      className="w-full"
                      aria-invalid={Boolean(fieldErrors.category)}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldError>{fieldErrors.category}</FieldError>
                </Field>

                <Field data-invalid={Boolean(fieldErrors.supplier)}>
                  <FieldLabel htmlFor="mat-sup">{copy.admin.supplier} *</FieldLabel>
                  <Select
                    items={suppliers.map((supplier) => ({
                      label: supplier.name,
                      value: supplier.id,
                    }))}
                    value={supplierId}
                    onValueChange={(value) => setSupplierId(value ?? "")}
                  >
                    <SelectTrigger
                      id="mat-sup"
                      className="w-full"
                      aria-invalid={Boolean(fieldErrors.supplier)}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {suppliers.map((supplier) => (
                          <SelectItem key={supplier.id} value={supplier.id}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldError>{fieldErrors.supplier}</FieldError>
                </Field>

                <Field data-invalid={Boolean(fieldErrors.unit)}>
                  <FieldLabel htmlFor="mat-unit">{copy.admin.unit} *</FieldLabel>
                  <Select
                    items={units.map((unit) => ({
                      label: unit.name,
                      value: unit.id,
                    }))}
                    value={unitId}
                    onValueChange={(value) => setUnitId(value ?? "")}
                  >
                    <SelectTrigger
                      id="mat-unit"
                      className="w-full"
                      aria-invalid={Boolean(fieldErrors.unit)}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {units.map((unit) => (
                          <SelectItem key={unit.id} value={unit.id}>
                            {unit.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldError>{fieldErrors.unit}</FieldError>
                </Field>
              </FieldGroup>

              {mode === "create" ? (
                <Field data-invalid={Boolean(fieldErrors.price)}>
                  <FieldLabel htmlFor="mat-price">{copy.admin.unitPrice} *</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id="mat-price"
                      inputMode="numeric"
                      value={unitPrice}
                      onChange={(event) => setUnitPrice(event.target.value)}
                      aria-invalid={Boolean(fieldErrors.price)}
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
                  <FieldError>{fieldErrors.price}</FieldError>
                </Field>
              ) : null}

              <Field>
                <FieldLabel htmlFor="mat-note">{copy.admin.note}</FieldLabel>
                <Textarea
                  id="mat-note"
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
          </div>

          <DialogFooter className="shrink-0 border-t border-border pt-4">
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
              {copy.admin.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
