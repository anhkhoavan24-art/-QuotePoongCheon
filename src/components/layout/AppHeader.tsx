import { Link, useNavigate } from "react-router-dom";
import { LogIn, LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { QuoteDrawer } from "@/components/catalog/QuoteDrawer";
import { TetToggle } from "@/components/layout/TetToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { copy } from "@/lib/copy";
import { useAuth } from "@/lib/auth";
import { useTet } from "@/lib/tet-context";
import { cn } from "@/lib/utils";

type AppHeaderProps = {
  /** Main catalog search or another primary header control. */
  children?: React.ReactNode;
};

export function AppHeader({ children }: AppHeaderProps) {
  const { user, isAdmin, logout } = useAuth();
  const { enabled: tetEnabled } = useTet();
  const navigate = useNavigate();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-md"
      >
        {copy.catalog.skipToContent}
      </a>
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-b-border/80 bg-card/88 shadow-xs backdrop-blur-md",
          tetEnabled
            ? "border-t-0"
            : "border-t-2 border-t-brand-accent",
        )}
      >
        {tetEnabled ? (
          <div
            className="h-1 w-full bg-gradient-to-r from-red-800 via-amber-400 to-red-800"
            aria-hidden
          />
        ) : null}
        <div className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 sm:px-6 lg:grid-cols-[auto_minmax(22rem,1fr)_auto] lg:gap-6">
          <Link
            to="/"
            className="group flex min-w-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandLogo className="size-10 transition-transform duration-200 group-hover:scale-[1.03]" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-[15px] font-bold tracking-tight text-foreground sm:text-base">
                {copy.app.name}
              </span>
              <span className="hidden truncate text-[11px] font-medium text-muted-foreground sm:block">
                {copy.app.tagline}
              </span>
            </span>
          </Link>

          {children ? (
            <div className="order-last col-span-2 w-full lg:order-none lg:col-span-1">
              {children}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-1.5">
            <QuoteDrawer />
            <TetToggle />
            <ThemeToggle />
            {isAdmin ? (
              <>
                <Button variant="default" size="sm" render={<Link to="/admin" />}>
                  <Shield data-icon="inline-start" />
                  <span className="hidden sm:inline">{copy.admin.title}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  type="button"
                  title={copy.admin.logout}
                  aria-label={copy.admin.logout}
                  onClick={() => {
                    void logout().then(() => navigate("/"));
                  }}
                >
                  <LogOut />
                  <span className="sr-only">{copy.admin.logout}</span>
                </Button>
                {user ? (
                  <span className="hidden max-w-40 truncate text-xs text-muted-foreground xl:inline">
                    {user.email}
                  </span>
                ) : null}
              </>
            ) : (
              <Button variant="outline" size="sm" render={<Link to="/login" />}>
                <LogIn data-icon="inline-start" />
                <span className="hidden sm:inline">{copy.admin.login}</span>
              </Button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
