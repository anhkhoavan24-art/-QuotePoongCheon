import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { dataSource } from "@/lib/data";
import type { MaterialWithRelations, PriceHistory } from "@/lib/domain";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { copy } from "@/lib/copy";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function AdminMaterialHistoryPage() {
  const { id } = useParams<{ id: string }>();
  const [material, setMaterial] = useState<MaterialWithRelations | null>(null);
  const [history, setHistory] = useState<PriceHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const [m, h] = await Promise.all([
          dataSource.materials.getById(id),
          dataSource.materials.listPriceHistory(id),
        ]);
        if (cancelled) return;
        setMaterial(m);
        setHistory(h);
        setError(m ? null : "Không tìm thấy vật tư.");
      } catch {
        if (!cancelled) setError(copy.common.error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="space-y-4">
      <Button
        variant="outline"
        size="sm"
        render={<Link to="/admin/materials" />}
      >
        <ArrowLeft data-icon="inline-start" />
        {copy.admin.backToMaterials}
      </Button>

      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          {copy.admin.priceHistory}
        </h2>
        <p className="text-sm text-muted-foreground">
          {material?.name ?? "—"}
          {material ? (
            <span className="ml-2 font-mono text-xs">
              {material.productCode}
            </span>
          ) : null}
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">{copy.common.loading}</p>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error && history.length === 0 ? (
        <p className="text-sm text-muted-foreground">{copy.admin.emptyList}</p>
      ) : null}

      {history.length > 0 ? (
        <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Thời gian</TableHead>
                <TableHead className="text-right">Đơn giá</TableHead>
                <TableHead>Ghi chú</TableHead>
                <TableHead>Người cập nhật</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map((h) => (
                <TableRow key={h.id}>
                  <TableCell>{formatDateTimeVi(h.createdAt)}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {formatMoneyVnd(h.unitPrice)}
                  </TableCell>
                  <TableCell className="max-w-xs text-muted-foreground">
                    {h.note ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {h.updatedBy ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}
    </div>
  );
}
