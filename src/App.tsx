import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import { RequireAdmin } from "@/components/auth/RequireAdmin";
import { RequireLogin } from "@/components/auth/RequireLogin";
import { Spinner } from "@/components/ui/spinner";
import { copy } from "@/lib/copy";

const AdminLayout = lazy(() =>
  import("@/components/layout/AdminLayout").then((module) => ({
    default: module.AdminLayout,
  })),
);
const CatalogPage = lazy(() =>
  import("@/pages/CatalogPage").then((module) => ({
    default: module.CatalogPage,
  })),
);
const LoginPage = lazy(() =>
  import("@/pages/LoginPage").then((module) => ({
    default: module.LoginPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import("@/pages/ResetPasswordPage").then((module) => ({
    default: module.ResetPasswordPage,
  })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/NotFoundPage").then((module) => ({
    default: module.NotFoundPage,
  })),
);
const AdminDashboardPage = lazy(() =>
  import("@/pages/admin/AdminDashboardPage").then((module) => ({
    default: module.AdminDashboardPage,
  })),
);
const AdminMaterialsPage = lazy(() =>
  import("@/pages/admin/AdminMaterialsPage").then((module) => ({
    default: module.AdminMaterialsPage,
  })),
);
const AdminMaterialHistoryPage = lazy(() =>
  import("@/pages/admin/AdminMaterialHistoryPage").then((module) => ({
    default: module.AdminMaterialHistoryPage,
  })),
);
const AdminTaxonomyPage = lazy(() =>
  import("@/pages/admin/AdminTaxonomyPage").then((module) => ({
    default: module.AdminTaxonomyPage,
  })),
);

function RouteLoading({ fullScreen = false }: { fullScreen?: boolean }) {
  return (
    <div
      className={
        fullScreen
          ? "flex min-h-svh items-center justify-center bg-background"
          : "flex min-h-64 items-center justify-center"
      }
      role="status"
    >
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner aria-hidden />
        {copy.common.loading}
      </span>
    </div>
  );
}

function RoutePage({ children, fullScreen = false }: { children: ReactNode; fullScreen?: boolean }) {
  return (
    <Suspense fallback={<RouteLoading fullScreen={fullScreen} />}>
      {children}
    </Suspense>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <RequireLogin>
                <RoutePage fullScreen>
                  <CatalogPage />
                </RoutePage>
              </RequireLogin>
            }
          />
          <Route
            path="/login"
            element={
              <RoutePage fullScreen>
                <LoginPage />
              </RoutePage>
            }
          />
          <Route
            path="/reset-password"
            element={
              <RoutePage fullScreen>
                <ResetPasswordPage />
              </RoutePage>
            }
          />

          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <RoutePage fullScreen>
                  <AdminLayout />
                </RoutePage>
              </RequireAdmin>
            }
          >
            <Route
              index
              element={
                <RoutePage>
                  <AdminDashboardPage />
                </RoutePage>
              }
            />
            <Route
              path="materials"
              element={
                <RoutePage>
                  <AdminMaterialsPage />
                </RoutePage>
              }
            />
            <Route
              path="materials/:id/history"
              element={
                <RoutePage>
                  <AdminMaterialHistoryPage />
                </RoutePage>
              }
            />
            <Route
              path="suppliers"
              element={
                <RoutePage>
                  <AdminTaxonomyPage
                    kind="suppliers"
                    title={copy.admin.suppliers}
                    addLabel={copy.admin.addSupplier}
                  />
                </RoutePage>
              }
            />
            <Route
              path="categories"
              element={
                <RoutePage>
                  <AdminTaxonomyPage
                    kind="categories"
                    title={copy.admin.categories}
                    addLabel={copy.admin.addCategory}
                  />
                </RoutePage>
              }
            />
            <Route
              path="units"
              element={
                <RoutePage>
                  <AdminTaxonomyPage
                    kind="units"
                    title={copy.admin.units}
                    addLabel={copy.admin.addUnit}
                  />
                </RoutePage>
              }
            />
          </Route>

          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route
            path="*"
            element={
              <RoutePage fullScreen>
                <NotFoundPage />
              </RoutePage>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
