import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Banknote,
  CircleAlert,
  Download,
  History,
  MoreHorizontal,
  PackageSearch,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type {
  Category,
  MaterialWithRelations,
  Supplier,
  Unit,
} from "@/lib/domain";
import { dataSource } from "@/lib/data";
import { downloadMaterialsCsv } from "@/lib/export";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { matchesMaterial } from "@/lib/search";
import { copy } from "@/lib/copy";
import { MaterialFormDialog } from "@/components/admin/MaterialFormDialog";
import { UpdatePriceDialog } from "@/components/admin/UpdatePriceDialog";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { DataPagination } from "@/components/layout/DataPagination";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ADMIN_PAGE_SIZE = 15;
const ALL_VALUE = "__all__";

type MaterialActionsProps = {
  material: MaterialWithRelations;
  onPrice: (material: MaterialWithRelations) => void;
  onEdit: (material: MaterialWithRelations) => void;
  onDelete: (material: MaterialWithRelations) => void;
};

function MaterialActions({
  material,
  onPrice,
  onEdit,
  onDelete,
}: MaterialActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={`${copy.admin.actions}: ${material.name}`}
          />
        }
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onPrice(material)}>
            <Banknote />
            {copy.admin.updatePrice}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onEdit(material)}>
            <Pencil />
            {copy.admin.edit}
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<Link to={`/admin/materials/${material.id}/history`} />}
          >
            <History />
            {copy.admin.viewHistory}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={() => onDelete(material)}>
            <Trash2 />
            {copy.admin.delete}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AdminMaterialsPage() {
  const [materials, setMaterials] = useState<MaterialWithRelations[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL_VALUE);
  const [supplierFilter, setSupplierFilter] = useState<string>(ALL_VALUE);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [active, setActive] = useState<MaterialWithRelations | null>(null);
  const [priceOpen, setPriceOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [nextMaterials, nextCategories, nextSuppliers, nextUnits] =
        await Promise.all([
          dataSource.materials.listWithRelations(),
          dataSource.categories.listActive(),
          dataSource.suppliers.listActive(),
          dataSource.units.listActive(),
        ]);
      setMaterials(nextMaterials);
      setCategories(nextCategories);
      setSuppliers(nextSuppliers);
      setUnits(nextUnits);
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

  useEffect(() => {
    setPage(1);
  }, [query, categoryFilter, supplierFilter]);

  const filtered = useMemo(
    () =>
      materials.filter((material) =>
        matchesMaterial(
          material,
          query,
          categoryFilter === ALL_VALUE ? null : categoryFilter,
          supplierFilter === ALL_VALUE ? null : supplierFilter,
        ),
      ),
    [materials, query, categoryFilter, supplierFilter],
  );

  const hasFilters =
    query.trim().length > 0 ||
    categoryFilter !== ALL_VALUE ||
    supplierFilter !== ALL_VALUE;

  const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_PAGE_SIZE));
  const activePage = Math.min(page, totalPages);
  const pageMaterials = filtered.slice(
    (activePage - 1) * ADMIN_PAGE_SIZE,
    activePage * ADMIN_PAGE_SIZE,
  );

  function resetAll() {
    setQuery("");
    setCategoryFilter(ALL_VALUE);
    setSupplierFilter(ALL_VALUE);
  }

  function openCreate() {
    setFormMode("create");
    setActive(null);
    setFormOpen(true);
  }

  function openEdit(material: MaterialWithRelations) {
    setFormMode("edit");
    setActive(material);
    setFormOpen(true);
  }

  function openPrice(material: MaterialWithRelations) {
    setActive(material);
    setPriceOpen(true);
  }

  function openDelete(material: MaterialWithRelations) {
    setActive(material);
    setDeleteOpen(true);
  }

  async function confirmDelete() {
    if (!active) return;
    setDeletePending(true);
    try {
      await dataSource.materials.softDelete(active.id);
      toast.success(copy.admin.successDelete);
      setDeleteOpen(false);
      setActive(null);
      await reload();
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : copy.common.error;
      setError(message);
      toast.error(message);
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold tracking-widest text-primary uppercase">
            {copy.admin.dataManagement}
          </p>
          <h2 className="text-2xl font-semibold tracking-tight">
            {copy.admin.materials}
          </h2>
          <p className="text-sm text-muted-foreground tabular-nums">
            {filtered.length.toLocaleString("vi-VN")} /{" "}
            {materials.length.toLocaleString("vi-VN")} {copy.catalog.statsItems}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!loading && filtered.length > 0 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                downloadMaterialsCsv(filtered);
                toast.success(copy.catalog.exportCsvSuccess);
              }}
            >
              <Download data-icon="inline-start" />
              {copy.catalog.exportCsv}
            </Button>
          ) : null}
          <Button type="button" onClick={openCreate}>
            <Plus data-icon="inline-start" />
            {copy.admin.addMaterial}
          </Button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_12rem_12rem]">
        <InputGroup>
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.admin.searchMaterials}
            aria-label={copy.admin.searchMaterials}
          />
          {query ? (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label={copy.catalog.clearSearch}
                onClick={() => setQuery("")}
              >
                <X />
              </InputGroupButton>
            </InputGroupAddon>
          ) : null}
        </InputGroup>

        <Select
          items={[
            { label: copy.admin.allCategoriesShort, value: ALL_VALUE },
            ...categories.map((c) => ({ label: c.name, value: c.id })),
          ]}
          value={categoryFilter}
          onValueChange={(value) => setCategoryFilter(value ?? ALL_VALUE)}
        >
          <SelectTrigger className="w-full" aria-label={copy.admin.category}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={ALL_VALUE}>
                {copy.admin.allCategoriesShort}
              </SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          items={[
            { label: copy.admin.allSuppliersShort, value: ALL_VALUE },
            ...suppliers.map((s) => ({ label: s.name, value: s.id })),
          ]}
          value={supplierFilter}
          onValueChange={(value) => setSupplierFilter(value ?? ALL_VALUE)}
        >
          <SelectTrigger className="w-full" aria-label={copy.admin.supplier}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={ALL_VALUE}>
                {copy.admin.allSuppliersShort}
              </SelectItem>
              {suppliers.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {error ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>{copy.admin.dataError}</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
          <AlertAction>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void reload()}
            >
              {copy.common.retry}
            </Button>
          </AlertAction>
        </Alert>
      ) : null}

      {loading ? (
        <div className="flex flex-col gap-2" aria-label={copy.common.loading}>
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : null}

      {!loading && !error && filtered.length === 0 ? (
        <Empty className="min-h-72 border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageSearch />
            </EmptyMedia>
            <EmptyTitle>{copy.admin.emptyList}</EmptyTitle>
            <EmptyDescription>
              {hasFilters ? copy.catalog.noResults : copy.catalog.empty}
            </EmptyDescription>
          </EmptyHeader>
          {hasFilters ? (
            <EmptyContent>
              <Button type="button" variant="outline" onClick={resetAll}>
                {copy.catalog.clearAll}
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : null}

      {!loading && !error && pageMaterials.length > 0 ? (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead>{copy.admin.name}</TableHead>
                  <TableHead>{copy.admin.productCode}</TableHead>
                  <TableHead>{copy.admin.supplier}</TableHead>
                  <TableHead>{copy.admin.unit}</TableHead>
                  <TableHead className="text-right">
                    {copy.admin.unitPrice}
                  </TableHead>
                  <TableHead className="w-12 text-right">
                    {copy.admin.actions}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageMaterials.map((material) => (
                  <TableRow key={material.id}>
                    <TableCell className="max-w-60">
                      <div className="truncate font-medium">{material.name}</div>
                      {material.specification ? (
                        <div className="truncate text-xs text-muted-foreground">
                          {material.specification}
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {material.productCode}
                    </TableCell>
                    <TableCell>{material.supplier.name}</TableCell>
                    <TableCell>{material.unit.name}</TableCell>
                    <TableCell className="text-right">
                      <div className="font-semibold tabular-nums text-primary">
                        {formatMoneyVnd(material.currentUnitPrice)}
                      </div>
                      <div className="text-xs tabular-nums text-muted-foreground">
                        {formatDateTimeVi(material.priceUpdatedAt)}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <MaterialActions
                        material={material}
                        onPrice={openPrice}
                        onEdit={openEdit}
                        onDelete={openDelete}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="flex flex-col gap-3 md:hidden">
            {pageMaterials.map((material) => (
              <li key={material.id}>
                <Card size="sm">
                  <CardHeader>
                    <CardTitle>{material.name}</CardTitle>
                    <CardDescription className="font-mono text-xs">
                      {material.productCode}
                    </CardDescription>
                    <CardAction>
                      <MaterialActions
                        material={material}
                        onPrice={openPrice}
                        onEdit={openEdit}
                        onDelete={openDelete}
                      />
                    </CardAction>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="outline">{material.category.name}</Badge>
                      <Badge variant="secondary">{material.unit.name}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {material.supplier.name}
                    </p>
                  </CardContent>
                  <CardFooter className="justify-between gap-3">
                    <p className="font-semibold tabular-nums text-primary">
                      {formatMoneyVnd(material.currentUnitPrice)}
                    </p>
                    <p className="text-right text-xs tabular-nums text-muted-foreground">
                      {formatDateTimeVi(material.priceUpdatedAt)}
                    </p>
                  </CardFooter>
                </Card>
              </li>
            ))}
          </ul>

          <DataPagination
            page={activePage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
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
          void reload();
        }}
      />
      <UpdatePriceDialog
        open={priceOpen}
        material={active}
        onOpenChange={setPriceOpen}
        onSaved={() => {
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
