"use client";

import React, { useRef, useEffect } from "react";
import { MockComplaint } from "@/types/complaint.types";
import { ComplaintRow } from "./ComplaintRow";
import { cn } from "@/lib/utils";

interface ComplaintTableProps {
  complaints: MockComplaint[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onSelectAll: (checked: boolean) => void;
  className?: string;
}

export function ComplaintTable({
  complaints,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  className,
}: ComplaintTableProps) {
  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  const currentPageIds = complaints.map((c) => c.id);
  const selectedOnCurrentPage = currentPageIds.filter((id) =>
    selectedIds.includes(id)
  );

  const isAllSelected =
    currentPageIds.length > 0 &&
    selectedOnCurrentPage.length === currentPageIds.length;
  const isIndeterminate =
    selectedOnCurrentPage.length > 0 && !isAllSelected;

  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  return (
    <div
      className={cn(
        "hidden md:block w-full overflow-hidden rounded-xl border border-border bg-card shadow-none",
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground select-none">
              {/* Select All Checkbox */}
              <th scope="col" className="w-10 px-3.5 py-2.5 text-center">
                <label className="flex items-center justify-center cursor-pointer">
                  <input
                    ref={headerCheckboxRef}
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={(e) => onSelectAll(e.target.checked)}
                    aria-label="Select all complaints on current page"
                    className="w-3.5 h-3.5 rounded border-border text-primary focus:ring-primary cursor-pointer"
                  />
                </label>
              </th>

              <th scope="col" className="px-3.5 py-2.5">
                Ticket ID
              </th>
              <th scope="col" className="px-3.5 py-2.5">
                Defect Description
              </th>
              <th scope="col" className="px-3.5 py-2.5">
                Category
              </th>
              <th scope="col" className="px-3.5 py-2.5">
                Location / Ward
              </th>
              <th scope="col" className="px-3.5 py-2.5">
                Severity
              </th>
              <th scope="col" className="px-3.5 py-2.5">
                Status
              </th>
              <th scope="col" className="px-3.5 py-2.5">
                Logged
              </th>
              <th scope="col" className="px-3.5 py-2.5 text-right">
                Review
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-card">
            {complaints.map((item) => (
              <ComplaintRow
                key={item.id}
                complaint={item}
                isSelected={selectedIds.includes(item.id)}
                onToggleSelect={onToggleSelect}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ComplaintTable;
