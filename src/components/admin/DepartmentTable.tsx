"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MoreVertical, Edit2, Power, Eye, ExternalLink } from "lucide-react";
import { DepartmentWithStats } from "@/types/department.types";
import { DepartmentStatusBadge } from "./DepartmentStatusBadge";
import { cn } from "@/lib/utils";

interface DepartmentTableProps {
  departments: DepartmentWithStats[];
  onEditDepartment: (dept: DepartmentWithStats) => void;
  onToggleStatus: (dept: DepartmentWithStats) => void;
  className?: string;
}

export function DepartmentTable({
  departments,
  onEditDepartment,
  onToggleStatus,
  className,
}: DepartmentTableProps) {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  return (
    <div
      className={cn(
        "hidden md:block w-full overflow-hidden rounded-2xl border border-line bg-surface shadow-2xs",
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-line text-xs font-medium text-text-muted bg-surface-muted/70">
              <th scope="col" className="py-3 px-4">
                Department
              </th>
              <th scope="col" className="py-3 px-4">
                Status
              </th>
              <th scope="col" className="py-3 px-4">
                Complaints Workload
              </th>
              <th scope="col" className="py-3 px-4">
                Pending
              </th>
              <th scope="col" className="py-3 px-4">
                In Progress
              </th>
              <th scope="col" className="py-3 px-4">
                Resolved
              </th>
              <th scope="col" className="py-3 px-4">
                Resolution Rate
              </th>
              <th scope="col" className="py-3 px-4 text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {departments.map((dept) => {
              const isMenuActive = activeMenuId === dept.id;

              return (
                <tr
                  key={dept.id}
                  className="hover:bg-surface-muted/80 transition-colors duration-300 group"
                >
                  {/* Department Name & Description */}
                  <td className="py-3 px-4 max-w-[200px]">
                    <Link
                      href={`/admin/departments/${dept.id}`}
                      className="font-bold text-xs text-text hover:text-brand-600 transition-colors block truncate"
                    >
                      {dept.name}
                    </Link>
                    <p className="text-xs text-text-muted truncate mt-0.5" title={dept.description}>
                      {dept.description}
                    </p>
                  </td>

                  {/* Status Badge */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <DepartmentStatusBadge status={dept.status} />
                  </td>

                  {/* Complaints Workload (Section 19) */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-text">
                        <span>{dept.totalComplaints}</span>
                        <span className="text-xs text-text-muted font-normal">complaints</span>
                      </div>
                      <div className="w-24 h-1.5 rounded-full bg-surface-muted overflow-hidden">
                        <div
                          style={{ width: `${dept.workloadPercentage}%` }}
                          className="h-full rounded-full bg-blue-500 transition-colors duration-300"
                        />
                      </div>
                    </div>
                  </td>

                  {/* Pending */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      {dept.pendingCount}
                    </span>
                  </td>

                  {/* In Progress */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      {dept.inProgressCount}
                    </span>
                  </td>

                  {/* Resolved */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-semibold text-primary">
                      {dept.resolvedCount}
                    </span>
                  </td>

                  {/* Resolution Rate (Section 20) */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-text w-9">
                        {dept.resolutionRate}%
                      </span>
                      <div className="w-16 h-1.5 rounded-full bg-surface-muted overflow-hidden">
                        <div
                          style={{ width: `${dept.resolutionRate}%` }}
                          className={cn(
                            "h-full rounded-full",
                            dept.resolutionRate >= 70
                              ? "bg-primary"
                              : dept.resolutionRate >= 40
                              ? "bg-blue-600"
                              : "bg-amber-500"
                          )}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Action Menu (Section 12, 14, 15) */}
                  <td className="py-3 px-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {/* View Button */}
                      <Link
                        href={`/admin/departments/${dept.id}`}
                        className="h-8 px-3 text-xs font-semibold rounded-lg border border-line bg-surface text-text hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors duration-300 inline-flex items-center gap-1 shadow-2xs"
                      >
                        <span>View</span>
                      </Link>

                      {/* Dropdown Action Trigger */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenuId(isMenuActive ? null : dept.id)
                          }
                          aria-label={`Action menu for ${dept.name}`}
                          className="h-9 w-9 rounded-lg border border-line bg-surface text-text-muted hover:text-text hover:bg-surface-muted transition-colors flex items-center justify-center cursor-pointer shadow-2xs"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Action Menu Popover */}
                        {isMenuActive && (
                          <div
                            className="frosted-panel glass-overlay absolute right-0 top-full mt-1 z-30 w-36 rounded-xl border border-line p-1 text-left text-xs divide-y divide-line animate-in duration-300"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="py-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onEditDepartment(dept);
                                }}
                                className="w-full px-2.5 py-1.5 rounded-lg text-text hover:bg-surface-muted flex items-center gap-2 cursor-pointer font-medium"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-text-subtle" />
                                <span>Edit</span>
                              </button>
                            </div>

                            <div className="py-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  onToggleStatus(dept);
                                }}
                                className={cn(
                                  "w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer font-medium",
                                  dept.status === "active"
                                    ? "text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                                    : "text-primary hover:bg-primary/10"
                                )}
                              >
                                <Power className="w-3.5 h-3.5" />
                                <span>
                                  {dept.status === "active" ? "Disable" : "Enable"}
                                </span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DepartmentTable;
