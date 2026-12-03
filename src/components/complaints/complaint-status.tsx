"use client";

import { StatusBadge, type StatusBadgeProps, type ComplaintStatusType } from "@/components/shared/status-badge";

export interface ComplaintStatusBadgeProps {
  status: ComplaintStatusType;
  className?: string;
  showIcon?: boolean;
}

export function ComplaintStatusBadge({
  status,
  className,
  showIcon = true,
}: ComplaintStatusBadgeProps) {
  return <StatusBadge status={status} className={className} showDot={showIcon} />;
}

export default ComplaintStatusBadge;
