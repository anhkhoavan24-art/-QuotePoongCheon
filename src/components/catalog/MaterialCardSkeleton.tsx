import { Skeleton } from "@/components/ui/skeleton";

export function MaterialCardSkeleton() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs"
      aria-hidden
    >
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-5 w-28 rounded-md" />
          <Skeleton className="h-5 w-10 rounded-md" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-5 w-28 rounded-md" />
        </div>
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-auto h-4 w-2/5" />
      </div>
      <div className="flex items-end justify-between gap-3 border-t border-border/75 bg-surface/75 px-4 py-3">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-6 w-28" />
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <Skeleton className="h-3.5 w-14" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
    </div>
  );
}
