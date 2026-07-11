import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { copy } from "@/lib/copy";

/**
 * Route guard for /admin/**.
 * Public catalog remains open; only admin mutations require login.
 */
export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading, user } = useAuth();
  const location = useLocation();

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

  if (!isAdmin) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-2 px-4 text-center">
        <p className="font-medium">Không có quyền quản trị</p>
        <p className="text-sm text-muted-foreground">
          Tài khoản {user.email} chưa được gán role admin. Liên hệ người quản
          trị hệ thống.
        </p>
      </div>
    );
  }

  return children;
}
