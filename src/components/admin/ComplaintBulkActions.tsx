"use client";

import React, { useState } from "react";
import { Check, X, Building2, Clock, CheckCircle2, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface ComplaintBulkActionsProps {
  selectedCount: number;
  onUpdateStatus: (status: string) => void;
  onAssignDepartment: (dept: string) => void;
  onClearSelection: () => void;
  className?: string;
}

export function ComplaintBulkActions({
  selectedCount,
  onUpdateStatus,
  onAssignDepartment,
  onClearSelection,
  className,
}: ComplaintBulkActionsProps) {
  if (selectedCount === 0) return null;

  return (
    <div
      role="region"
      aria-label="Bulk actions toolbar"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-900 text-white rounded-xl shadow-lg border border-slate-800 animate-in fade-in slide-in-from-bottom-2 duration-300",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs font-semibold tracking-wide">
          {selectedCount} complaint{selectedCount > 1 ? "s" : ""} selected
        </span>
      </div>

      <div className="flex items-center gap-2">
        {/* Status Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="h-8 px-3 text-xs font-semibold rounded-lg bg-slate-800 text-white hover:bg-slate-700 active:scale-[0.98] transition-[transform,background-color] duration-300 inline-flex items-center gap-1.5 cursor-pointer shadow-xs border border-slate-700"
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Change Status</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 bg-surface border border-line p-1">
            <DropdownMenuItem
              onClick={() => onUpdateStatus("in_progress")}
              className="text-xs cursor-pointer py-1.5"
            >
              In Progress
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onUpdateStatus("resolved")}
              className="text-xs cursor-pointer py-1.5 text-emerald-600"
            >
              Resolved
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onUpdateStatus("pending")}
              className="text-xs cursor-pointer py-1.5 text-amber-600"
            >
              Pending Triage
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Department Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="h-8 px-3 text-xs font-semibold rounded-lg bg-slate-800 text-white hover:bg-slate-700 active:scale-[0.98] transition-[transform,background-color] duration-300 inline-flex items-center gap-1.5 cursor-pointer shadow-xs border border-slate-700"
            >
              <Building2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Assign Dept</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 bg-surface border border-line p-1">
            <DropdownMenuItem
              onClick={() => onAssignDepartment("Roads")}
              className="text-xs cursor-pointer py-1.5"
            >
              Roads
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onAssignDepartment("Sanitation")}
              className="text-xs cursor-pointer py-1.5"
            >
              Sanitation
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onAssignDepartment("Electrical")}
              className="text-xs cursor-pointer py-1.5"
            >
              Electrical
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onAssignDepartment("Water")}
              className="text-xs cursor-pointer py-1.5"
            >
              Water
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onAssignDepartment("Drainage")}
              className="text-xs cursor-pointer py-1.5"
            >
              Drainage
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Clear Selection */}
        <button
          type="button"
          onClick={onClearSelection}
          aria-label="Clear selection"
          className="h-8 px-2.5 text-xs font-medium rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors inline-flex items-center gap-1 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>Clear</span>
        </button>
      </div>
    </div>
  );
}

export default ComplaintBulkActions;
