import React, { memo } from "react";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { MockComplaint } from "@/types/complaint.types";
import { ComplaintStatusBadge } from "./complaint-status";
import { prefetchComplaint } from "@/services/complaints.service";
import { cn } from "@/lib/utils";

interface ComplaintTableProps {
  complaints: MockComplaint[];
  className?: string;
}

const ComplaintTableRow = memo(function ComplaintTableRow({ item }: { item: MockComplaint }) {
  const queryClient = useQueryClient();

  const handlePrefetch = () => {
    prefetchComplaint(queryClient, item.id);
  };

  return (
    <tr
      className="hover:bg-surface-muted/70 transition-colors group"
      onMouseEnter={handlePrefetch}
    >
      {/* 1. Complaint ID */}
      <td className="py-3.5 px-4 sm:px-5 font-mono font-bold text-text">
        <Link
          href={`/complaints/${item.id}`}
          onFocus={handlePrefetch}
          className="hover:text-brand-600 focus-visible:outline-none focus-visible:underline transition-colors"
        >
          {item.id}
        </Link>
      </td>

      {/* 2. Issue */}
      <td className="py-3.5 px-4">
        <div className="min-w-0 max-w-[200px] lg:max-w-xs">
          <p className="font-semibold text-text truncate">
            {item.category || item.issue}
          </p>
          <p className="text-xs text-text-muted truncate mt-0.5">
            {item.title}
          </p>
        </div>
      </td>

      {/* 3. Location */}
      <td className="py-3.5 px-4 text-text-muted">
        <div className="flex items-center gap-1.5 min-w-0 max-w-[180px] truncate">
          <MapPin className="w-3.5 h-3.5 text-text-subtle shrink-0" />
          <span className="truncate" title={item.fullAddress || item.location}>
            {item.location}
          </span>
        </div>
      </td>

      {/* 4. Status */}
      <td className="py-3.5 px-4">
        <ComplaintStatusBadge status={item.status} />
      </td>

      {/* 5. Date */}
      <td className="py-3.5 px-4 text-text-muted whitespace-nowrap">
        {item.date}
      </td>

      {/* 6. Action */}
      <td className="py-3.5 px-4 sm:px-5 text-right whitespace-nowrap">
        <Link
          href={`/complaints/${item.id}`}
          onFocus={handlePrefetch}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line hover:border-brand-600 bg-surface hover:bg-brand-50/40 text-text hover:text-brand-600 font-medium text-xs shadow-2xs transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <span>View</span>
          <ArrowRight className="w-3 h-3 text-text-subtle group-hover:text-brand-600 group-hover:translate-x-0.5 transition-transform duration-300" />
        </Link>
      </td>
    </tr>
  );
});

export function ComplaintTable({ complaints, className }: ComplaintTableProps) {
  return (
    <div
      className={cn(
        "hidden sm:block overflow-hidden rounded-2xl border border-line bg-surface shadow-2xs",
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-line bg-surface-muted/75 text-text-muted font-semibold text-xs uppercase tracking-wider">
              <th scope="col" className="py-3 px-4 sm:px-5">
                Complaint ID
              </th>
              <th scope="col" className="py-3 px-4">
                Issue
              </th>
              <th scope="col" className="py-3 px-4">
                Location
              </th>
              <th scope="col" className="py-3 px-4">
                Status
              </th>
              <th scope="col" className="py-3 px-4">
                Date
              </th>
              <th scope="col" className="py-3 px-4 sm:px-5 text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {complaints.map((item) => (
              <ComplaintTableRow key={item.id} item={item} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
