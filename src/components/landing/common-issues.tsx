import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { REPORT_CATEGORIES } from "@/lib/constants/categories.constants";

export function CommonIssues() {
  return (
    <section className="mx-auto w-[92%] max-w-7xl py-12 sm:py-16">
      <h2 className="mb-4 text-3xl font-semibold tracking-tight">What needs fixing?</h2>
      <p className="mb-6 max-w-2xl text-base text-text-muted">Choose an issue to start your report with the category already selected.</p>
      <div className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
        {REPORT_CATEGORIES.map(({ id, name, icon: Icon }) => (
          <Link key={id} href={`/report?category=${id}`}
            className="group flex min-h-20 items-center justify-between gap-4 border-b border-line px-3 py-5 font-semibold transition-colors hover:bg-muted hover:text-primary focus-visible:bg-muted">
            <span className="flex items-center gap-3"><Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />{name}</span><ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}
export default CommonIssues;
