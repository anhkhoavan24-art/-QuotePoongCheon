import { Link } from "react-router-dom";
import { Package, Factory, Tags, Ruler } from "lucide-react";
import { copy } from "@/lib/copy";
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
          { label: copy.catalog.statsItems, value: 0 },
          { label: copy.catalog.statsSuppliers, value: 0 },
          { label: copy.admin.categories, value: 0 },
          { label: copy.admin.units, value: 0 },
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
            <Card
              size="sm"
              className="transition-colors hover:bg-muted/40"
            >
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
          <CardDescription>{copy.admin.placeholder}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {copy.common.comingSoon}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
