import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CircleAlert, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { dataSource } from "@/lib/data";
import { copy } from "@/lib/copy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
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
      toast.success(copy.admin.successSave);
      await reload();
    } catch (err) {
      const message = err instanceof Error ? err.message : copy.common.error;
      setFormError(message);
      toast.error(message);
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
      toast.success(copy.admin.successDelete);
      await reload();
    } catch (err) {
      const message = err instanceof Error ? err.message : copy.common.error;
      setError(message);
      toast.error(message);
      setDeleteOpen(false);
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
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

      {error ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>{copy.admin.dataError}</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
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
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>
                {editing ? copy.admin.editName : addLabel}
              </DialogTitle>
            </DialogHeader>
            <FieldGroup>
              <Field data-invalid={Boolean(formError)}>
                <FieldLabel htmlFor="tax-name">{copy.admin.name}</FieldLabel>
                <Input
                  id="tax-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={200}
                  aria-invalid={Boolean(formError)}
                  required
                />
                <FieldError>{formError}</FieldError>
              </Field>
            </FieldGroup>
            <DialogFooter className="border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={formPending}
                onClick={() => setFormOpen(false)}
              >
                {copy.admin.cancel}
              </Button>
              <Button type="submit" disabled={formPending}>
                {formPending ? (
                  <Spinner data-icon="inline-start" aria-label={copy.common.loading} />
                ) : null}
                {copy.admin.save}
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
