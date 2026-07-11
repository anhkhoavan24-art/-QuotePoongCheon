import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { copy } from "@/lib/copy";
import { requireLoginForCatalog } from "@/lib/env";

/** Optional Mode B: require session to view catalog. */
export function RequireLogin({ children }: { children: React.ReactNode }) {
  const enabled = requireLoginForCatalog();
  const { user, loading } = useAuth();
  const location = useLocation();

  if (!enabled) return children;

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        {copy.common.loading}
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate to="/login" replace state={{ from: location.pathname }} />
    );
  }

  return children;
}
