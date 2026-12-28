import { Fragment, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CircleAlert,
  Factory,
  Package,
  Ruler,
  Tags,
  TrendingUp,
} from "lucide-react";
import { copy } from "@/lib/copy";
import { dataSource } from "@/lib/data";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import type { Counts, MaterialWithRelations, PriceHistory } from "@/lib/domain";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

const LINKS = [
  { to: "/admin/materials", title: copy.admin.materials, icon: Package },
  { to: "/admin/suppliers", title: copy.admin.suppliers, icon: Factory },
  { to: "/admin/categories", title: copy.admin.categories, icon: Tags },
  { to: "/admin/units", title: copy.admin.units, icon: Ruler },
] as const;

const STATS = [
  { key: "materials", label: copy.catalog.statsItems, icon: Package },
  { key: "suppliers", label: copy.catalog.statsSuppliers, icon: Factory },
  { key: "categories", label: copy.admin.categories, icon: Tags },
  { key: "units", label: copy.admin.units, icon: Ruler },
] as const;

export function AdminDashboardPage() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [recent, setRecent] = useState<
    { history: PriceHistory; material: MaterialWithRelations | null }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const [nextCounts, history, materials] = await Promise.all([
        dataSource.materials.counts(),
        dataSource.materials.recentPriceChanges(10),
        dataSource.materials.listWithRelations(),
      ]);
      const byId = new Map(materials.map((material) => [material.id, material]));
      setCounts(nextCounts);
      setRecent(
        history.map((item) => ({
          history: item,
          material: byId.get(item.materialId) ?? null,
        })),
      );
      setError(null);
    } catch {
      setError(copy.common.error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold tracking-widest text-primary uppercase">
          {copy.admin.overview}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight">
          {copy.admin.dashboard}
        </h2>
        <p className="text-sm text-muted-foreground">
          {copy.admin.dashboardDescription}
        </p>
      </div>

      {error ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>{copy.admin.dashboardError}</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
          <AlertAction>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadDashboard()}
            >
              {copy.common.retry}
            </Button>
          </AlertAction>
        </Alert>
      ) : null}

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map(({ key, label, icon: Icon }) => (
          <Card
            key={key}
            className="relative overflow-hidden border-border/80 shadow-xs"
          >
            <span
              className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-brand-accent/80 to-primary/50"
              aria-hidden
            />
            <CardHeader>
              <CardDescription className="capitalize">{label}</CardDescription>
              <CardTitle>
                {loading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <span className="text-3xl font-bold tracking-tight tabular-nums">
                    {(counts?.[key] ?? 0).toLocaleString("vi-VN")}
                  </span>
                )}
              </CardTitle>
              <CardAction>
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
              </CardAction>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(20rem,0.72fr)]">
        <Card>
          <CardHeader>
            <CardTitle>{copy.admin.recentChanges}</CardTitle>
            <CardDescription>{copy.admin.recentDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col gap-4">
                {Array.from({ length: 5 }, (_, index) => (
                  <div key={index} className="flex items-center justify-between gap-4">
                    <div className="flex flex-1 flex-col gap-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                    <Skeleton className="h-6 w-24" />
                  </div>
                ))}
              </div>
            ) : recent.length === 0 ? (
              <Empty className="min-h-64">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <TrendingUp />
                  </EmptyMedia>
                  <EmptyTitle>{copy.admin.noRecentChanges}</EmptyTitle>
                  <EmptyDescription>{copy.admin.emptyList}</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ScrollArea className="h-[26rem] pr-3">
                <div className="flex flex-col">
                  {recent.map(({ history, material }, index) => (
                    <Fragment key={history.id}>
                      <Link
                        to={`/admin/materials/${history.materialId}/history`}
                        className="group flex items-start justify-between gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-accent" />
                          <div className="min-w-0">
                            <p className="truncate font-medium group-hover:text-primary">
                              {material?.name ?? history.materialId}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {history.note ?? copy.admin.noNote}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-semibold tabular-nums text-primary">
                            {formatMoneyVnd(history.unitPrice)}
                          </p>
                          <p className="text-xs tabular-nums text-muted-foreground">
                            {formatDateTimeVi(history.createdAt)}
                          </p>
                        </div>
                      </Link>
                      {index < recent.length - 1 ? <Separator /> : null}
                    </Fragment>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{copy.admin.quickActions}</CardTitle>
            <CardDescription>{copy.admin.quickActionsDescription}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {LINKS.map(({ to, title, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="group rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card
                  size="sm"
                  className="transition-[box-shadow,ring-color] duration-150 group-hover:shadow-sm group-hover:ring-primary/35"
                >
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-secondary-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      {title}
                    </CardTitle>
                    <CardAction>
                      <ArrowRight
                        className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden
                      />
                    </CardAction>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
