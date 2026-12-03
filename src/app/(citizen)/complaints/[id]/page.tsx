"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import { AlertCircle, RotateCcw } from "lucide-react";
import { ComplaintDetailHeader } from "@/components/complaints/complaint-detail-header";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { ComplaintStatusBanner } from "@/components/complaints/complaint-status-banner";
import { ComplaintSummaryCard } from "@/components/complaints/complaint-summary-card";
import { ComplaintTimeline } from "@/components/shared/complaint-timeline";
import { ComplaintPhotos } from "@/components/complaints/complaint-photos";
import { ComplaintLocationCard } from "@/components/complaints/complaint-location-card";
import { ComplaintInfoCard } from "@/components/complaints/complaint-info-card";
import { ComplaintNotFound } from "@/components/complaints/complaint-not-found";
import { MockComplaint } from "@/types/complaint.types";
import { mapDbComplaintToUi, DbComplaintRecord } from "@/lib/complaints-adapter";
import { useComplaint } from "@/services/complaints.service";

export default function ComplaintDetailPage() {
  const params = useParams();
  const rawId = (params?.id as string) || "";
  const { data: detailData, isLoading, isError, refetch } = useComplaint(rawId);

  const complaint: MockComplaint | null = useMemo(() => {
    if (!detailData) return null;
    const record = (detailData as DbComplaintRecord & { complaint?: DbComplaintRecord }).complaint ?? detailData;
    return mapDbComplaintToUi(record);
  }, [detailData]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
        <Skeleton className="h-14 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="space-y-6">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-md mx-auto py-12 px-4 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-text">Failed to load complaint</h2>
        <p className="text-sm text-text-muted">
          There was a problem retrieving details for this complaint.
        </p>
        <button
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
      </div>
    );
  }

  if (!complaint) {
    return <ComplaintNotFound attemptedId={rawId} />;
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header (Title, ID, Back Link, Status Badge) */}
      <ComplaintDetailHeader complaint={complaint} />

      {/* 2. Top Banner Indicating Real-Time Status & Next Expected Step */}
      <ComplaintStatusBanner status={complaint.status} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Main Details and Progress Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary & Description */}
          <ComplaintSummaryCard complaint={complaint} />

          {/* Evidence Photos */}
          <ComplaintPhotos photos={complaint.photos} />

          {/* 5-Step Resolution Timeline */}
          <ComplaintTimeline complaint={complaint} />
        </div>

        {/* Right 1 Column: Metadata & Interactive Map Card */}
        <div className="space-y-6">
          {/* Location & Map Pin */}
          <ComplaintLocationCard complaint={complaint} />

          {/* Additional Metadata: Category, Severity, Department */}
          <ComplaintInfoCard complaint={complaint} />
        </div>
      </div>
    </div>
  );
}
