"use client";

import React, { memo } from "react";
import Link from "next/link";
import { Edit2, Power, ArrowRight } from "lucide-react";
import { DepartmentWithStats } from "@/types/department.types";
import { DepartmentStatusBadge } from "./DepartmentStatusBadge";
import { cn } from "@/lib/utils";

interface DepartmentCardProps {
  department: DepartmentWithStats;
  onEdit: () => void;
  onToggleStatus: () => void;
  className?: string;
}

export const DepartmentCard = memo(function DepartmentCard({
  department,
  onEdit,
  onToggleStatus,
  className,
}: DepartmentCardProps) {
  return (
    <div
      className={cn(
        "glass-card p-4 rounded-2xl border border-line hover:shadow-hover hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200 space-y-3",
        className
      )}
    >
      {/* Header: Title + Status + Action Buttons */}
      <div className="flex items-start justify-between gap-2 border-b border-line pb-2.5">
        <div>
          <Link
            href={`/admin/departments/${department.id}`}
            className="font-bold text-sm text-text hover:text-brand-600 transition-colors"
          >
            {department.name}
          </Link>
          <p className="text-xs text-text-muted line-clamp-1 mt-0.5">
            {department.description}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <DepartmentStatusBadge status={department.status} />

          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${department.name}`}
            className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleStatus}
            aria-label={
              department.status === "active"
                ? `Disable ${department.name}`
                : `Enable ${department.name}`
            }
            className={cn(
              "p-1.5 rounded-lg transition-colors cursor-pointer",
              department.status === "active"
                ? "text-text-subtle hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                : "text-text-subtle hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40"
            )}
          >
            <Power className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Grid of Complaints Metrics with Tabular Numbers */}
      <div className="grid grid-cols-4 gap-2 text-center text-xs">
        <div className="p-2 rounded-xl bg-surface-muted border border-line/60">
          <span className="text-xs text-text-muted block">Total</span>
          <span className="font-bold text-sm text-text tabular-nums">
            {department.totalComplaints}
          </span>
        </div>

        <div className="p-2 rounded-xl bg-status-pending-bg border border-status-pending-border">
          <span className="text-xs text-status-pending-fg block">Pending</span>
          <span className="font-bold text-sm text-status-pending-fg tabular-nums">
            {department.pendingCount}
          </span>
        </div>

        <div className="p-2 rounded-xl bg-status-progress-bg border border-status-progress-border">
          <span className="text-xs text-status-progress-fg block">In Prog.</span>
          <span className="font-bold text-sm text-status-progress-fg tabular-nums">
            {department.inProgressCount}
          </span>
        </div>

        <div className="p-2 rounded-xl bg-status-resolved-bg border border-status-resolved-border">
          <span className="text-xs text-status-resolved-fg block">Resolved</span>
          <span className="font-bold text-sm text-status-resolved-fg tabular-nums">
            {department.resolvedCount}
          </span>
        </div>
      </div>

      {/* Resolution Rate & Workload Bar */}
      <div className="flex items-center justify-between text-xs pt-1 text-text-muted">
        <span>Resolution Rate:</span>
        <span className="font-bold text-text tabular-nums">
          {department.resolutionRate}%
        </span>
      </div>

      {/* View Details Action */}
      <div className="pt-1">
        <Link
          href={`/admin/departments/${department.id}`}
          className="w-full h-8 px-3 text-xs font-semibold rounded-xl bg-surface-muted hover:bg-brand-600 text-text hover:text-white transition-colors duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs group"
        >
          <span>View Department</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
});

export default DepartmentCard;
