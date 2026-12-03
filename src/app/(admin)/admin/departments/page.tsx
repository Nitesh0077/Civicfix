"use client";

import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import { Loader2, AlertCircle, RefreshCw } from "lucide-react";

import { DepartmentHeader } from "@/components/admin/DepartmentHeader";
import { DepartmentStats } from "@/components/admin/DepartmentStats";
import { DepartmentSearch } from "@/components/admin/DepartmentSearch";
import {
  DepartmentFilters,
  DepartmentSortOption,
} from "@/components/admin/DepartmentFilters";
import { DepartmentTable } from "@/components/admin/DepartmentTable";
import { DepartmentCard } from "@/components/admin/DepartmentCard";
import { DepartmentForm } from "@/components/admin/DepartmentForm";
import { DepartmentEmptyState } from "@/components/admin/DepartmentEmptyState";
import { TableSkeleton, CardSkeleton } from "@/components/ui/skeleton";
import { Stagger, StaggerItem } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";

import {
  Department,
  DepartmentStatus,
  DepartmentWithStats,
} from "@/types/department.types";
import {
  useAdminDepartments,
  useCreateDepartment,
  useUpdateDepartment,
} from "@/services/departments.service";
import { useDebounce } from "@/hooks/use-debounce";

export default function AdminDepartmentsPage() {
  const { data, isLoading, error, refetch, isRefetching } = useAdminDepartments();
  const createMutation = useCreateDepartment();
  const updateMutation = useUpdateDepartment();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOption, setSortOption] = useState<DepartmentSortOption>("name");

  // Modal State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [departmentToEdit, setDepartmentToEdit] = useState<Department | null>(null);

  const departmentsWithStats = useMemo(() => {
    return data?.departments || [];
  }, [data]);

  const summary = useMemo(() => {
    return (
      data?.summary || {
        totalDepartments: 0,
        activeDepartments: 0,
        assignedComplaints: 0,
        unassignedComplaints: 0,
      }
    );
  }, [data]);

  // Filter and sort departments
  const filteredDepartments = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    return departmentsWithStats
      .filter((dept) => {
        if (statusFilter !== "all" && dept.status !== statusFilter) {
          return false;
        }

        if (query) {
          const matchName = dept.name.toLowerCase().includes(query);
          const matchDesc = (dept.description || "").toLowerCase().includes(query);
          const matchStatus = (dept.status || "").toLowerCase().includes(query);
          if (!matchName && !matchDesc && !matchStatus) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOption === "name") {
          return a.name.localeCompare(b.name);
        }
        if (sortOption === "most_complaints") {
          return b.totalComplaints - a.totalComplaints;
        }
        if (sortOption === "most_pending") {
          return b.pendingCount - a.pendingCount;
        }
        if (sortOption === "highest_resolution_rate") {
          return b.resolutionRate - a.resolutionRate;
        }
        return 0;
      });
  }, [departmentsWithStats, debouncedSearch, statusFilter, sortOption]);

  const handleOpenAdd = () => {
    setDepartmentToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (dept: DepartmentWithStats) => {
    setDepartmentToEdit(dept);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setDepartmentToEdit(null);
  };

  const handleSaveDepartment = async (formData: {
    name: string;
    description: string;
    status: DepartmentStatus;
  }) => {
    if (departmentToEdit) {
      updateMutation.mutate({
        id: departmentToEdit.id,
        updates: formData,
      });
    } else {
      createMutation.mutate(formData);
    }

    handleCloseForm();
  };

  const handleToggleStatus = (dept: DepartmentWithStats) => {
    const nextStatus: DepartmentStatus =
      dept.status === "active" ? "inactive" : "active";

    updateMutation.mutate({
      id: dept.id,
      updates: { status: nextStatus },
    });
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setSortOption("name");
    toast.info("Department filters cleared.");
  };

  return (
    <div className="space-y-6">
      <DepartmentHeader onAddDepartment={handleOpenAdd} />

      {error ? (
        <div className="p-6 rounded-2xl bg-surface border border-rose-200 text-center space-y-3">
          <div className="flex items-center justify-center gap-2 text-rose-600 font-semibold text-sm">
            <AlertCircle className="w-5 h-5" />
            <span>Failed to load departments from Supabase</span>
          </div>
          <p className="text-xs text-text-muted">
            Please verify network connectivity and ensure you have administrative permissions.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="gap-2 text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </Button>
        </div>
      ) : (
        <>
          {/* Real Aggregated Stats Banner */}
          <DepartmentStats summary={summary} />

          {/* Search & Filters */}
          <div className="space-y-3">
            <DepartmentSearch
              value={searchQuery}
              onChange={setSearchQuery}
            />

            <DepartmentFilters
              statusFilter={statusFilter}
              sortOption={sortOption}
              onStatusFilterChange={setStatusFilter}
              onSortOptionChange={setSortOption}
            />
          </div>

          {/* Loading Skeleton */}
          {isLoading ? (
            <div className="space-y-4">
              <div className="hidden md:block">
                <TableSkeleton rows={6} cols={6} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </div>
            </div>
          ) : filteredDepartments.length === 0 ? (
            <DepartmentEmptyState
              onClearFilters={handleClearFilters}
            />
          ) : (
            <>
              {/* Desktop Table View */}
              <DepartmentTable
                departments={filteredDepartments}
                onEditDepartment={handleOpenEdit}
                onToggleStatus={handleToggleStatus}
              />

              {/* Mobile Card Grid View */}
              <Stagger className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
                {filteredDepartments.map((dept, idx) => (
                  <StaggerItem key={dept.id} index={idx} maxAnimated={8}>
                    <DepartmentCard
                      department={dept}
                      onEdit={() => handleOpenEdit(dept)}
                      onToggleStatus={() => handleToggleStatus(dept)}
                    />
                  </StaggerItem>
                ))}
              </Stagger>
            </>
          )}
        </>
      )}

      {/* Create / Edit Department Modal */}
      <DepartmentForm
        isOpen={isFormOpen}
        departmentToEdit={departmentToEdit}
        onClose={handleCloseForm}
        onSave={handleSaveDepartment}
      />
    </div>
  );
}
