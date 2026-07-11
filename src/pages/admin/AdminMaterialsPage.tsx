import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, History, Banknote, Trash2, Plus, Search } from "lucide-react";
import type {
  Category,
  MaterialWithRelations,
  Supplier,
  Unit,
} from "@/lib/domain";
import { dataSource } from "@/lib/data";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { copy } from "@/lib/copy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MaterialFormDialog } from "@/components/admin/MaterialFormDialog";
import { UpdatePriceDialog } from "@/components/admin/UpdatePriceDialog";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";

export function AdminMaterialsPage() {
  const [materials, setMaterials] = useState<MaterialWithRelations[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [active, setActive] = useState<MaterialWithRelations | null>(null);
  const [priceOpen, setPriceOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [mats, cats, sups, unts] = await Promise.all([
        dataSource.materials.listWithRelations(),
        dataSource.categories.listActive(),
        dataSource.suppliers.listActive(),
        dataSource.units.listActive(),
      ]);
      setMaterials(mats);
      setCategories(cats);
      setSuppliers(sups);
      setUnits(unts);
      setError(null);
    } catch {
      setError(copy.common.error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return materials;
    return materials.filter((m) =>
      [
        m.name,
        m.productCode,
        m.specification ?? "",
        m.supplier.name,
        m.category.name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [materials, query]);

  function openCreate() {
    setFormMode("create");
    setActive(null);
    setFormOpen(true);
  }

  function openEdit(m: MaterialWithRelations) {
    setFormMode("edit");
    setActive(m);
    setFormOpen(true);
  }

  function openPrice(m: MaterialWithRelations) {
    setActive(m);
    setPriceOpen(true);
  }

  function openDelete(m: MaterialWithRelations) {
    setActive(m);
    setDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!active) return;
    setDeletePending(true);
    try {
      await dataSource.materials.softDelete(active.id);
      setFlash(copy.admin.successDelete);
      setDeleteOpen(false);
      setActive(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.common.error);
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            {copy.admin.materials}
          </h2>
          <p className="text-sm text-muted-foreground">
            {filtered.length.toLocaleString("vi-VN")} /{" "}
            {materials.length.toLocaleString("vi-VN")} vật tư
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus data-icon="inline-start" />
          {copy.admin.addMaterial}
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={copy.admin.searchMaterials}
          className="pl-9"
          aria-label={copy.admin.searchMaterials}
        />
      </div>

      {flash ? (
        <p className="text-sm text-green-700 dark:text-green-400" role="status">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {loading ? (
        <p className="text-sm text-muted-foreground">{copy.common.loading}</p>
      ) : null}

      {!loading && filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">{copy.admin.emptyList}</p>
      ) : null}

      {filtered.length > 0 ? (
        <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{copy.admin.name}</TableHead>
                <TableHead>{copy.admin.productCode}</TableHead>
                <TableHead>{copy.admin.supplier}</TableHead>
                <TableHead>{copy.admin.unit}</TableHead>
                <TableHead className="text-right">
                  {copy.admin.unitPrice}
                </TableHead>
                <TableHead className="text-right">
                  {copy.admin.actions}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="max-w-[14rem]">
                    <div className="font-medium">{m.name}</div>
                    {m.specification ? (
                      <div className="text-xs text-muted-foreground">
                        {m.specification}
                      </div>
                    ) : null}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {m.productCode}
                  </TableCell>
                  <TableCell>{m.supplier.name}</TableCell>
                  <TableCell>{m.unit.name}</TableCell>
                  <TableCell className="text-right">
                    <div className="font-semibold tabular-nums">
                      {formatMoneyVnd(m.currentUnitPrice)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDateTimeVi(m.priceUpdatedAt)}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-wrap justify-end gap-1">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        title={copy.admin.updatePrice}
                        onClick={() => openPrice(m)}
                      >
                        <Banknote />
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        title={copy.admin.edit}
                        onClick={() => openEdit(m)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        title={copy.admin.viewHistory}
                        render={
                          <Link to={`/admin/materials/${m.id}/history`} />
                        }
                      >
                        <History />
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        title={copy.admin.delete}
                        onClick={() => openDelete(m)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}

      <MaterialFormDialog
        open={formOpen}
        mode={formMode}
        material={active}
        categories={categories}
        suppliers={suppliers}
        units={units}
        onOpenChange={setFormOpen}
        onSaved={() => {
          setFlash(copy.admin.successSave);
          void reload();
        }}
      />
      <UpdatePriceDialog
        open={priceOpen}
        material={active}
        onOpenChange={setPriceOpen}
        onSaved={() => {
          setFlash(copy.admin.successPrice);
          void reload();
        }}
      />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        description={
          active
            ? `${copy.admin.confirmDeleteMaterial} (${active.name})`
            : copy.admin.confirmDeleteMaterial
        }
        pending={deletePending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
