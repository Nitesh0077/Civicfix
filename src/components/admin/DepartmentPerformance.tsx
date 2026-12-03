"use client";

import React from "react";
import { Building2 } from "lucide-react";
import { AnalyticsDepartmentStat } from "@/types/analytics.types";
import { cn } from "@/lib/utils";

interface DepartmentPerformanceProps {
  departments: AnalyticsDepartmentStat[];
  className?: string;
}

export function DepartmentPerformance({
  departments,
  className,
}: DepartmentPerformanceProps) {
  return (
    <div
      className={cn(
        "p-5 rounded-2xl border border-line bg-surface shadow-2xs space-y-4",
        className
      )}
    >
      <div className="space-y-0.5 border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-brand-600" />
          <h2 className="text-sm font-bold text-text tracking-tight">
            Department Performance
          </h2>
        </div>
        <p className="text-xs text-text-muted">
          Comprehensive caseload, pending queues, and resolution efficacy
        </p>
      </div>

      {/* Desktop Table View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-line text-xs font-medium text-text-muted bg-surface-muted/70">
              <th scope="col" className="py-2.5 px-3">
                Department
              </th>
              <th scope="col" className="py-2.5 px-3">
                Complaints
              </th>
              <th scope="col" className="py-2.5 px-3">
                Resolved
              </th>
              <th scope="col" className="py-2.5 px-3">
                Pending
              </th>
              <th scope="col" className="py-2.5 px-3">
                Resolution Rate
              </th>
              <th scope="col" className="py-2.5 px-3 text-right">
                Avg. Time
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {departments.map((dept) => (
              <tr
                key={dept.name}
                className="hover:bg-surface-muted/80 transition-colors duration-300"
              >
                <td className="py-2.5 px-3 font-semibold text-text">
                  {dept.name}
                </td>
                <td className="py-2.5 px-3 font-bold text-text">
                  {dept.total.toLocaleString()}
                </td>
                <td className="py-2.5 px-3 text-brand-600 font-semibold">
                  {dept.resolved.toLocaleString()}
                </td>
                <td className="py-2.5 px-3 text-amber-600 font-medium">
                  {dept.pending.toLocaleString()}
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-text w-10">
                      {dept.resolutionRate.toFixed(1)}%
                    </span>
                    <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        style={{ width: `${dept.resolutionRate}%` }}
                        className={cn(
                          "h-full rounded-full",
                          dept.resolutionRate >= 70
                            ? "bg-primary"
                            : dept.resolutionRate >= 50
                            ? "bg-sky-600 dark:bg-sky-500"
                            : "bg-amber-500"
                        )}
                      />
                    </div>
                  </div>
                </td>
                <td className="py-2.5 px-3 font-mono font-medium text-right text-text">
                  {dept.avgDays.toFixed(1)} days
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View (Section 9) */}
      <div className="sm:hidden space-y-2.5">
        {departments.map((dept) => (
          <div
            key={dept.name}
            className="p-3 rounded-xl border border-line bg-surface-muted/50 space-y-2 text-xs"
          >
            <div className="flex items-center justify-between font-bold text-text">
              <span>{dept.name}</span>
              <span className="text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                {dept.resolutionRate.toFixed(1)}% resolved
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-border">
              <div>
                <span className="text-text-muted block">Total</span>
                <span className="font-bold text-text">{dept.total}</span>
              </div>
              <div>
                <span className="text-text-muted block">Resolved</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{dept.resolved}</span>
              </div>
              <div>
                <span className="text-text-muted block">Avg. Time</span>
                <span className="font-medium text-text">{dept.avgDays} d</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DepartmentPerformance;
