import React from "react";
import { MockComplaint } from "@/types/complaint.types";
import { ComplaintStatusBadge } from "./complaint-status";
import { formatDate } from "@/lib/date";
import { cn } from "@/lib/utils";

interface ComplaintInfoCardProps {
  complaint: MockComplaint;
  className?: string;
}

export function ComplaintInfoCard({
  complaint,
  className,
}: ComplaintInfoCardProps) {
  const updatedFormatted = complaint.updatedAt
    ? formatDate(complaint.updatedAt)
    : complaint.date;

  const infoItems = [
    { label: "Complaint ID", value: complaint.id, isMono: true },
    { label: "Category", value: complaint.category || complaint.issue },
    { label: "Severity", value: `${complaint.severity.toUpperCase()} Priority` },
    { label: "Reported Date", value: complaint.date },
    { label: "Last Updated", value: updatedFormatted },
    {
      label: "Status",
      customRender: <ComplaintStatusBadge status={complaint.status} />,
    },
  ];

  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-2xs space-y-4",
        className
      )}
    >
      <div className="pb-2 border-b border-line">
        <h2 className="text-sm sm:text-base font-bold text-text tracking-tight">
          Complaint Information
        </h2>
      </div>

      {/* 2-Column Key-Value List on Desktop, Single Column on Mobile */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 text-xs">
        {infoItems.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between sm:justify-start sm:gap-4 py-1 border-b border-slate-100 last:border-b-0 sm:last:border-b sm:[&:nth-last-child(2)]:border-b-0"
          >
            <dt className="text-text-muted font-medium min-w-[100px]">
              {item.label}
            </dt>
            <dd className="font-semibold text-text text-right sm:text-left">
              {item.customRender || (
                <span className={item.isMono ? "font-mono" : ""}>
                  {item.value}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
