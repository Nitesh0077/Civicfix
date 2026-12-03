import Link from "next/link";
import { ArrowRight, PlusCircle, Inbox } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardComplaint } from "./types";
import { ComplaintRow } from "./complaint-row";
import { MobileComplaintCard } from "./mobile-complaint-card";
import { MotionList, MotionItem } from "@/components/shared/motion";
import { prefetchComplaints } from "@/services/complaints.service";

interface RecentComplaintsProps {
  complaints: DashboardComplaint[];
}

export function RecentComplaints({ complaints }: RecentComplaintsProps) {
  const queryClient = useQueryClient();
  const hasComplaints = complaints.length > 0;

  return (
    <div className="bg-card rounded-xl border border-border shadow-none overflow-hidden">
      {/* Section Header */}
      <div className="p-4 sm:p-5 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-foreground tracking-tight">
            Recent Complaints
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Track status updates on your recently reported civic issues
          </p>
        </div>

        {hasComplaints && (
          <Link
            href="/complaints"
            onMouseEnter={() => prefetchComplaints(queryClient)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* Content Area */}
      {!hasComplaints ? (
        /* Empty State */
        <div className="py-12 px-4 text-center space-y-3">
          <div className="w-10 h-10 rounded-lg bg-muted border border-border flex items-center justify-center mx-auto text-muted-foreground">
            <Inbox className="w-5 h-5 stroke-[1.75]" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">
            No complaints yet
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Report a civic issue and track its progress here.
          </p>
          <div className="pt-2">
            <Link
              href="/report"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent hover:bg-accent/90 text-accent-foreground text-xs font-semibold shadow-none transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Report an Issue</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-muted-foreground font-medium">
                  <th className="py-3 px-4 micro-label">
                    Complaint ID
                  </th>
                  <th className="py-3 px-4 micro-label">
                    Issue
                  </th>
                  <th className="py-3 px-4 micro-label">
                    Location
                  </th>
                  <th className="py-3 px-4 micro-label">
                    Status
                  </th>
                  <th className="py-3 px-4 micro-label">
                    Date
                  </th>
                  <th className="py-3 px-4 micro-label text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {complaints.map((item) => (
                  <ComplaintRow key={item.id} complaint={item} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards with staggered fadeUp */}
          <MotionList className="md:hidden p-4 space-y-3">
            {complaints.map((item) => (
              <MotionItem key={item.id}>
                <MobileComplaintCard complaint={item} />
              </MotionItem>
            ))}
          </MotionList>
        </>
      )}
    </div>
  );
}
