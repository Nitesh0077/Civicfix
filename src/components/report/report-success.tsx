"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Copy, Check, Share2, PlusCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useReportState } from "@/state/report-state";
import { cn } from "@/lib/utils";

interface ReportSuccessProps {
  complaintId: string;
  className?: string;
}

export function ReportSuccess({
  complaintId,
  className,
}: ReportSuccessProps) {
  const router = useRouter();
  const { resetReport } = useReportState();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!prefersReducedMotion) {
      import("canvas-confetti")
        .then((module) => {
          const confetti = module.default;
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.65 },
            colors: ["#059669", "#10b981", "#34d399", "#6ee7b7", "#3b82f6"],
          });
        })
        .catch(() => {
          // Ignore
        });
    }
  }, []);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(complaintId);
      setCopied(true);
      toast.success("Complaint ID copied to clipboard!", {
        icon: <CheckCircle2 className="w-4 h-4 text-brand-600" />,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy ID to clipboard.");
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: `CivicFix Complaint ${complaintId}`,
      text: `Track this municipal issue report on CivicFix (${complaintId}):`,
      url: `${typeof window !== "undefined" ? window.location.origin : ""}/complaints/${complaintId}`,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch {
        // Share cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareData.url);
        toast.success("Complaint link copied to clipboard!", {
          icon: <CheckCircle2 className="w-4 h-4 text-brand-600" />,
        });
      } catch {
        toast.error("Could not share complaint.");
      }
    }
  };

  const handleReportAnother = () => {
    resetReport();
    router.push("/report");
  };

  return (
    <div
      className={cn(
        "p-8 sm:p-12 rounded-xl bg-card border border-border shadow-none text-center space-y-6 max-w-xl mx-auto animate-fade-in",
        className
      )}
      role="status"
      aria-live="polite"
    >
      {/* Success checkmark */}
      <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
        <div className="relative w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
          <svg
            className="w-7 h-7 text-primary"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline
              points="20 6 9 17 4 12"
              className="animate-draw-check"
              style={{ strokeDasharray: 24 }}
            />
          </svg>
        </div>
      </div>

      {/* Main headings */}
      <div className="space-y-2">
        <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Report Submitted Successfully
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          Your complaint has been registered with the local municipal authority. Field teams will review and update progress.
        </p>
      </div>

      {/* Real Complaint ID card with Copy action */}
      <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-lg bg-muted border border-border">
        <span className="micro-label">
          Complaint ID:
        </span>
        <span className="text-sm sm:text-base font-semibold font-mono text-foreground tracking-wider">
          {complaintId}
        </span>
        <button
          type="button"
          onClick={handleCopyId}
          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-card border border-transparent hover:border-border transition-colors cursor-pointer"
          title="Copy complaint ID"
          aria-label="Copy complaint ID"
        >
          {copied ? (
            <Check className="w-4 h-4 text-primary" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* 3 Actions: Track Complaint (Primary), Report Another (Secondary), Share */}
      <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
        {/* 1. Track complaint */}
        <Link
          href={`/complaints/${complaintId}`}
          className="w-full sm:w-auto"
        >
          <Button size="default" className="w-full">
            <span>Track Complaint</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>

        {/* 2. Report another */}
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={handleReportAnother}
          className="w-full sm:w-auto"
        >
          <PlusCircle className="w-4 h-4 text-primary" />
          <span>Report Another</span>
        </Button>

        {/* 3. Share */}
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={handleShare}
          className="w-full sm:w-auto"
        >
          <Share2 className="w-4 h-4 text-muted-foreground" />
          <span>Share</span>
        </Button>
      </div>
    </div>
  );
}

export default ReportSuccess;
