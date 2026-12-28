import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CircleAlert,
  History,
  Minus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { dataSource } from "@/lib/data";
import type { MaterialWithRelations, PriceHistory } from "@/lib/domain";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import { copy } from "@/lib/copy";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function PriceDeltaBadge({
  current,
  previous,
}: {
  current: number;
  previous: number | null;
}) {
  if (previous === null) {
    return <Badge variant="secondary">{copy.admin.initialPrice}</Badge>;
  }
  const diff = current - previous;
  if (diff === 0) {
    return (
      <Badge variant="outline" className="gap-1 tabular-nums">
        <Minus className="size-3" aria-hidden />
        0 ₫
      </Badge>
    );
  }
  const pct = previous > 0 ? Math.abs((diff / previous) * 100) : null;
  const pctText = pct !== null ? ` (${pct.toFixed(1).replace(".", ",")}%)` : "";
  if (diff > 0) {
    return (
      <Badge
        variant="outline"
        className="gap-1 border-destructive/30 bg-destructive/10 text-destructive tabular-nums"
      >
        <TrendingUp className="size-3" aria-hidden />+{formatMoneyVnd(diff)}
        {pctText}
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="gap-1 border-success/30 bg-success/10 text-success tabular-nums"
    >
      <TrendingDown className="size-3" aria-hidden />
      {formatMoneyVnd(diff)}
      {pctText}
    </Badge>
  );
}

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
        setError(m ? null : copy.admin.materialNotFound);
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
    <div className="flex flex-col gap-5">
      <div>
        <Button
          variant="outline"
          size="sm"
          render={<Link to="/admin/materials" />}
        >
          <ArrowLeft data-icon="inline-start" />
          {copy.admin.backToMaterials}
        </Button>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold tracking-widest text-primary uppercase">
          {copy.admin.dataManagement}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight">
          {copy.admin.priceHistory}
        </h2>
        <p className="max-w-3xl break-words text-sm text-muted-foreground">
          {material?.name ?? "—"}
          {material ? (
            <span className="ml-2 break-all font-mono text-xs">
              {material.productCode}
            </span>
          ) : null}
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3" aria-label={copy.common.loading}>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>
      ) : null}
      {error ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>{copy.admin.dataError}</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {!loading && !error && history.length === 0 ? (
        <Empty className="min-h-64 border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <History />
            </EmptyMedia>
            <EmptyTitle>{copy.admin.noPriceHistory}</EmptyTitle>
            <EmptyDescription>{copy.admin.noPriceHistoryDescription}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : null}

      {history.length > 0 ? (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead>{copy.admin.updatedAt}</TableHead>
                  <TableHead className="text-right">{copy.admin.unitPrice}</TableHead>
                  <TableHead>{copy.admin.priceDelta}</TableHead>
                  <TableHead>{copy.admin.note}</TableHead>
                  <TableHead>{copy.admin.updatedBy}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((h, index) => {
                  const prev = history[index + 1]?.unitPrice ?? null;
                  return (
                    <TableRow key={h.id}>
                      <TableCell className="tabular-nums">
                        {formatDateTimeVi(h.createdAt)}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums text-primary">
                        {formatMoneyVnd(h.unitPrice)}
                      </TableCell>
                      <TableCell>
                        <PriceDeltaBadge current={h.unitPrice} previous={prev} />
                      </TableCell>
                      <TableCell className="max-w-xs break-words text-muted-foreground">
                        {h.note ?? "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {h.updatedBy ?? "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <ul className="flex flex-col gap-3 md:hidden">
            {history.map((item, index) => {
              const prev = history[index + 1]?.unitPrice ?? null;
              return (
                <li key={item.id}>
                  <Card size="sm">
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <CardTitle className="break-words tabular-nums text-primary">
                          {formatMoneyVnd(item.unitPrice)}
                        </CardTitle>
                        <PriceDeltaBadge current={item.unitPrice} previous={prev} />
                      </div>
                      <CardDescription className="tabular-nums">
                        {formatDateTimeVi(item.createdAt)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2 text-sm">
                      <p className="break-words text-muted-foreground">
                        {item.note ?? copy.admin.noNote}
                      </p>
                      <p className="break-all text-xs text-muted-foreground">
                        {copy.admin.updatedBy}: {item.updatedBy ?? "—"}
                      </p>
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
    </div>
  );
}
