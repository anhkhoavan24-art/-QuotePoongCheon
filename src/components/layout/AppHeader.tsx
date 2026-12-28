import { Link, useNavigate } from "react-router-dom";
import { LogIn, LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { copy } from "@/lib/copy";
import { useAuth } from "@/lib/auth";

type AppHeaderProps = {
  /** Main catalog search or another primary header control. */
  children?: React.ReactNode;
};

export function AppHeader({ children }: AppHeaderProps) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-md"
      >
        {copy.catalog.skipToContent}
      </a>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:grid-cols-[auto_minmax(20rem,1fr)_auto] lg:gap-6">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandLogo className="size-10" />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
                {copy.app.name}
              </span>
              <span className="hidden truncate text-xs text-muted-foreground sm:block">
                {copy.app.tagline}
              </span>
            </span>
          </Link>

          {children ? (
            <div className="order-last col-span-2 w-full lg:order-none lg:col-span-1">
              {children}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <ThemeToggle />
            {isAdmin ? (
              <>
                <Button variant="outline" size="sm" render={<Link to="/admin" />}>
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
                  <span className="hidden max-w-44 truncate text-xs text-muted-foreground xl:inline">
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
