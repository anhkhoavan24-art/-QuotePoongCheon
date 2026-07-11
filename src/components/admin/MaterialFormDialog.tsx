import { useEffect, useState, type FormEvent } from "react";
import type {
  Category,
  MaterialWithRelations,
  Supplier,
  Unit,
} from "@/lib/domain";
import { copy } from "@/lib/copy";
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

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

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
  const [error, setError] = useState<string | null>(null);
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
    setError(null);
  }, [open, mode, material, categories, suppliers, units]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (
      !name.trim() ||
      !productCode.trim() ||
      !categoryId ||
      !supplierId ||
      !unitId
    ) {
      setError(copy.admin.required);
      return;
    }

    setPending(true);
    setError(null);
    try {
      if (mode === "create") {
        const price = Number(String(unitPrice).replace(/,/g, "").trim());
        if (!Number.isFinite(price) || price < 0) {
          setError(copy.admin.priceInvalid);
          setPending(false);
          return;
        }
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle>
              {mode === "create"
                ? copy.admin.addMaterial
                : copy.admin.editMaterial}
            </DialogTitle>
            <DialogDescription>
              {mode === "create"
                ? "Thêm vật tư mới vào catalog (Supabase)."
                : "Sửa thông tin (không đổi giá — dùng Cập nhật giá)."}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 grid gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="mat-name">{copy.admin.name} *</Label>
              <Input
                id="mat-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={200}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mat-code">{copy.admin.productCode} *</Label>
              <Input
                id="mat-code"
                value={productCode}
                onChange={(e) => setProductCode(e.target.value)}
                maxLength={64}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mat-spec">{copy.admin.specification}</Label>
              <Input
                id="mat-spec"
                value={specification}
                onChange={(e) => setSpecification(e.target.value)}
                maxLength={500}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="mat-cat">{copy.admin.category} *</Label>
                <select
                  id="mat-cat"
                  className={selectClass}
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mat-sup">{copy.admin.supplier} *</Label>
                <select
                  id="mat-sup"
                  className={selectClass}
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  required
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mat-unit">{copy.admin.unit} *</Label>
                <select
                  id="mat-unit"
                  className={selectClass}
                  value={unitId}
                  onChange={(e) => setUnitId(e.target.value)}
                  required
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {mode === "create" ? (
              <div className="space-y-1.5">
                <Label htmlFor="mat-price">{copy.admin.unitPrice} (₫) *</Label>
                <Input
                  id="mat-price"
                  inputMode="numeric"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  required
                />
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="mat-note">{copy.admin.note}</Label>
              <Textarea
                id="mat-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                rows={2}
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
              {pending ? copy.common.loading : copy.admin.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
