"use client";

import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import { Loader2, AlertCircle, RotateCcw } from "lucide-react";

import { AnalyticsHeader } from "@/components/admin/AnalyticsHeader";
import dynamic from "next/dynamic";
import {
  AnalyticsFilters,
  AnalyticsFilterValues,
  INITIAL_ANALYTICS_FILTERS,
} from "@/components/admin/AnalyticsFilters";
import { AnalyticsKpiCards } from "@/components/admin/analytics-kpi-card";
import { CategoryChart } from "@/components/admin/CategoryChart";
import { DepartmentPerformance } from "@/components/admin/DepartmentPerformance";
import { SeverityChart } from "@/components/admin/SeverityChart";
import { ProblemAreas } from "@/components/admin/ProblemAreas";
import { KeyInsights } from "@/components/admin/KeyInsights";
import { exportAnalyticsCSV } from "@/components/admin/AnalyticsExport";
import { Button } from "@/components/ui/button";
import { StatCardSkeleton, ChartSkeleton } from "@/components/ui/skeleton";

const ComplaintTrendChart = dynamic(
  () => import("@/components/admin/ComplaintTrendChart").then((m) => m.ComplaintTrendChart),
  {
    ssr: false,
    loading: () => <ChartSkeleton />,
  }
);

const StatusChart = dynamic(
  () => import("@/components/admin/StatusChart").then((m) => m.StatusChart),
  {
    ssr: false,
    loading: () => <ChartSkeleton />,
  }
);

import {
  AnalyticsPeriod,
  AnalyticsDataset,
} from "@/types/analytics.types";
import { useAdminAnalytics } from "@/services/admin.service";

export default function AdminAnalyticsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState<AnalyticsPeriod>("30d");
  const [filters, setFilters] = useState<AnalyticsFilterValues>(
    INITIAL_ANALYTICS_FILTERS
  );

  const { data: rawDataset, isLoading, error, refetch } = useAdminAnalytics(selectedPeriod);

  const handlePeriodChange = (period: AnalyticsPeriod) => {
    setSelectedPeriod(period);
  };

  const handleFilterChange = (
    key: keyof AnalyticsFilterValues,
    value: string
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_ANALYTICS_FILTERS);
    toast.info("Secondary filters cleared.");
  };

  // Filtered dataset according to secondary filters
  const dataset: AnalyticsDataset | null = useMemo(() => {
    if (!rawDataset) return null;

    let filteredCategories = rawDataset.categories || [];
    if (filters.category !== "all") {
      filteredCategories = rawDataset.categories.filter(
        (c) => c.name.toLowerCase() === filters.category.toLowerCase()
      );
    }

    let filteredDepartments = rawDataset.departments || [];
    if (filters.department !== "all") {
      filteredDepartments = rawDataset.departments.filter(
        (d) => d.name.toLowerCase() === filters.department.toLowerCase()
      );
    }

    let filteredSeverities = rawDataset.severities || [];
    if (filters.severity !== "all") {
      filteredSeverities = rawDataset.severities.filter(
        (s) => s.level.toLowerCase() === filters.severity.toLowerCase()
      );
    }

    // Check if secondary filters produced zero matches
    if (
      (filters.category !== "all" && filteredCategories.length === 0) ||
      (filters.department !== "all" && filteredDepartments.length === 0) ||
      (filters.severity !== "all" && filteredSeverities.length === 0)
    ) {
      return null;
    }

    const totalComplaints =
      filters.department !== "all" && filteredDepartments.length > 0
        ? filteredDepartments.reduce((acc, d) => acc + d.total, 0)
        : rawDataset.totalComplaints;

    const resolved =
      filters.department !== "all" && filteredDepartments.length > 0
        ? filteredDepartments.reduce((acc, d) => acc + d.resolved, 0)
        : rawDataset.resolved;

    const resolutionRate =
      totalComplaints > 0 ? Number(((resolved / totalComplaints) * 100).toFixed(1)) : 0;

    return {
      ...rawDataset,
      totalComplaints,
      resolved,
      resolutionRate,
      categories: filteredCategories,
      departments: filteredDepartments,
      severities: filteredSeverities,
    };
  }, [rawDataset, filters]);

  const handleExport = () => {
    if (!dataset) {
      toast.error("No analytics data available to export.");
      return;
    }
    exportAnalyticsCSV(dataset, selectedPeriod);
    toast.success("Analytics CSV report exported successfully.");
  };

  return (
    <div className="space-y-6">
      {/* Header with period toggle and export */}
      <AnalyticsHeader
        selectedPeriod={selectedPeriod}
        onPeriodChange={handlePeriodChange}
        onExport={handleExport}
      />

      {/* Secondary filter chips */}
      <AnalyticsFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {error ? (
        <div className="p-8 rounded-2xl bg-surface border border-rose-200 text-center space-y-3">
          <div className="flex items-center justify-center gap-2 text-rose-600 font-semibold text-sm">
            <AlertCircle className="w-5 h-5" />
            <span>Failed to compute analytics from Supabase</span>
          </div>
          <p className="text-xs text-text-muted">
            An error occurred while compiling civic aggregates.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="text-xs"
          >
            Retry Analytics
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartSkeleton height="h-72" />
            <ChartSkeleton height="h-72" />
          </div>
        </div>
      ) : !dataset ? (
        /* Empty State for Secondary Filters */
        <div className="p-12 rounded-2xl bg-surface border border-line text-center space-y-3">
          <p className="text-sm font-bold text-text">No Complaints Match Secondary Filters</p>
          <p className="text-xs text-text-muted max-w-sm mx-auto">
            Try adjusting your category, department, or severity criteria to see aggregated metrics.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line bg-surface hover:bg-surface-muted text-xs font-semibold text-text transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        /* Main Analytics Dashboard */
        <div className="space-y-6">
          {/* Section 1: KPI Cards */}
          <AnalyticsKpiCards
            totalComplaints={dataset.totalComplaints}
            resolved={dataset.resolved}
            resolutionRate={dataset.resolutionRate}
            avgDays={dataset.averageResolutionTime}
          />

          {/* Section 2: Trends & Breakdown Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <ComplaintTrendChart
                data={dataset.trend}
                comparisonText={dataset.comparisonText}
              />
            </div>

            <div className="lg:col-span-4">
              <StatusChart
                statuses={dataset.statuses}
                totalComplaints={dataset.totalComplaints}
              />
            </div>
          </div>

          {/* Section 3: Distribution Grids */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <CategoryChart categories={dataset.categories} />
            </div>

            <div className="lg:col-span-6">
              <SeverityChart severities={dataset.severities} />
            </div>
          </div>

          {/* Section 4: Performance & Bottlenecks */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <DepartmentPerformance departments={dataset.departments} />
            </div>

            <div className="lg:col-span-6">
              <ProblemAreas areas={dataset.problemAreas} />
            </div>
          </div>

          {/* Section 5: Key Takeaways & Recommendations */}
          <KeyInsights
            insights={dataset.keyInsights}
            periodLabel={dataset.periodLabel}
          />
        </div>
      )}
    </div>
  );
}
