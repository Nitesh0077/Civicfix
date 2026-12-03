import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DraftSavedBadge } from "@/state/report-state";

interface ReportHeaderProps {
  title?: string;
  description?: string;
}

export function ReportHeader({
  title = "What needs fixing?",
  description = "Choose the category that best matches what you saw.",
}: ReportHeaderProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="size-4" /> Dashboard
        </Link>
        <DraftSavedBadge />
      </div>
      <div>
        <h1 className="text-3xl font-semibold text-primary sm:text-4xl">{title}</h1>
        <p className="mt-2 text-base text-text-muted">{description}</p>
      </div>
    </div>
  );
}
export default ReportHeader;
