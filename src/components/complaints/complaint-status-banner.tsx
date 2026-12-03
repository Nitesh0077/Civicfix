import React from "react";
import { Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { MockComplaintStatus } from "@/types/complaint.types";
import { cn } from "@/lib/utils";

interface ComplaintStatusBannerProps {
  status: MockComplaintStatus;
  className?: string;
}

export function ComplaintStatusBanner({
  status,
  className,
}: ComplaintStatusBannerProps) {
  const configs = {
    pending: {
      message: "Your complaint has been submitted and is in the municipal queue awaiting review.",
      icon: AlertCircle,
      containerClasses: "bg-status-pending-bg border-status-pending-border text-status-pending-fg",
      iconClasses: "text-status-pending-dot",
      badge: "In Queue",
    },
    in_progress: {
      message: "The responsible department has dispatched a maintenance crew and work is actively underway.",
      icon: Clock,
      containerClasses: "bg-blue-50/90 border-blue-200/90 text-blue-900 dark:bg-blue-950/40 dark:border-blue-800/60 dark:text-blue-200",
      iconClasses: "text-blue-600 dark:text-blue-400",
      badge: "Active Inspection",
    },
    resolved: {
      message: "This issue has been verified and marked as fully resolved by the ward officer.",
      icon: CheckCircle2,
      containerClasses: "bg-status-resolved-bg border-status-resolved-border text-status-resolved-fg",
      iconClasses: "text-status-resolved-dot",
      badge: "Resolved & Closed",
    },
  };

  const config = configs[status] || {
    message: "Complaint is registered on the portal.",
    icon: Clock,
    containerClasses: "bg-surface-muted border-line text-text",
    iconClasses: "text-text-muted",
    badge: "Registered",
  };

  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border text-sm font-medium transition-colors duration-300 shadow-2xs",
        config.containerClasses,
        className
      )}
      role="status"
    >
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-surface/85 border border-current/15 flex items-center justify-center shrink-0 shadow-2xs">
          <Icon className={cn("w-4 h-4 stroke-[2.2]", config.iconClasses)} />
        </div>
        <span className="leading-snug">{config.message}</span>
      </div>

      <span className="self-start sm:self-auto px-2.5 py-1 rounded-full bg-surface/90 text-text border border-current/15 font-bold text-xs uppercase tracking-wider shrink-0 shadow-2xs">
        {config.badge}
      </span>
    </div>
  );
}

export default ComplaintStatusBanner;
