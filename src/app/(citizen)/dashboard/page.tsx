"use client";

import { useMemo } from "react";
import { FileText, AlertCircle, Clock, CheckCircle2, RotateCcw } from "lucide-react";
import { WelcomeSection } from "@/components/dashboard/welcome-section";
import { DashboardStatCard } from "@/components/shared/stat-card";
import { RecentComplaints } from "@/components/dashboard/recent-complaints";
import { MotionList, MotionItem } from "@/components/shared/motion";
import { DashboardComplaint, DashboardStats, ComplaintStatus } from "@/components/dashboard/types";
import { formatCategoryLabel, DbComplaintRecord } from "@/lib/complaints-adapter";
import { formatDate } from "@/lib/date";
import { useAuth } from "@/providers/auth-provider";
import { useComplaints } from "@/services/complaints.service";

export default function CitizenDashboardPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: rawComplaints, isLoading: isQueryLoading, isError, refetch } = useComplaints();

  const { stats, recentComplaints } = useMemo(() => {
    const items = Array.isArray(rawComplaints) ? (rawComplaints as DbComplaintRecord[]) : [];
    const total = items.length;
    const pending = items.filter((c) => c.status === "pending").length;
    const inProgress = items.filter((c) => c.status === "in_progress").length;
    const resolved = items.filter((c) => c.status === "resolved").length;

    const mapped: DashboardComplaint[] = items.slice(0, 5).map((c) => {
      const shortId =
        typeof c.id === "string" && c.id.includes("-")
          ? `CF-${c.id.slice(0, 6).toUpperCase()}`
          : String(c.id);

      const status: ComplaintStatus =
        c.status === "in_progress" || c.status === "resolved" ? c.status : "pending";

      return {
        id: shortId,
        linkId: c.id,
        issue: formatCategoryLabel(c.category),
        location: c.address || "Location on file",
        status,
        date: c.created_at ? formatDate(c.created_at) : "Today",
      };
    });

    return {
      stats: { total, pending, inProgress, resolved },
      recentComplaints: mapped,
    };
  }, [rawComplaints]);

  // Loading skeleton state
  if (isQueryLoading || isAuthLoading) {
    return (
      <div className="space-y-6 animate-fade-in" aria-busy="true">
        {/* Welcome Skeleton */}
        <div className="p-6 rounded-xl bg-card border border-border space-y-3">
          <div className="skeleton h-7 w-56 rounded-md" />
          <div className="skeleton h-4 w-80 rounded-sm" />
        </div>

        {/* 4 Stat Card Skeletons */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3.5 p-4 sm:p-5 rounded-xl bg-card border border-border"
            >
              <div className="skeleton w-9 h-9 rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-6 w-14 rounded-md" />
                <div className="skeleton h-3 w-24 rounded-sm" />
              </div>
            </div>
          ))}
        </div>

        {/* Table Skeleton */}
        <div className="rounded-xl bg-card border border-border p-5 sm:p-6 space-y-4">
          <div className="skeleton h-5 w-40 rounded-md" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-12 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="p-8 sm:p-12 rounded-xl bg-card border border-border text-center space-y-4 max-w-md mx-auto my-12 animate-fade-in">
        <div className="w-10 h-10 rounded-lg bg-destructive/10 text-destructive border border-destructive/20 flex items-center justify-center mx-auto">
          <AlertCircle className="w-5 h-5 stroke-[2]" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">Unable to load complaints</h2>
          <p className="text-xs text-muted-foreground">
            We could not fetch your recent complaints. Please check your network connection and retry.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-medium transition-colors cursor-pointer shadow-none"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const citizenName = user?.name || "Citizen";

  return (
    <div className="space-y-6">
      {/* 1. Welcome Section */}
      <WelcomeSection userName={citizenName} />

      {/* 2. 4 Stat Cards with staggered fadeUp */}
      <MotionList className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <MotionItem>
          <DashboardStatCard
            label="Total Complaints"
            value={stats.total}
            icon={FileText}
            variant="default"
          />
        </MotionItem>
        <MotionItem>
          <DashboardStatCard
            label="Pending"
            value={stats.pending}
            icon={AlertCircle}
            variant="amber"
          />
        </MotionItem>
        <MotionItem>
          <DashboardStatCard
            label="In Progress"
            value={stats.inProgress}
            icon={Clock}
            variant="blue"
          />
        </MotionItem>
        <MotionItem>
          <DashboardStatCard
            label="Resolved"
            value={stats.resolved}
            icon={CheckCircle2}
            variant="green"
          />
        </MotionItem>
      </MotionList>

      {/* 3. Recent Complaints Table */}
      <RecentComplaints complaints={recentComplaints} />
    </div>
  );
}
