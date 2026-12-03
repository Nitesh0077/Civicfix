"use client";

import React, { useState, useMemo } from "react";
import { MapPageHeader } from "@/components/map/map-page-header";
import {
  MapFilters,
  MapFilterState,
  INITIAL_MAP_FILTERS,
} from "@/components/map/map-filters";
import { CommunityMap } from "@/components/map/community-map";
import { IssueList } from "@/components/map/issue-list";
import { MapIssue } from "@/types/location";
import { mapDbComplaintToMapIssue, DbComplaintRecord } from "@/lib/complaints-adapter";
import { useComplaints } from "@/services/complaints.service";

export default function CommunityMapPage() {
  const [filters, setFilters] = useState<MapFilterState>(INITIAL_MAP_FILTERS);
  const [selectedIssue, setSelectedIssue] = useState<MapIssue | null>(null);

  const { data: rawComplaints, isLoading } = useComplaints();

  const issues: MapIssue[] = useMemo(() => {
    const items = Array.isArray(rawComplaints) ? (rawComplaints as DbComplaintRecord[]) : [];
    return items.map(mapDbComplaintToMapIssue);
  }, [rawComplaints]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category !== "All") count += 1;
    if (filters.status !== "All") count += 1;
    if (filters.severity !== "All") count += 1;
    if (filters.search.trim()) count += 1;
    return count;
  }, [filters]);

  // Filter issues by category, status, severity, and search query
  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      // 1. Category Filter
      if (filters.category !== "All" && issue.category !== filters.category) {
        return false;
      }

      // 2. Status Filter
      if (filters.status !== "All" && issue.status !== filters.status) {
        return false;
      }

      // 3. Severity Filter
      if (filters.severity !== "All" && issue.severity !== filters.severity) {
        return false;
      }

      // 4. Search Filter
      if (filters.search.trim()) {
        const query = filters.search.toLowerCase().trim();
        const matchTitle = issue.title.toLowerCase().includes(query);
        const matchCategory = issue.category.toLowerCase().includes(query);
        const matchLocation = issue.location.toLowerCase().includes(query);

        if (!matchTitle && !matchCategory && !matchLocation) {
          return false;
        }
      }

      return true;
    });
  }, [issues, filters]);

  const handleFilterChange = <K extends keyof MapFilterState>(
    key: K,
    value: MapFilterState[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_MAP_FILTERS);
    setSelectedIssue(null);
  };

  return (
    <div className="space-y-5">
      <MapPageHeader />

      <MapFilters
        filters={filters}
        onChangeFilter={handleFilterChange}
        onClearFilters={handleClearFilters}
        activeFilterCount={activeFilterCount}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <CommunityMap
            issues={filteredIssues}
            selectedIssue={selectedIssue}
            onSelectIssue={setSelectedIssue}
            onClearFilters={handleClearFilters}
          />
        </div>

        <div className="space-y-4">
          <IssueList
            issues={filteredIssues}
            selectedIssueId={selectedIssue?.id}
            onSelectIssue={setSelectedIssue}
            onClearFilters={handleClearFilters}
          />
        </div>
      </div>
    </div>
  );
}
