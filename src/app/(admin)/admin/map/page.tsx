"use client";

import React, { useState, useMemo, Suspense } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Download } from "lucide-react";
import { toast } from "sonner";
import {
  AdminMapFilters,
  AdminMapFilterState,
  INITIAL_ADMIN_MAP_FILTERS,
} from "@/components/admin/AdminMapFilters";
import { HighPriorityIssues } from "@/components/admin/HighPriorityIssues";
import { AccessibleIssueList } from "@/components/admin/AccessibleIssueList";
import { MockComplaint } from "@/types/complaint.types";
import { getComplaintDepartment } from "@/lib/complaints-utils";
import { mapDbComplaintToUi, DbComplaintRecord } from "@/lib/complaints-adapter";
import { useAdminComplaints } from "@/services/admin.service";

const AdminMap = dynamic(() => import("@/components/admin/AdminMap").then((m) => m.AdminMap), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[600px] rounded-2xl bg-surface-muted animate-pulse border border-line flex items-center justify-center text-text-subtle text-xs">
      Loading Admin Map...
    </div>
  ),
});

function AdminCommunityMapContent() {
  const searchParams = useSearchParams();
  const initialSearchParam = searchParams.get("search") || "";
  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");

  const [now] = useState(() => Date.now());
  const [filters, setFilters] = useState<AdminMapFilterState>(() => ({
    ...INITIAL_ADMIN_MAP_FILTERS,
    search: initialSearchParam,
  }));
  const [selectedOverride, setSelectedOverride] = useState<{
    hasSelection: boolean;
    complaint: MockComplaint | null;
  } | null>(null);

  const { data: adminComplaintsData, isLoading } = useAdminComplaints({ all: true });

  const complaints: MockComplaint[] = useMemo(() => {
    const items = (adminComplaintsData?.items || []) as DbComplaintRecord[];
    return items.map(mapDbComplaintToUi);
  }, [adminComplaintsData]);

  const deepLinkedComplaint = useMemo(() => {
    if (!latParam || !lngParam) return null;
    const targetLat = parseFloat(latParam);
    const targetLng = parseFloat(lngParam);
    if (!Number.isFinite(targetLat) || !Number.isFinite(targetLng)) return null;
    return (
      complaints.find(
        (c) =>
          c.coordinates &&
          Math.abs(c.coordinates.lat - targetLat) < 0.0005 &&
          Math.abs(c.coordinates.lng - targetLng) < 0.0005
      ) || null
    );
  }, [complaints, latParam, lngParam]);

  const selectedComplaint = selectedOverride
    ? selectedOverride.complaint
    : deepLinkedComplaint;

  const setSelectedComplaint = (complaint: MockComplaint | null) => {
    setSelectedOverride({ hasSelection: true, complaint });
  };

  const handleFilterChange = (
    key: keyof AdminMapFilterState,
    value: string
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearAll = () => {
    setFilters(INITIAL_ADMIN_MAP_FILTERS);
    setSelectedOverride({ hasSelection: true, complaint: null });
    toast.info("All map filters reset.");
  };

  // Filter complaints based on criteria
  const filteredComplaints = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    return complaints.filter((item) => {
      // 1. Search Query
      if (query) {
        const matchesId = item.id.toLowerCase().includes(query);
        const matchesTitle = (item.title || "").toLowerCase().includes(query);
        const matchesIssue = (item.issue || "").toLowerCase().includes(query);
        const matchesCategory = item.category.toLowerCase().includes(query);
        const matchesLocation = (item.location || "").toLowerCase().includes(query);
        const matchesAddress = (item.fullAddress || "").toLowerCase().includes(query);

        if (
          !matchesId &&
          !matchesTitle &&
          !matchesIssue &&
          !matchesCategory &&
          !matchesLocation &&
          !matchesAddress
        ) {
          return false;
        }
      }

      // 2. Status Filter
      if (filters.status !== "all" && item.status !== filters.status) {
        return false;
      }

      // 3. Category Filter
      if (filters.category !== "all" && item.category !== filters.category) {
        return false;
      }

      // 4. Severity Filter
      if (filters.severity !== "all" && item.severity !== filters.severity) {
        return false;
      }

      // 5. Department Filter
      if (filters.department !== "all") {
        const dept = item.department || getComplaintDepartment(item.category);
        if (dept.toLowerCase() !== filters.department.toLowerCase()) {
          return false;
        }
      }

      // 6. Date Filter
      if (filters.date !== "all") {
        const itemTime = new Date(item.createdAt || item.date).getTime();
        const diffDays = Math.max(0, (now - itemTime) / (1000 * 60 * 60 * 24));

        if (filters.date === "today" && diffDays > 1.5) return false;
        if (filters.date === "last_7_days" && diffDays > 7) return false;
        if (filters.date === "last_30_days" && diffDays > 30) return false;
        if (filters.date === "last_3_months" && diffDays > 90) return false;
      }

      return true;
    });
  }, [complaints, filters, now]);

  // Export Map Data to CSV
  const handleExportMapData = () => {
    if (filteredComplaints.length === 0) {
      toast.error("No issues to export under current filters.");
      return;
    }

    const headers = [
      "Complaint ID",
      "Issue",
      "Category",
      "Location",
      "Latitude",
      "Longitude",
      "Severity",
      "Status",
      "Department",
      "Date",
    ];

    const rows = filteredComplaints.map((c) => {
      const dept = c.department || getComplaintDepartment(c.category);
      return [
        c.id,
        `"${(c.title || c.issue || "").replace(/"/g, '""')}"`,
        `"${c.category.replace(/"/g, '""')}"`,
        `"${(c.location || "").replace(/"/g, '""')}"`,
        c.coordinates?.lat || "",
        c.coordinates?.lng || "",
        c.severity.toUpperCase(),
        c.status.toUpperCase(),
        `"${dept}"`,
        c.date,
      ];
    });

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `civicfix-admin-map-${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`Exported ${filteredComplaints.length} map issues to CSV`);
  };

  const handleSelectComplaint = (complaint: MockComplaint | null) => {
    setSelectedComplaint(complaint);
  };

  return (
    <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
                Issue Map
              </h1>
              <p className="text-sm text-text-muted mt-1">
                Geospatial operational view of civic complaints across city wards.
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={handleExportMapData}
                aria-label="Export map dataset to CSV"
                className="h-9 px-4 text-xs font-semibold rounded-xl bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-[transform,opacity] duration-200 inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Map Data</span>
              </button>
            </div>
          </div>

          <AdminMapFilters
            filters={filters}
            onChange={handleFilterChange}
            onClearAll={handleClearAll}
          />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
            <div className="lg:col-span-3 space-y-4">
              {isLoading ? (
                <div className="h-[520px] rounded-2xl border border-line bg-surface flex items-center justify-center gap-2 text-muted-foreground">
                  <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  <span className="text-sm">Loading map data from database...</span>
                </div>
              ) : (
                <AdminMap
                  complaints={filteredComplaints}
                  selectedComplaint={selectedComplaint}
                  onSelectComplaint={handleSelectComplaint}
                />
              )}
            </div>

            <div className="space-y-6">
              <HighPriorityIssues
                complaints={filteredComplaints}
                onSelectComplaint={(c) => setSelectedComplaint(c)}
              />
            </div>
          </div>

          <AccessibleIssueList
            complaints={filteredComplaints}
            onSelectComplaint={(c) => setSelectedComplaint(c)}
          />
    </div>
  );
}

export default function AdminCommunityMapPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[520px] rounded-2xl border border-line bg-surface flex items-center justify-center text-sm text-muted-foreground">
          Loading map view...
        </div>
      }
    >
      <AdminCommunityMapContent />
    </Suspense>
  );
}
