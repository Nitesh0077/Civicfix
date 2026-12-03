"use client";

import React, { memo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { MockComplaint } from "@/types/complaint.types";
import { cn } from "@/lib/utils";
import { ExternalLink } from "lucide-react";
import { prefetchAdminComplaint } from "@/services/admin.service";
import { StatusBadge } from "@/components/shared/status-badge";
import { CategoryBadge } from "@/components/shared/category-badge";
import { PriorityBadge } from "@/components/shared/priority-badge";

interface ComplaintRowProps {
  complaint: MockComplaint;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  className?: string;
}

export const ComplaintRow = memo(function ComplaintRow({
  complaint,
  isSelected,
  onToggleSelect,
  className,
}: ComplaintRowProps) {
  const filters = useSearchParams().toString();
  const detailHref = "/admin/complaints/" + complaint.id + (filters ? "?" + filters : "");
  const queryClient = useQueryClient();
  const isHighSeverity =
    complaint.severity === "high" ||
    (complaint.severity as string) === "urgent" ||
    (complaint.severity as string) === "critical";

  const handlePrefetch = () => {
    prefetchAdminComplaint(queryClient, complaint.id);
  };

  const ticketId =
    complaint.ticketId ||
    (complaint.id.startsWith("CF-")
      ? complaint.id
      : `CF-${complaint.id.slice(0, 6).toUpperCase()}`);

  return (
    <tr
      onMouseEnter={handlePrefetch}
      className={cn(
        "border-b border-border transition-colors duration-300 hover:bg-muted/50 group",
        isSelected && "bg-muted/70",
        isHighSeverity && "border-l-2 border-l-destructive",
        !isHighSeverity && "border-l-2 border-l-transparent",
        className
      )}
    >
      {/* Checkbox */}
      <td className="w-10 px-3.5 py-2.5 text-center">
        <label className="flex items-center justify-center cursor-pointer">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(complaint.id)}
            aria-label={`Select complaint ${complaint.id}`}
            className="w-3.5 h-3.5 rounded border-border text-primary focus:ring-primary cursor-pointer"
          />
        </label>
      </td>

      {/* Complaint ID */}
      <td className="px-3.5 py-2.5 whitespace-nowrap">
        <Link
          href={detailHref}
          className="font-mono text-xs font-semibold text-foreground hover:text-primary transition-colors inline-flex items-center gap-1 group/id"
        >
          <span>{ticketId}</span>
          <ExternalLink className="w-3 h-3 opacity-0 group-hover/id:opacity-100 text-primary transition-opacity" />
        </Link>
      </td>

      {/* Issue */}
      <td className="px-3.5 py-2.5 max-w-[200px] sm:max-w-[240px]">
        <div className="truncate font-medium text-xs text-foreground" title={complaint.title || complaint.issue}>
          {complaint.title || complaint.issue}
        </div>
      </td>

      {/* Category */}
      <td className="px-3.5 py-2.5 whitespace-nowrap">
        <CategoryBadge category={complaint.category} />
      </td>

      {/* Location */}
      <td className="px-3.5 py-2.5 whitespace-nowrap">
        <span className="text-xs text-muted-foreground truncate max-w-[140px] block" title={complaint.location}>
          {complaint.location}
        </span>
      </td>

      {/* Severity */}
      <td className="px-3.5 py-2.5 whitespace-nowrap">
        <PriorityBadge priority={complaint.severity || complaint.priority || "medium"} />
      </td>

      {/* Status */}
      <td className="px-3.5 py-2.5 whitespace-nowrap">
        <StatusBadge status={complaint.status} />
      </td>

      {/* Reported */}
      <td className="px-3.5 py-2.5 whitespace-nowrap text-xs font-mono text-muted-foreground">
        {complaint.date}
      </td>

      {/* Action */}
      <td className="px-3.5 py-2.5 whitespace-nowrap text-right">
        <Link
          href={detailHref}
          onFocus={handlePrefetch}
          className="inline-flex items-center justify-center h-7 px-2.5 text-xs font-medium rounded border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
        >
          Review
        </Link>
      </td>
    </tr>
  );
});

export default ComplaintRow;
