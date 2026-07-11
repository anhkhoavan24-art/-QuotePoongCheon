import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import { RequireAdmin } from "@/components/auth/RequireAdmin";
import { RequireLogin } from "@/components/auth/RequireLogin";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { CatalogPage } from "@/pages/CatalogPage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminMaterialsPage } from "@/pages/admin/AdminMaterialsPage";
import { AdminMaterialHistoryPage } from "@/pages/admin/AdminMaterialHistoryPage";
import { AdminTaxonomyPage } from "@/pages/admin/AdminTaxonomyPage";
import { copy } from "@/lib/copy";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <RequireLogin>
                <CatalogPage />
              </RequireLogin>
            }
          />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="materials" element={<AdminMaterialsPage />} />
            <Route
              path="materials/:id/history"
              element={<AdminMaterialHistoryPage />}
            />
            <Route
              path="suppliers"
              element={
                <AdminTaxonomyPage
                  kind="suppliers"
                  title={copy.admin.suppliers}
                  addLabel={copy.admin.addSupplier}
                />
              }
            />
            <Route
              path="categories"
              element={
                <AdminTaxonomyPage
                  kind="categories"
                  title={copy.admin.categories}
                  addLabel={copy.admin.addCategory}
                />
              }
            />
            <Route
              path="units"
              element={
                <AdminTaxonomyPage
                  kind="units"
                  title={copy.admin.units}
                  addLabel={copy.admin.addUnit}
                />
              }
            />
          </Route>

          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
