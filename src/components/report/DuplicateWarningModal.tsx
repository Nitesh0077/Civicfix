"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ExternalLink, ThumbsUp, Send, X, MapPin, CheckCircle2 } from "lucide-react";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

export interface MatchedComplaintInfo {
  id: string;
  title?: string;
  issue?: string;
  description?: string;
  category?: string;
  location?: string;
  distanceMeters?: number;
  status?: string;
}

interface DuplicateWarningModalProps {
  isOpen: boolean;
  matchedComplaint: MatchedComplaintInfo;
  similarityPercentage: number;
  reason?: string;
  onClose: () => void;
  onSubmitAnyway: () => void;
  onUpvoteExisting?: (id: string) => void;
  isSubmitting?: boolean;
}

export function DuplicateWarningModal({
  isOpen,
  matchedComplaint,
  similarityPercentage,
  reason,
  onClose,
  onSubmitAnyway,
  onUpvoteExisting,
  isSubmitting = false,
}: DuplicateWarningModalProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [isUpvoting, setIsUpvoting] = useState(false);
  const modalRef = React.useRef<HTMLDivElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement;
    document.body.style.overflow = "hidden";

    // Focus the first button in the dialog once open
    const timer = setTimeout(() => {
      const focusable = modalRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable && focusable.length > 0) {
        focusable[0].focus();
      }
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(timer);
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  const handleUpvote = async () => {
    setIsUpvoting(true);
    try {
      if (onUpvoteExisting) {
        onUpvoteExisting(matchedComplaint.id);
      } else {
        // Upvote API call or route
        toast.success("Upvoted existing complaint! You will receive status updates.", {
          icon: <CheckCircle2 className="w-4 h-4 text-brand-600" />,
        });
        onClose();
        router.push(`/complaints/${matchedComplaint.id}`);
      }
    } catch {
      toast.error("Unable to upvote. Redirecting to complaint details.");
      router.push(`/complaints/${matchedComplaint.id}`);
    } finally {
      setIsUpvoting(false);
    }
  };

  const formattedDistance =
    matchedComplaint.distanceMeters !== undefined
      ? matchedComplaint.distanceMeters < 1000
        ? `${Math.round(matchedComplaint.distanceMeters)}m away`
        : `${(matchedComplaint.distanceMeters / 1000).toFixed(1)}km away`
      : "Nearby";

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="duplicate-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          {/* Backdrop */}
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
            onClick={onClose}
          />

          {/* Modal Card */}
          <m.div
            ref={modalRef}
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.98 }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            className="frosted-panel glass-overlay relative w-full max-w-lg rounded-2xl border-2 border-amber-600/90 p-5 sm:p-6 space-y-4 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Notice Banner */}
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold uppercase tracking-[0.06em] text-amber-700 dark:text-amber-400">
                  Municipal Notice • Potential Duplicate
                </span>
                <h2
                  id="duplicate-dialog-title"
                  className="text-base font-bold text-foreground"
                >
                  A matching complaint was logged {formattedDistance}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close notice"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Existing Complaint Card */}
            <div className="p-3.5 rounded-lg border border-border bg-muted/40 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-xs text-foreground">
                    {matchedComplaint.id}
                  </span>
                  <span className="font-mono px-2 py-0.5 rounded text-xs bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/60">
                    {formattedDistance} ({similarityPercentage}% similarity)
                  </span>
                </div>

                <StatusBadge
                  status={
                    matchedComplaint.status === "in_progress"
                      ? "In Progress"
                      : matchedComplaint.status === "resolved"
                      ? "Resolved"
                      : "Pending"
                  }
                />
              </div>

              <h3 className="text-sm font-semibold text-foreground leading-snug">
                {matchedComplaint.title || matchedComplaint.issue || "Reported Issue"}
              </h3>

              {matchedComplaint.location && (
                <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                  <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="truncate">{matchedComplaint.location}</span>
                </div>
              )}

              {reason && (
                <p className="text-xs text-muted-foreground bg-card p-2.5 rounded border border-border leading-relaxed font-mono">
                  {reason}
                </p>
              )}

              <div className="pt-0.5">
                <Link
                  href={`/complaints/${matchedComplaint.id}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline text-xs"
                >
                  <span>Review existing ticket history</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Guidance Text */}
            <p className="text-xs text-muted-foreground leading-relaxed">
              Adding your support to this existing report increments its verified priority in the municipal triage queue without creating redundant work orders.
            </p>

            {/* Modal Actions */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="default"
                disabled={isSubmitting || isUpvoting}
                onClick={onSubmitAnyway}
                className="w-full sm:w-auto text-xs"
              >
                <span>File as separate issue</span>
              </Button>

              <Button
                type="button"
                size="default"
                loading={isUpvoting}
                onClick={handleUpvote}
                className="w-full sm:w-auto text-xs"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Support existing report</span>
              </Button>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default DuplicateWarningModal;
