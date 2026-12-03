"use client";

import { useState, useMemo, useCallback } from "react";
import { ComplaintsHeader } from "@/components/complaints/complaints-header";
import { ComplaintSummary } from "@/components/complaints/complaint-summary";
import { ComplaintSearch } from "@/components/complaints/complaint-search";
import { ComplaintFilters, FilterState } from "@/components/complaints/complaint-filters";
import { ComplaintTable } from "@/components/complaints/complaint-table";
import { ComplaintCard } from "@/components/shared/complaint-card";
import { EmptyComplaints } from "@/components/complaints/empty-complaints";
import { TableSkeleton, ComplaintCardSkeleton } from "@/components/ui/skeleton";
import { MotionList, MotionItem } from "@/components/shared/motion";
import { MockComplaint } from "@/types/complaint.types";
import { mapDbComplaintToUi, DbComplaintRecord } from "@/lib/complaints-adapter";
import { useComplaints } from "@/services/complaints.service";
import { useDebounce } from "@/hooks/use-debounce";

const INITIAL_FILTERS: FilterState = {
  status: "all",
  category: "All",
  dateRange: "all",
  sortBy: "newest",
};

export default function MyComplaintsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [now] = useState(() => Date.now());

  // Fetch real complaints using React Query hook
  const { data: rawComplaints, isLoading } = useComplaints();

  const complaints: MockComplaint[] = useMemo(() => {
    const items = Array.isArray(rawComplaints) ? (rawComplaints as DbComplaintRecord[]) : [];
    return items.map(mapDbComplaintToUi);
  }, [rawComplaints]);

  // Compute summary stats from total complaints dataset
  const summaryCounts = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === "pending").length;
    const inProgress = complaints.filter((c) => c.status === "in_progress").length;
    const resolved = complaints.filter((c) => c.status === "resolved").length;

    return { total, pending, inProgress, resolved };
  }, [complaints]);

  const handleFilterChange = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleSelectStatusFromSummary = useCallback((status: string) => {
    setFilters((prev) => ({ ...prev, status }));
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchQuery("");
    setFilters(INITIAL_FILTERS);
  }, []);

  // Compute number of active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.status !== "all") count += 1;
    if (filters.category !== "All") count += 1;
    if (filters.dateRange !== "all") count += 1;
    if (searchQuery.trim()) count += 1;
    return count;
  }, [filters, searchQuery]);

  // Filter and sort complaints
  const filteredComplaints = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    return complaints.filter((item: MockComplaint) => {
      // 1. Status Filter
      if (filters.status !== "all" && item.status !== filters.status) {
        return false;
      }

      // 2. Category Filter
      if (filters.category !== "All") {
        const itemCat = (item.category || item.issue).toLowerCase();
        const filterCat = filters.category.toLowerCase();
        if (!itemCat.includes(filterCat.split(" ")[0].toLowerCase())) {
          return false;
        }
      }

      // 3. Date Range Filter
      if (filters.dateRange !== "all") {
        const itemTime = new Date(item.createdAt).getTime();
        const diffDays = Math.max(0, (now - itemTime) / (1000 * 60 * 60 * 24));

        if (filters.dateRange === "7d" && diffDays > 7) return false;
        if (filters.dateRange === "30d" && diffDays > 30) return false;
        if (filters.dateRange === "90d" && diffDays > 90) return false;
      }

      // 4. Search Filter
      if (query) {
        const idMatch = item.id.toLowerCase().includes(query);
        const categoryMatch = (item.category || item.issue).toLowerCase().includes(query);
        const titleMatch = item.title.toLowerCase().includes(query);
        const locationMatch = (item.location || item.fullAddress).toLowerCase().includes(query);

        if (!idMatch && !categoryMatch && !titleMatch && !locationMatch) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (filters.sortBy === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (filters.sortBy === "recently_updated") {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [complaints, filters, debouncedSearch, now]);

  return (
    <div className="space-y-6">
      {/* 1. Page Header with Title, Description and "+ Report an Issue" CTA */}
      <ComplaintsHeader />

      {/* 2. Compact Statistics Summary (Total, Pending, In Progress, Resolved) */}
      <ComplaintSummary
        counts={summaryCounts}
        activeStatusFilter={filters.status}
        onSelectStatus={handleSelectStatusFromSummary}
      />

      {/* 3. Search and Filters Bar */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <ComplaintSearch
              value={searchQuery}
              onChange={setSearchQuery}
            />
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <ComplaintFilters
              filters={filters}
              onChangeFilter={handleFilterChange}
              onClearFilters={handleClearFilters}
              activeFilterCount={activeFilterCount}
            />
          </div>
        </div>
      </div>

      {/* 4. Complaints List / Table / Empty State */}
      <section aria-label="Complaints List" className="space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            <div className="hidden sm:block">
              <TableSkeleton rows={6} cols={5} />
            </div>
            <div className="sm:hidden space-y-3">
              <ComplaintCardSkeleton />
              <ComplaintCardSkeleton />
              <ComplaintCardSkeleton />
            </div>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <EmptyComplaints
            type={activeFilterCount > 0 ? "no_results" : "empty"}
            onClearFilters={handleClearFilters}
          />
        ) : (
          <>
            {/* Desktop View: Clean Responsive Table */}
            <ComplaintTable complaints={filteredComplaints} />

            {/* Mobile View: Vertical Stacked Cards with staggered fadeUp */}
            <MotionList className="sm:hidden space-y-3">
              {filteredComplaints.map((complaint) => (
                <MotionItem key={complaint.id}>
                  <ComplaintCard complaint={complaint} />
                </MotionItem>
              ))}
            </MotionList>
          </>
        )}
      </section>
    </div>
  );
}
