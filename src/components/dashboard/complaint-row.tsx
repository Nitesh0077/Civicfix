import React, { memo } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardComplaint } from "./types";
import { StatusBadge } from "@/components/shared/status-badge";
import { prefetchComplaint } from "@/services/complaints.service";

interface ComplaintRowProps {
  complaint: DashboardComplaint;
}

export const ComplaintRow = memo(function ComplaintRow({ complaint }: ComplaintRowProps) {
  const queryClient = useQueryClient();

  const handlePrefetch = () => {
    prefetchComplaint(queryClient, complaint.linkId);
  };

  return (
    <tr
      className="hover:bg-muted/40 transition-colors duration-300 group"
      onMouseEnter={handlePrefetch}
    >
      {/* Complaint ID */}
      <td className="py-3 px-4 font-mono text-xs font-semibold text-foreground">
        <Link
          href={`/complaints/${complaint.linkId}`}
          className="hover:text-primary transition-colors"
          onFocus={handlePrefetch}
        >
          {complaint.id}
        </Link>
      </td>

      {/* Issue Category */}
      <td className="py-3 px-4 text-xs font-medium text-foreground">
        {complaint.issue}
      </td>

      {/* Location */}
      <td className="py-3 px-4 text-xs text-muted-foreground">
        {complaint.location}
      </td>

      {/* Status Badge */}
      <td className="py-3 px-4">
        <StatusBadge status={complaint.status} />
      </td>

      {/* Date */}
      <td className="py-3 px-4 text-xs font-mono text-muted-foreground">
        {complaint.date}
      </td>

      {/* Action */}
      <td className="py-3 px-4 text-right">
        <Link
          href={`/complaints/${complaint.linkId}`}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-primary hover:bg-muted transition-colors"
          onFocus={handlePrefetch}
        >
          <span>View</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </td>
    </tr>
  );
});
