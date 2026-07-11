import { Link, useNavigate } from "react-router-dom";
import { LogIn, LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy";
import { useAuth } from "@/lib/auth";

type AppHeaderProps = {
  /** Optional trailing slot (e.g. search on catalog). */
  children?: React.ReactNode;
};

export function AppHeader({ children }: AppHeaderProps) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="flex min-w-0 flex-col gap-0.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="truncate text-lg font-semibold tracking-tight text-foreground">
              {copy.app.name}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {copy.app.tagline}
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin ? (
              <>
                <Button variant="outline" size="sm" render={<Link to="/admin" />}>
                  <Shield data-icon="inline-start" />
                  {copy.admin.title}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  <LogOut data-icon="inline-start" />
                  {copy.admin.logout}
                </Button>
                {user ? (
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    {user.email}
                  </span>
                ) : null}
              </>
            ) : (
              <Button variant="outline" size="sm" render={<Link to="/login" />}>
                <LogIn data-icon="inline-start" />
                {copy.admin.login}
              </Button>
            )}
          </div>
        </div>
        {children ? <div className="w-full">{children}</div> : null}
      </div>
    </header>
  );
}
