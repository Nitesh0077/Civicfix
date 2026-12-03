import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { DashboardComplaint } from "./types";
import { StatusBadge } from "@/components/shared/status-badge";

interface MobileComplaintCardProps {
  complaint: DashboardComplaint;
}

export function MobileComplaintCard({ complaint }: MobileComplaintCardProps) {
  return (
    <div className="p-4 rounded-xl bg-card border border-border shadow-none space-y-3">
      {/* Top row: ID and Status */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs font-semibold text-foreground">
          {complaint.id}
        </span>
        <StatusBadge status={complaint.status} />
      </div>

      {/* Middle row: Issue title and location */}
      <div>
        <h4 className="text-sm font-semibold text-foreground">
          {complaint.issue}
        </h4>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{complaint.location}</span>
        </div>
      </div>

      {/* Bottom row: Date and View Details button */}
      <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
        <span className="font-mono text-xs text-muted-foreground">{complaint.date}</span>
        <Link
          href={`/complaints/${complaint.linkId}`}
          className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
