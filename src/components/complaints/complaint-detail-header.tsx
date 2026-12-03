import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MockComplaint } from "@/types/complaint.types";
import { ComplaintStatusBadge } from "./complaint-status";
import { cn } from "@/lib/utils";

interface ComplaintDetailHeaderProps {
  complaint: MockComplaint;
  className?: string;
}

export function ComplaintDetailHeader({
  complaint,
  className,
}: ComplaintDetailHeaderProps) {
  return (
    <div className={cn("space-y-3 pb-2", className)}>
      {/* Back Link */}
      <div>
        <Link
          href="/complaints"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-text transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to My Complaints</span>
        </Link>
      </div>

      {/* Main Header Row with ID and Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
            Complaint Details
          </h1>
          <p className="text-sm font-mono font-semibold text-text-muted">
            Complaint ID: <span className="text-text">{complaint.id}</span>
          </p>
        </div>

        <div className="self-start sm:self-auto">
          <ComplaintStatusBadge status={complaint.status} className="text-sm px-3 py-1" />
        </div>
      </div>
    </div>
  );
}
