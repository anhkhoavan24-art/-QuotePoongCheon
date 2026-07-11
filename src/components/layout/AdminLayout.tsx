import { NavLink, Outlet, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Factory,
  Tags,
  Ruler,
  ArrowLeft,
} from "lucide-react";
import { copy } from "@/lib/copy";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/admin", end: true, label: copy.admin.dashboard, icon: LayoutDashboard },
  { to: "/admin/materials", end: false, label: copy.admin.materials, icon: Package },
  { to: "/admin/suppliers", end: false, label: copy.admin.suppliers, icon: Factory },
  { to: "/admin/categories", end: false, label: copy.admin.categories, icon: Tags },
  { to: "/admin/units", end: false, label: copy.admin.units, icon: Ruler },
] as const;

export function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <p className="text-xs text-muted-foreground">{copy.app.name}</p>
            <h1 className="text-lg font-semibold tracking-tight">
              {copy.admin.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {user ? (
              <span className="text-xs text-muted-foreground">{user.email}</span>
            ) : null}
            <Button variant="outline" size="sm" render={<Link to="/" />}>
              <ArrowLeft data-icon="inline-start" />
              {copy.admin.backToCatalog}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => void logout()}
            >
              {copy.admin.logout}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <nav
          className="flex shrink-0 flex-row gap-1 overflow-x-auto lg:w-52 lg:flex-col lg:overflow-visible"
          aria-label={copy.admin.title}
        >
          {NAV.map(({ to, end, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors",
                  isActive
                    ? "bg-secondary font-medium text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )
              }
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
