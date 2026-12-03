"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  AlertCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Flame,
} from "lucide-react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { useAdminDashboard } from "@/services/admin.service";
import { AdminKpiCard } from "@/components/admin/admin-kpi-card";
import { RecentComplaints } from "@/components/admin/recent-complaints";
import { StatusBadge } from "@/components/shared/status-badge";
import { CategoryBadge } from "@/components/shared/category-badge";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/date";
import { mapDbComplaintToUi, DbComplaintRecord } from "@/lib/complaints-adapter";
import {
  StatCardSkeleton,
  ChartSkeleton,
  TableSkeleton,
} from "@/components/ui/skeleton";
import { Stagger, StaggerItem } from "@/components/shared/motion";

const ComplaintTrendChart = dynamic(
  () => import("@/components/admin/ComplaintTrendChart").then((m) => m.ComplaintTrendChart),
  {
    ssr: false,
    loading: () => <ChartSkeleton />,
  }
);

export default function AdminDashboardPage() {
  const { data, isLoading, error, refetch, isRefetching } = useAdminDashboard();

  const kpis = data?.kpis || {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    slaBreachedCount: 0,
    resolutionRate: 0,
  };

  const chartData = useMemo(() => {
    return (
      data?.chartData || [
        { date: "Mon", reported: 0, resolved: 0 },
        { date: "Tue", reported: 0, resolved: 0 },
        { date: "Wed", reported: 0, resolved: 0 },
        { date: "Thu", reported: 0, resolved: 0 },
        { date: "Fri", reported: 0, resolved: 0 },
        { date: "Sat", reported: 0, resolved: 0 },
        { date: "Sun", reported: 0, resolved: 0 },
      ]
    );
  }, [data]);

  const recentComplaints = useMemo(() => {
    return (data?.recentComplaints || []).map(mapDbComplaintToUi);
  }, [data]);

  const needsAttention = data?.needsAttention || [];

  const handleRefresh = () => {
    refetch().then(() => {
      toast.success("Dashboard metrics updated.");
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Live Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-2xl emerald-panel p-6 sm:p-8">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Municipal operations
          </h1>
          <p className="text-sm text-white">
            Review incoming reports, assign work, and follow overdue repairs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="accent"><Link href="/admin/complaints">Open complaint queue</Link></Button>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefetching}
          className="self-start sm:self-auto h-9 px-3.5 text-xs font-semibold rounded-xl border border-line bg-surface hover:bg-surface-muted text-text transition-colors duration-300 inline-flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin text-brand-600" : ""}`} />
          <span>Refresh</span>
        </button>
        </div>
      </div>

      {error ? (
        <div className="p-8 rounded-2xl bg-surface border border-rose-200 dark:border-rose-900/40 text-center space-y-3">
          <div className="flex items-center justify-center gap-2 text-rose-600 font-semibold text-sm">
            <AlertCircle className="w-5 h-5" />
            <span>Failed to load dashboard metrics</span>
          </div>
          <p className="text-xs text-text-muted">
            An error occurred while connecting to Supabase.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="text-xs"
          >
            Retry
          </Button>
        </div>
      ) : isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <ChartSkeleton height="h-64" />
            </div>
            <div className="lg:col-span-7">
              <ChartSkeleton height="h-64" />
            </div>
          </div>
          <TableSkeleton rows={4} cols={5} />
        </div>
      ) : (
        <>
          {/* KPI Section: 4 Primary Metric Cards */}
          <Stagger
            aria-label="Key Performance Indicators"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            <StaggerItem index={0}>
              <AdminKpiCard
                label="Total Complaints"
                value={kpis.total}
                trend={`${kpis.total} complaints recorded`}
                icon={FileText}
                variant="default"
              />
            </StaggerItem>
            <StaggerItem index={1}>
              <AdminKpiCard
                label="Pending Triage"
                value={kpis.pending}
                trend={`${kpis.pending} awaiting review`}
                icon={AlertCircle}
                variant="amber"
              />
            </StaggerItem>
            <StaggerItem index={2}>
              <AdminKpiCard
                label="In Progress"
                value={kpis.inProgress}
                trend={`${kpis.inProgress} active investigations`}
                icon={Clock}
                variant="blue"
              />
            </StaggerItem>
            <StaggerItem index={3}>
              <AdminKpiCard
                label="Resolved"
                value={kpis.resolved}
                trend={`${kpis.resolutionRate}% resolution rate`}
                icon={CheckCircle2}
                variant="emerald"
              />
            </StaggerItem>
          </Stagger>

          {/* Secondary SLA Alert Banner if SLA breaches exist */}
          {kpis.slaBreachedCount > 0 && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 flex items-center justify-between gap-3 text-xs text-rose-800 dark:text-rose-300">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>
                  <strong className="font-semibold">{kpis.slaBreachedCount} complaint(s)</strong> have breached their designated SLA resolution window.
                </span>
              </div>
              <Link
                href="/admin/complaints?sort=highest_severity"
                className="font-bold underline hover:no-underline shrink-0"
              >
                Review overdue queue
              </Link>
            </div>
          )}

          {/* Middle Grid: Needs-Attention List & 7-Day Trend Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Needs Attention Column (Overdue First) */}
            <div className="lg:col-span-5 p-5 rounded-2xl border border-line bg-surface shadow-rest space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-2.5">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-rose-600 fill-current" />
                  <h2 className="text-sm font-bold text-text">
                    Needs Attention ({needsAttention.length})
                  </h2>
                </div>
                <span className="text-xs font-semibold text-rose-700 bg-rose-50 dark:bg-rose-950/40 dark:text-rose-400 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-900">
                  Overdue First
                </span>
              </div>

              {needsAttention.length === 0 ? (
                <div className="py-8 text-center text-xs text-text-muted space-y-1">
                  <p className="font-semibold text-text">All caught up!</p>
                  <p>No complaints are currently overdue or pending urgent triage.</p>
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {needsAttention.map((item: DbComplaintRecord) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-start justify-between gap-3 hover:bg-surface-muted/50 -mx-1 px-1 rounded-xl transition-colors duration-300"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {Boolean(item.isOverdue) && (
                            <span className="px-1.5 py-0.5 rounded text-xs font-bold bg-rose-600 text-white">
                              OVERDUE
                            </span>
                          )}
                          <span className="font-mono text-xs font-semibold text-text">
                            #{item.id.slice(0, 8)}
                          </span>
                          <CategoryBadge category={item.category || "other"} />
                          <StatusBadge status={item.status || "pending"} />
                        </div>
                        <p className="text-xs font-medium text-text line-clamp-1">
                          {item.description}
                        </p>
                        <p className="text-xs text-text-muted truncate">
                          {item.address || "Location not stated"} •{" "}
                          {item.created_at ? formatRelativeTime(item.created_at) : "Recently"}
                        </p>
                      </div>

                      <Link
                        href={`/admin/complaints/${item.id}`}
                        className="shrink-0 p-1.5 rounded-lg border border-line bg-surface hover:bg-surface-muted text-text transition-colors duration-300"
                        aria-label={`Review complaint #${item.id}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Weekly Volume & Resolution Trend Chart */}
            <div className="lg:col-span-7">
              <ComplaintTrendChart
                data={chartData}
                comparisonText="7-day incoming vs resolved complaints"
              />
            </div>
          </div>

          {/* Bottom Section: Recent Complaints Table */}
          <section aria-label="Recent Submissions">
            <RecentComplaints complaints={recentComplaints} />
          </section>
        </>
      )}
    </div>
  );
}
