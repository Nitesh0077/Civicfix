"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Eye } from "lucide-react";
import { MockComplaint } from "@/types/complaint.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

interface RecentComplaintsProps {
  complaints: MockComplaint[];
  className?: string;
}

export function RecentComplaints({ complaints, className }: RecentComplaintsProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-rest space-y-4",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-1 border-b border-line">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-text">
            Recent Complaints
          </h2>
          <p className="text-xs text-text-muted mt-0.5">
            Latest registered citizen submissions across all wards.
          </p>
        </div>

        <Link
          href="/admin/complaints"
          className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline inline-flex items-center gap-1 transition-colors"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {complaints.length === 0 ? (
        <div className="py-8 text-center text-xs text-text-muted">
          No complaints recorded yet.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-text-muted">
                  <th className="pb-3 font-semibold w-24">ID</th>
                  <th className="pb-3 font-semibold">Issue</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {complaints.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-surface-muted/70 transition-colors group"
                  >
                    {/* ID */}
                    <td className="py-3.5 font-mono font-bold text-text">
                      <span className="px-2 py-0.5 rounded bg-surface-muted border border-line">
                        {item.id}
                      </span>
                    </td>

                    {/* Issue */}
                    <td className="py-3.5 font-medium text-text max-w-[260px] truncate pr-3">
                      <span className="truncate block" title={item.title}>
                        {item.title}
                      </span>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 text-text-muted whitespace-nowrap">
                      {item.category}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>

                    {/* Date */}
                    <td className="py-3.5 text-text-muted whitespace-nowrap">
                      {item.date}
                    </td>

                    {/* Action */}
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/complaints/${item.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line text-xs font-semibold text-text hover:bg-surface-muted transition-colors cursor-pointer"
                      >
                        <Eye className="w-3 h-3 text-text-subtle" />
                        <span>View</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards View */}
          <div className="md:hidden space-y-3 pt-1">
            {complaints.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-line bg-surface space-y-2 hover:bg-surface-muted/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-text bg-surface-muted px-2 py-0.5 rounded border border-line">
                    {item.id}
                  </span>
                  <StatusBadge status={item.status} />
                </div>

                <div>
                  <p className="text-xs font-bold text-text line-clamp-1">
                    {item.title}
                  </p>
                  <p className="text-xs text-text-muted mt-0.5">
                    {item.category} &bull; {item.location}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-line text-xs text-text-muted">
                  <span>{item.date}</span>

                  <Link
                    href={`/admin/complaints/${item.id}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-muted hover:bg-surface-raised text-xs font-semibold text-text transition-colors"
                  >
                    <span>View</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default RecentComplaints;
