"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Download, RefreshCw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ComplaintStats } from "@/components/admin/ComplaintStats";
import { ComplaintSearch } from "@/components/admin/ComplaintSearch";
import {
  ComplaintFilters,
  ComplaintFilterValues,
} from "@/components/admin/ComplaintFilters";
import { ComplaintTable } from "@/components/admin/ComplaintTable";
import { ComplaintCard } from "@/components/admin/ComplaintCard";
import { ComplaintPagination } from "@/components/admin/ComplaintPagination";
import { ComplaintBulkActions } from "@/components/admin/ComplaintBulkActions";
import { ComplaintEmptyState } from "@/components/admin/ComplaintEmptyState";
import { TableSkeleton, ComplaintCardSkeleton } from "@/components/ui/skeleton";
import { Stagger, StaggerItem } from "@/components/shared/motion";
import { mapDbComplaintToUi, DbComplaintRecord } from "@/lib/complaints-adapter";
import {
  useAdminComplaints,
  useBulkUpdateComplaints,
} from "@/services/admin.service";
import { useDebounce } from "@/hooks/use-debounce";

const PAGE_SIZE = 20;

function ComplaintsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read URL params
  const initialPage = parseInt(searchParams.get("page") || "1", 10);
  const initialSearch = searchParams.get("search") || "";
  const initialStatus = searchParams.get("status") || "all";
  const initialCategory = searchParams.get("category") || "all";
  const initialDepartment = searchParams.get("department") || "all";
  const initialSeverity = searchParams.get("severity") || searchParams.get("priority") || "all";
  const initialSort = searchParams.get("sort") || "newest";

  const [search, setSearch] = useState(initialSearch);
  const debouncedSearch = useDebounce(search, 300);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const isFirstRender = useRef(true);

  // Sync filters object with URL
  const filters: ComplaintFilterValues = useMemo(() => ({
    status: searchParams.get("status") || "all",
    category: searchParams.get("category") || "all",
    severity: searchParams.get("severity") || searchParams.get("priority") || "all",
    date: searchParams.get("date") || "all",
    department: searchParams.get("department") || "all",
    sort: searchParams.get("sort") || "newest",
  }), [searchParams]);

  const page = parseInt(searchParams.get("page") || "1", 10);

  // Update URL helper
  const updateUrl = useCallback(
    (updates: Record<string, string | number | null>) => {
      const current = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v === null || v === "" || v === "all") {
          current.delete(k);
        } else {
          current.set(k, String(v));
        }
      });
      router.replace(`/admin/complaints?${current.toString()}`);
    },
    [router, searchParams]
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (debouncedSearch !== initialSearch) {
      updateUrl({ search: debouncedSearch || null, page: 1 });
    }
  }, [debouncedSearch, initialSearch, updateUrl]);

  // React Query Hook with server-side pagination & filtering
  const queryParams = useMemo(() => ({
    page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    status: filters.status !== "all" ? filters.status : undefined,
    category: filters.category !== "all" ? filters.category : undefined,
    department: filters.department !== "all" ? filters.department : undefined,
    priority: filters.severity !== "all" ? filters.severity : undefined,
    sort: filters.sort !== "newest" ? filters.sort : undefined,
  }), [page, debouncedSearch, filters]);

  const { data, isLoading, isFetching, refetch } = useAdminComplaints(queryParams);
  const bulkMutation = useBulkUpdateComplaints();

  // Transform DB complaints to UI model
  const complaints = useMemo(() => {
    return (data?.items || []).map(mapDbComplaintToUi);
  }, [data]);

  const pagination = data?.pagination || {
    page: 1,
    pageSize: PAGE_SIZE,
    totalItems: 0,
    totalPages: 1,
  };

  const stats = data?.stats || {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  };

  // Filter change handlers
  const handleFilterChange = (key: keyof ComplaintFilterValues, value: string) => {
    updateUrl({ [key]: value, page: 1 });
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
  };

  const handlePageChange = (newPage: number) => {
    updateUrl({ page: newPage });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setSearch("");
    router.replace("/admin/complaints");
    toast.info("All filters cleared.");
  };

  // Bulk Actions
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAllCurrentPage = (checked: boolean) => {
    const pageIds = complaints.map((c) => c.id);
    if (checked) {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    } else {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    }
  };

  const handleClearSelection = () => {
    setSelectedIds([]);
  };

  const handleBulkUpdateStatus = (newStatus: string) => {
    if (selectedIds.length === 0) return;
    bulkMutation.mutate(
      { complaintIds: selectedIds, action: "status", value: newStatus },
      {
        onSuccess: () => {
          setSelectedIds([]);
          refetch();
        },
      }
    );
  };

  const handleBulkAssignDepartment = (dept: string) => {
    if (selectedIds.length === 0) return;
    bulkMutation.mutate(
      { complaintIds: selectedIds, action: "assign_department", value: dept },
      {
        onSuccess: () => {
          setSelectedIds([]);
          refetch();
        },
      }
    );
  };

  // CSV Export for the current filter
  const handleExportCSV = async () => {
    try {
      toast.info("Generating CSV export...");
      const exportParams = new URLSearchParams(searchParams.toString());
      exportParams.set("all", "true");

      const res = await fetch(`/api/admin/complaints?${exportParams.toString()}`);
      if (!res.ok) throw new Error("Failed to export complaints.");

      const json = await res.json();
      const exportItems = ((json.data?.items || []) as DbComplaintRecord[]).map(mapDbComplaintToUi);

      if (exportItems.length === 0) {
        toast.error("No complaints match the current filter.");
        return;
      }

      const headers = [
        "Complaint ID",
        "Issue",
        "Category",
        "Location",
        "Priority",
        "Department",
        "Status",
        "Date Reported",
      ];

      const rows = exportItems.map((c) => [
        c.id,
        `"${(c.title || c.issue || "").replace(/"/g, '""')}"`,
        `"${c.category.replace(/"/g, '""')}"`,
        `"${(c.location || "").replace(/"/g, '""')}"`,
        (c.priority || c.severity || "medium").toUpperCase(),
        `"${(c.department || "Unassigned").replace(/"/g, '""')}"`,
        c.status.replace("_", " ").toUpperCase(),
        c.date,
      ]);

      const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `civicfix-complaints-${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${exportItems.length} complaints to CSV`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Export failed.");
    }
  };

  const handleRefresh = () => {
    refetch().then(() => {
      toast.success("Complaints refreshed from Supabase.");
    });
  };

  const hasActiveFilters = Boolean(
    search ||
      filters.status !== "all" ||
      filters.category !== "all" ||
      filters.severity !== "all" ||
      filters.department !== "all"
  );

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text">
            Complaints Management
          </h1>
          <p className="text-sm text-text-muted mt-0.5">
            Server-side filtered civic complaint queue with pagination & bulk dispatch.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh complaints"
            disabled={isFetching}
            className="h-9 px-3 text-xs font-semibold rounded-xl border border-line bg-surface hover:bg-surface-muted text-text transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-brand-600" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="h-9 px-3.5 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white transition-[transform,background-color] duration-300 inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Real Statistics Banner */}
      <ComplaintStats
        total={stats.total}
        pending={stats.pending}
        inProgress={stats.inProgress}
        resolved={stats.resolved}
      />

      {/* Filter and Search Bar */}
      <div className="space-y-3">
        <ComplaintSearch
          value={search}
          onChange={handleSearchChange}
        />

        <ComplaintFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
        />
      </div>

      {/* Bulk Action Toolbar */}
      <ComplaintBulkActions
        selectedCount={selectedIds.length}
        onUpdateStatus={handleBulkUpdateStatus}
        onAssignDepartment={handleBulkAssignDepartment}
        onClearSelection={handleClearSelection}
      />

      {/* Complaints List Container */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="hidden md:block">
            <TableSkeleton rows={8} cols={6} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
            <ComplaintCardSkeleton />
            <ComplaintCardSkeleton />
            <ComplaintCardSkeleton />
            <ComplaintCardSkeleton />
          </div>
        </div>
      ) : complaints.length === 0 ? (
        <ComplaintEmptyState
          onClearFilters={handleResetFilters}
        />
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block">
            <ComplaintTable
              complaints={complaints}
              selectedIds={selectedIds}
              onToggleSelect={handleToggleSelect}
              onSelectAll={handleSelectAllCurrentPage}
            />
          </div>

          {/* Mobile Card Grid View with Stagger */}
          <Stagger className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
            {complaints.map((complaint, idx) => (
              <StaggerItem key={complaint.id} index={idx} maxAnimated={8}>
                <ComplaintCard
                  complaint={complaint}
                  isSelected={selectedIds.includes(complaint.id)}
                  onToggleSelect={handleToggleSelect}
                />
              </StaggerItem>
            ))}
          </Stagger>

          {/* Server-Side Pagination Bar */}
          <ComplaintPagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalItems}
            pageSize={PAGE_SIZE}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}

export default function AdminComplaintsPage() {
  return (
    <Suspense
      fallback={
        <TableSkeleton rows={8} cols={6} />
      }
    >
      <ComplaintsContent />
    </Suspense>
  );
}
