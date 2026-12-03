import Image from "next/image";
import Link from "next/link";
import { Check, Clock3, MapPin } from "lucide-react";

/** Fictional example, not live report data. */
export function ReportPreview() {
  return (
    <div className="flex min-w-0 flex-col justify-center bg-brand-100 p-5 sm:p-8 lg:p-10">
      <div className="overflow-hidden rounded-2xl border border-line bg-surface text-text shadow-floating">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <h2 className="text-base font-semibold">Your report, at a glance</h2>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-text-muted">Example report</span>
        </div>
        <div className="relative h-36 sm:h-44">
          <Image src="/images/indian-pothole-road.jpg" alt="Illustrative photo of a pothole on a neighborhood road" fill sizes="(max-width: 767px) 92vw, (max-width: 1279px) 45vw, 480px" className="object-cover" />
        </div>
        <div className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Pothole near the park</h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-text-muted"><MapPin className="size-4" aria-hidden="true" />Sample neighborhood</p>
            </div>
            <span className="rounded-full border border-status-progress-border bg-status-progress-bg px-2.5 py-1 text-xs font-semibold text-status-progress-fg">In progress</span>
          </div>
          <ol aria-label="Example report timeline" className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
            <li className="flex items-center gap-3"><Check className="size-4 shrink-0 text-primary" aria-hidden="true" /><span>Report received</span></li>
            <li className="flex items-center gap-3"><Check className="size-4 shrink-0 text-primary" aria-hidden="true" /><span>Reviewed by the city team</span></li>
            <li className="flex items-center gap-3 font-semibold"><Clock3 className="size-4 shrink-0 text-primary" aria-hidden="true" /><span>Repair in progress</span></li>
          </ol>
          <p className="mt-4 text-xs leading-relaxed text-text-muted">Illustrative photo, location, and statuses. Actual updates depend on your report.</p>
        </div>
      </div>
      <Link href="/map" className="mt-4 self-center py-2 text-sm font-semibold text-primary underline underline-offset-4">Explore the community map</Link>
    </div>
  );
}
