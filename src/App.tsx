import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import { RequireAdmin } from "@/components/auth/RequireAdmin";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { CatalogPage } from "@/pages/CatalogPage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminPlaceholderPage } from "@/pages/admin/AdminPlaceholderPage";
import { copy } from "@/lib/copy";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CatalogPage />} />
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
            <Route
              path="materials"
              element={
                <AdminPlaceholderPage title={copy.admin.materials} />
              }
            />
            <Route
              path="materials/:id/history"
              element={
                <AdminPlaceholderPage title={copy.admin.priceHistory} />
              }
            />
            <Route
              path="suppliers"
              element={
                <AdminPlaceholderPage title={copy.admin.suppliers} />
              }
            />
            <Route
              path="categories"
              element={
                <AdminPlaceholderPage title={copy.admin.categories} />
              }
            />
            <Route
              path="units"
              element={<AdminPlaceholderPage title={copy.admin.units} />}
            />
          </Route>

          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
