import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComplaintsHeaderProps {
  className?: string;
}

export function ComplaintsHeader({ className }: ComplaintsHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2",
        className
      )}
    >
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
          My Complaints
        </h1>
        <p className="text-sm text-text-muted">
          Track the status of issues you&apos;ve reported.
        </p>
      </div>

      <Link
        href="/report"
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-sm font-medium shadow-2xs hover:shadow-xs transition-[transform,colors] duration-200 self-start sm:self-auto shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <Plus className="w-4 h-4 stroke-[2.2]" />
        <span>Report an Issue</span>
      </Link>
    </div>
  );
}
