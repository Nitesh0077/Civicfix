"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

interface ComplaintReviewHeaderProps {
  id: string;
  backHref: string;
  status: string;
  onBackClick?: (e: React.MouseEvent) => void;
  className?: string;
}

export function ComplaintReviewHeader({
  id,
  backHref,
  status,
  onBackClick,
  className,
}: ComplaintReviewHeaderProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {/* Back button */}
      <div>
        <Link
          href={backHref}
          onClick={onBackClick}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Complaint queue</span>
        </Link>
      </div>

      {/* Main Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-line">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
            Complaint Review
          </h1>
          <p className="text-sm text-text-muted font-mono mt-0.5">
            Complaint ID: <span className="font-bold text-text">{id}</span>
          </p>
        </div>

        <StatusBadge status={status} />
      </div>
    </div>
  );
}

export default ComplaintReviewHeader;
