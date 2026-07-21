import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function MaterialCardSkeleton() {
  return (
    <Card className="h-full" aria-hidden>
      <CardHeader>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-3 w-24" />
        </div>
        <CardAction>
          <Skeleton className="h-5 w-10 rounded-full" />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <Skeleton className="h-5 w-20 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <Skeleton className="mt-auto h-4 w-2/5" />
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-6 w-28" />
        </div>
        <Skeleton className="h-8 w-24" />
      </CardFooter>
    </Card>
  );
}
