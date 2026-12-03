import * as React from "react";
import { cn } from "@/lib/utils";

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn("skeleton rounded-xl", className)}
      aria-hidden="true"
      {...props}
    />
  );
}

export function StatCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "p-4 sm:p-5 rounded-2xl border border-line bg-surface shadow-rest space-y-3",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="w-10 h-10 rounded-xl" />
      </div>
      <Skeleton className="h-8 w-28 rounded-lg" />
      <Skeleton className="h-3 w-36" />
    </div>
  );
}

export function ComplaintCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "p-5 rounded-2xl border border-line bg-surface shadow-rest space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-20 rounded-md" />
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-28 rounded-md" />
        <Skeleton className="h-6 w-3/4 rounded-lg" />
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-line/60">
        <Skeleton className="h-4 w-40 rounded-md" />
        <Skeleton className="h-4 w-24 rounded-md" />
      </div>
      <div className="space-y-1.5 pt-1">
        <Skeleton className="h-3 w-full rounded-full" />
      </div>
      <div className="flex items-center justify-between pt-1">
        <Skeleton className="h-8 w-20 rounded-xl" />
        <Skeleton className="h-4 w-24 rounded-md" />
      </div>
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  cols = 5,
  className,
}: {
  rows?: number;
  cols?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-line bg-surface shadow-rest overflow-hidden",
        className
      )}
    >
      {/* Table header */}
      <div className="p-4 border-b border-line bg-surface-muted flex items-center justify-between gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1 rounded-md" />
        ))}
      </div>
      {/* Table rows */}
      <div className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="p-4 flex items-center justify-between gap-4">
            {Array.from({ length: cols }).map((_, c) => (
              <Skeleton
                key={c}
                className={cn(
                  "h-4 flex-1 rounded-md",
                  c === 0 ? "max-w-[120px]" : c === 1 ? "max-w-[200px]" : ""
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton({
  height = "h-72",
  className,
}: {
  height?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "p-5 rounded-2xl border border-line bg-surface shadow-rest space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div className="space-y-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <div className={cn("w-full flex items-end gap-3 pt-4 px-2", height)}>
        <Skeleton className="h-3/4 flex-1 rounded-t-lg" />
        <Skeleton className="h-1/2 flex-1 rounded-t-lg" />
        <Skeleton className="h-5/6 flex-1 rounded-t-lg" />
        <Skeleton className="h-2/3 flex-1 rounded-t-lg" />
        <Skeleton className="h-4/5 flex-1 rounded-t-lg" />
        <Skeleton className="h-3/5 flex-1 rounded-t-lg" />
        <Skeleton className="h-full flex-1 rounded-t-lg" />
      </div>
    </div>
  );
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "p-5 rounded-2xl border border-line bg-surface shadow-rest space-y-4",
        className
      )}
    >
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}

export default Skeleton;

