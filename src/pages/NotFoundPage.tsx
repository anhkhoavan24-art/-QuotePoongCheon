import { Link } from "react-router-dom";
import { ArrowLeft, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/copy";

export function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <SearchX className="size-6" aria-hidden />
      </span>
      <h1 className="text-3xl font-semibold tracking-tight tabular-nums">404</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        {copy.common.pageNotFound}
      </p>
      <Button render={<Link to="/" />}>
        <ArrowLeft data-icon="inline-start" />
        {copy.app.home}
      </Button>
    </div>
  );
}
