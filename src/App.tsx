import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy";

/**
 * PR1 scaffold smoke screen.
 * PR2 will replace this with routes, catalog shell, and admin layout.
 */
export default function App() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background px-6 text-foreground">
      <div className="max-w-lg space-y-3 text-center">
        <p className="text-sm font-medium text-muted-foreground">
          {copy.app.tagline}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {copy.app.name}
        </h1>
        <p className="text-muted-foreground">
          Scaffold PR1 sẵn sàng: React + Vite + TypeScript + Tailwind +
          shadcn/ui. Catalog xem giá không cần đăng nhập; admin login để sửa
          giá.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button type="button">{copy.catalog.title}</Button>
        <Button type="button" variant="outline">
          {copy.admin.login}
        </Button>
      </div>
    </div>
  );
}
