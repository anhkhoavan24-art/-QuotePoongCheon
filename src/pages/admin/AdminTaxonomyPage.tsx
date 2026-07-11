import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { dataSource } from "@/lib/data";
import { copy } from "@/lib/copy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";

type Kind = "categories" | "suppliers" | "units";

type Row = { id: string; name: string };

type AdminTaxonomyPageProps = {
  kind: Kind;
  title: string;
  addLabel: string;
};

export function AdminTaxonomyPage({
  kind,
  title,
  addLabel,
}: AdminTaxonomyPageProps) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [name, setName] = useState("");
  const [formPending, setFormPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const list =
        kind === "categories"
          ? await dataSource.categories.listActive()
          : kind === "suppliers"
            ? await dataSource.suppliers.listActive()
            : await dataSource.units.listActive();
      setRows(list.map((r) => ({ id: r.id, name: r.name })));
      setError(null);
    } catch {
      setError(copy.common.error);
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    void reload();
  }, [reload]);

  function openCreate() {
    setEditing(null);
    setName("");
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(row: Row) {
    setEditing(row);
    setName(row.name);
    setFormError(null);
    setFormOpen(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError(copy.admin.required);
      return;
    }
    setFormPending(true);
    setFormError(null);
    try {
      if (editing) {
        if (kind === "categories")
          await dataSource.categories.update(editing.id, trimmed);
        else if (kind === "suppliers")
          await dataSource.suppliers.update(editing.id, trimmed);
        else await dataSource.units.update(editing.id, trimmed);
      } else {
        if (kind === "categories") await dataSource.categories.create(trimmed);
        else if (kind === "suppliers")
          await dataSource.suppliers.create(trimmed);
        else await dataSource.units.create(trimmed);
      }
      setFormOpen(false);
      setFlash(copy.admin.successSave);
      await reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : copy.common.error);
    } finally {
      setFormPending(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeletePending(true);
    try {
      if (kind === "categories")
        await dataSource.categories.softDelete(deleteTarget.id);
      else if (kind === "suppliers")
        await dataSource.suppliers.softDelete(deleteTarget.id);
      else await dataSource.units.softDelete(deleteTarget.id);
      setDeleteOpen(false);
      setDeleteTarget(null);
      setFlash(copy.admin.successDelete);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.common.error);
      setDeleteOpen(false);
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <p className="text-sm text-muted-foreground">
            {rows.length.toLocaleString("vi-VN")} mục
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus data-icon="inline-start" />
          {addLabel}
        </Button>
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

      {!loading && rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{copy.admin.emptyList}</p>
      ) : null}

      {rows.length > 0 ? (
        <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{copy.admin.name}</TableHead>
                <TableHead className="text-right">
                  {copy.admin.actions}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        title={copy.admin.edit}
                        onClick={() => openEdit(row)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        title={copy.admin.delete}
                        onClick={() => {
                          setDeleteTarget(row);
                          setDeleteOpen(true);
                        }}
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

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={onSubmit}>
            <DialogHeader>
              <DialogTitle>
                {editing ? copy.admin.editName : addLabel}
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-2">
              <Label htmlFor="tax-name">{copy.admin.name}</Label>
              <Input
                id="tax-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={200}
                required
              />
              {formError ? (
                <p className="text-sm text-destructive" role="alert">
                  {formError}
                </p>
              ) : null}
            </div>
            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                disabled={formPending}
                onClick={() => setFormOpen(false)}
              >
                {copy.admin.cancel}
              </Button>
              <Button type="submit" disabled={formPending}>
                {formPending ? copy.common.loading : copy.admin.save}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        description={
          deleteTarget
            ? `${copy.admin.confirmDelete} (${deleteTarget.name})`
            : copy.admin.confirmDelete
        }
        pending={deletePending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
