import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Factory, Tags, Ruler } from "lucide-react";
import { copy } from "@/lib/copy";
import { dataSource } from "@/lib/data";
import { resetLocalDbFromSeed } from "@/lib/data/local-db";
import { formatDateTimeVi, formatMoneyVnd } from "@/lib/format";
import type { Counts, MaterialWithRelations, PriceHistory } from "@/lib/domain";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const LINKS = [
  {
    to: "/admin/materials",
    title: copy.admin.materials,
    icon: Package,
  },
  {
    to: "/admin/suppliers",
    title: copy.admin.suppliers,
    icon: Factory,
  },
  {
    to: "/admin/categories",
    title: copy.admin.categories,
    icon: Tags,
  },
  {
    to: "/admin/units",
    title: copy.admin.units,
    icon: Ruler,
  },
] as const;

export function AdminDashboardPage() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [recent, setRecent] = useState<
    { history: PriceHistory; material: MaterialWithRelations | null }[]
  >([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [c, hist, materials] = await Promise.all([
        dataSource.materials.counts(),
        dataSource.materials.recentPriceChanges(10),
        dataSource.materials.listWithRelations(),
      ]);
      if (cancelled) return;
      setCounts(c);
      const byId = new Map(materials.map((m) => [m.id, m]));
      setRecent(
        hist.map((h) => ({
          history: h,
          material: byId.get(h.materialId) ?? null,
        })),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [tick]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          {copy.admin.dashboard}
        </h2>
        <p className="text-sm text-muted-foreground">{copy.admin.navHint}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: copy.catalog.statsItems,
            value: counts?.materials ?? 0,
          },
          {
            label: copy.catalog.statsSuppliers,
            value: counts?.suppliers ?? 0,
          },
          {
            label: copy.admin.categories,
            value: counts?.categories ?? 0,
          },
          {
            label: copy.admin.units,
            value: counts?.units ?? 0,
          },
        ].map((stat) => (
          <Card key={stat.label} size="sm">
            <CardHeader>
              <CardDescription>{stat.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">
                {stat.value.toLocaleString("vi-VN")}
              </CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {LINKS.map(({ to, title, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Card size="sm" className="transition-colors hover:bg-muted/40">
              <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                <Icon className="size-5 text-muted-foreground" aria-hidden />
                <CardTitle>{title}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{copy.admin.recentChanges}</CardTitle>
          <CardDescription>
            10 thay đổi / import giá gần nhất (local)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {copy.admin.emptyList}
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map(({ history, material }) => (
                <li
                  key={history.id}
                  className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">
                      {material?.name ?? history.materialId}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {history.note ?? "—"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums">
                      {formatMoneyVnd(history.unitPrice)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTimeVi(history.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {import.meta.env.DEV &&
      (import.meta.env.VITE_DATA_SOURCE as string | undefined) !==
        "supabase" ? (
        <Card size="sm">
          <CardHeader>
            <CardTitle className="text-base">{copy.admin.resetSeed}</CardTitle>
            <CardDescription>{copy.admin.resetSeedHint}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                resetLocalDbFromSeed();
                setTick((t) => t + 1);
              }}
            >
              {copy.admin.resetSeed}
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
