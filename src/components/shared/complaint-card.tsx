"use client";

import React, { useState, useMemo, memo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQueryClient } from "@tanstack/react-query";
import { prefetchComplaint } from "@/services/complaints.service";
import { MapPin, ArrowRight, ThumbsUp } from "lucide-react";
import { MockComplaint } from "@/types/complaint.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { CategoryBadge } from "@/components/shared/category-badge";
import { cn } from "@/lib/utils";

interface ComplaintCardProps {
  complaint: MockComplaint;
  className?: string;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export const ComplaintCard = memo(function ComplaintCard({
  complaint,
  className,
  isSelected,
  onToggleSelect,
}: ComplaintCardProps) {
  const queryClient = useQueryClient();
  const ticketId = (
    complaint.ticketId ||
    (complaint.id.startsWith("CF-")
      ? complaint.id
      : `CF-${complaint.id.slice(0, 6).toUpperCase()}`)
  );

  const statusNorm = (complaint.status || "").toLowerCase().replace(/[\s-]/g, "_");
  const stage =
    statusNorm === "resolved"
      ? 3
      : statusNorm === "in_progress" || statusNorm === "progress" || statusNorm === "assigned"
      ? 2
      : 1;

  const handlePrefetch = () => {
    prefetchComplaint(queryClient, complaint.id);
  };

  // Upvote state
  const initialUpvotes = complaint.upvotes ?? 3;
  const [upvotes, setUpvotes] = useState<number>(initialUpvotes);
  const [isUpvoted, setIsUpvoted] = useState(false);

  const handleUpvote = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isUpvoted) {
      setUpvotes((prev) => Math.max(0, prev - 1));
      setIsUpvoted(false);
    } else {
      setUpvotes((prev) => prev + 1);
      setIsUpvoted(true);
    }
  };

  // SLA Calculation
  const slaText = useMemo(() => {
    if (complaint.status === "resolved") {
      return "Closed within statutory SLA";
    }

    const priority = (complaint.priority || complaint.severity || "medium").toLowerCase();
    const targetHours =
      priority === "critical" || priority === "urgent"
        ? 24
        : priority === "high"
        ? 48
        : priority === "medium"
        ? 72
        : 96;

    const createdTime = complaint.createdAt
      ? new Date(complaint.createdAt).getTime()
      : Date.now() - 14 * 60 * 60 * 1000;
    const now = Date.now();
    const elapsedHours = Math.max(1, Math.round((now - createdTime) / (1000 * 60 * 60)));

    return `${elapsedHours}h elapsed / ${targetHours}h max target`;
  }, [complaint]);

  const photoThumbnail = complaint.photos?.[0] || complaint.imageUrl;

  return (
    <div
      onMouseEnter={handlePrefetch}
      className={cn(
        "glass-card group relative rounded-xl border border-border p-4 sm:p-5 flex flex-col justify-between space-y-3.5 hover:border-foreground/30 transition-[transform,border-color,box-shadow] duration-300 text-left",
        isSelected && "ring-2 ring-primary border-transparent bg-muted/20",
        className
      )}
    >
      {/* 1. Header: Monospace Ticket ID, Checkbox, Timestamp, Status & Priority */}
      <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
        <div className="flex items-center gap-2">
          {onToggleSelect && (
            <input
              type="checkbox"
              checked={Boolean(isSelected)}
              onChange={() => onToggleSelect(complaint.id)}
              aria-label={`Select complaint ${ticketId}`}
              className="w-3.5 h-3.5 rounded border-border text-primary focus:ring-primary cursor-pointer"
            />
          )}
          <span className="font-mono text-xs font-semibold text-foreground tracking-tight">
            {ticketId}
          </span>
          <span className="font-mono text-xs text-muted-foreground hidden sm:inline">
            · {complaint.date}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          <StatusBadge status={complaint.status} />
          {complaint.priority && (
            <PriorityBadge priority={complaint.priority} />
          )}
        </div>
      </div>

      {/* 2. Middle Row: Category Badge + Title + Optional Photo */}
      <div className="flex items-start gap-3">
        <div className="flex-1 space-y-1.5 min-w-0">
          <CategoryBadge category={complaint.category || complaint.issue} />

          <Link
            href={`/complaints/${complaint.id}`}
            className="block text-sm sm:text-base font-semibold text-foreground leading-snug hover:text-primary transition-colors line-clamp-2"
          >
            {complaint.title || complaint.issue || "Reported Municipal Defect"}
          </Link>

          {/* Location line with street/ward */}
          <div className="flex items-center gap-1 text-xs text-muted-foreground pt-0.5">
            <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span className="truncate">{complaint.location || complaint.fullAddress}</span>
          </div>
        </div>

        {/* Square Evidence Thumbnail */}
        {photoThumbnail && (
          <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-border shrink-0 bg-muted">
            <Image
              src={photoThumbnail}
              alt={complaint.title || "Complaint photographic proof"}
              width={100}
              height={100}
              className="w-full h-full object-cover"
              loading="lazy"
              unoptimized
            />
          </div>
        )}
      </div>

      {/* 3. Horizontal 3-Stage Progress Track: Reported — Assigned — Resolved */}
      <div className="pt-2 border-t border-border space-y-1.5">
        <div className="grid grid-cols-3 gap-1.5 items-center" aria-hidden="true">
          <div className={cn("h-1 rounded-full transition-colors", stage >= 1 ? "bg-primary" : "bg-muted")} />
          <div className={cn("h-1 rounded-full transition-colors", stage >= 2 ? "bg-primary" : "bg-muted")} />
          <div className={cn("h-1 rounded-full transition-colors", stage >= 3 ? "bg-primary" : "bg-muted")} />
        </div>

        <div className="flex items-center justify-between text-xs font-mono uppercase text-muted-foreground">
          <span className={cn(stage >= 1 && "font-bold text-foreground")}>1. Reported</span>
          <span className={cn(stage >= 2 && "font-bold text-foreground")}>2. Assigned</span>
          <span className={cn(stage >= 3 && "font-bold text-foreground")}>3. Resolved</span>
        </div>
      </div>

      {/* 4. SLA & Bottom Actions: Upvote & Inspect */}
      <div className="flex items-center justify-between pt-1 border-t border-border text-xs">
        <div className="text-xs font-mono text-muted-foreground">
          {slaText}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleUpvote}
            aria-label={isUpvoted ? "Remove verification support" : "Support this civic report"}
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded border text-xs font-mono font-medium transition-colors cursor-pointer",
              isUpvoted
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card border-border text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            <ThumbsUp className="w-3 h-3" />
            <span>{upvotes}</span>
          </button>

          <Link
            href={`/complaints/${complaint.id}`}
            className="font-medium text-xs text-primary hover:underline inline-flex items-center gap-0.5"
          >
            <span>View Ticket</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
});

export default ComplaintCard;
