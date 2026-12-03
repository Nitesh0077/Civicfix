import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface MapPageHeaderProps {
  className?: string;
}

export function MapPageHeader({ className }: MapPageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4",
        className
      )}
    >
      <div className="space-y-0.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text">
          Community Map
        </h1>
        <p className="text-sm text-text-muted">
          Explore reported civic issues in your area.
        </p>
      </div>

      <Link
        href="/report"
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-sm font-medium shadow-2xs hover:shadow-xs transition-[transform,colors] duration-200 self-start sm:self-auto shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 cursor-pointer"
      >
        <Plus className="w-4 h-4 stroke-[2.2]" />
        <span>Report an Issue</span>
      </Link>
    </div>
  );
}
