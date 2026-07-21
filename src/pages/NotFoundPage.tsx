import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy";

export function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <h1 className="text-2xl font-semibold">404</h1>
      <p className="text-muted-foreground">{copy.common.pageNotFound}</p>
      <Button render={<Link to="/" />}>{copy.app.home}</Button>
    </div>
  );
}
