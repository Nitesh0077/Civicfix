import React from "react";
import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComplaintNotFoundProps {
  attemptedId?: string;
  className?: string;
}

export function ComplaintNotFound({
  attemptedId,
  className,
}: ComplaintNotFoundProps) {
  return (
    <div
      className={cn(
        "p-8 sm:p-12 rounded-2xl bg-surface border border-line shadow-2xs text-center space-y-4 max-w-lg mx-auto my-12 animate-hero-fade",
        className
      )}
      role="status"
    >
      <div className="w-14 h-14 rounded-2xl bg-muted border border-border flex items-center justify-center text-muted-foreground mx-auto shadow-2xs">
        <FileQuestion className="w-7 h-7 stroke-[1.8]" />
      </div>

      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold text-text tracking-tight">
          Complaint not found
        </h1>
        <p className="text-sm text-text-muted max-w-md mx-auto">
          We couldn&apos;t find the complaint you&apos;re looking for
          {attemptedId ? ` (${attemptedId})` : ""}. Please check the ID or return to your complaints list.
        </p>
      </div>

      <div className="pt-3">
        <Link
          href="/complaints"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-sm font-medium shadow-2xs hover:shadow-xs transition-[transform,colors] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Complaints</span>
        </Link>
      </div>
    </div>
  );
}
