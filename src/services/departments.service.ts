import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { DepartmentWithStats, DepartmentSummaryStats, Department } from "@/types/department.types";
import { ApiResponse } from "@/types/api.types";
import { DbComplaintRecord } from "@/lib/complaints-adapter";

export interface AdminDepartmentsResponse {
  departments: DepartmentWithStats[];
  summary: DepartmentSummaryStats;
}

export interface AdminDepartmentDetailResponse {
  department: DepartmentWithStats;
  complaints: DbComplaintRecord[];
}

export const departmentKeys = {
  all: ["departments"] as const,
  adminLists: () => [...departmentKeys.all, "admin-list"] as const,
  detail: (id: string) => [...departmentKeys.all, "detail", id] as const,
};

// 1. Fetch all departments with aggregated complaint metrics
export function useAdminDepartments() {
  return useQuery({
    queryKey: departmentKeys.adminLists(),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<AdminDepartmentsResponse>>(
        "/admin/departments"
      );
      return response.data;
    },
    staleTime: 60 * 1000,
  });
}

// 2. Fetch single department detail with assigned complaints
export function useAdminDepartment(id: string) {
  return useQuery({
    queryKey: departmentKeys.detail(id),
    queryFn: async () => {
      if (!id) return null;
      const response = await apiClient.get<ApiResponse<AdminDepartmentDetailResponse>>(
        `/admin/departments/${id}`
      );
      return response.data;
    },
    enabled: Boolean(id),
  });
}

// 3. Create Department
export function useCreateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      name: string;
      description?: string;
      status?: "active" | "inactive";
      headName?: string;
      contactEmail?: string;
      contactPhone?: string;
    }) => {
      const response = await apiClient.post<ApiResponse<Department>>(
        "/admin/departments",
        payload
      );
      return response.data;
    },
    onSuccess: (newDept) => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all });
      toast.success(`Department "${newDept.name}" created successfully.`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to create department.");
    },
  });
}

// 4. Update Department
export function useUpdateDepartment(id?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (vars: Partial<Department> | { id: string; updates: Partial<Department> }) => {
      const targetId = "id" in vars && typeof vars.id === "string" ? vars.id : id;
      const updates = "updates" in vars && vars.updates ? vars.updates : vars;
      if (!targetId) throw new Error("Department ID is required for update.");
      const response = await apiClient.patch<ApiResponse<Department>>(
        `/admin/departments/${targetId}`,
        updates
      );
      return response.data;
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all });
      toast.success(`Department "${updated.name}" updated successfully.`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update department.");
    },
  });
}

// 5. Delete Department (Blocked if complaints assigned)
export function useDeleteDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete<ApiResponse<{ deleted: boolean }>>(
        `/admin/departments/${id}`
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all });
      toast.success("Department removed successfully.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to delete department.");
    },
  });
}
