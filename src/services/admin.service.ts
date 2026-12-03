import { useQuery, useMutation, useQueryClient, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/api.types";
import { AnalyticsDataset } from "@/types/analytics.types";
import { DbComplaintRecord } from "@/lib/complaints-adapter";

export interface AdminComplaintQueryParams {
  page?: number;
  pageSize?: number;
  all?: boolean;
  status?: string;
  category?: string;
  department?: string;
  department_id?: string;
  priority?: string;
  severity?: string;
  search?: string;
  sort?: string;
}

export interface AdminComplaintsResult {
  items: DbComplaintRecord[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  stats: {
    total: number;
    pending: number;
    inProgress: number;
    resolved: number;
  };
}

export interface AdminDashboardData {
  kpis: {
    total: number;
    pending: number;
    inProgress: number;
    resolved: number;
    resolutionRate: number;
    avgResolutionHours: number;
    criticalCount: number;
    slaBreachedCount: number;
  };
  needsAttention: DbComplaintRecord[];
  recentComplaints: DbComplaintRecord[];
  chartData: { date: string; reported: number; resolved: number }[];
}

export interface AdminNote {
  id: string;
  text: string;
  createdAt: string;
  author: string;
  authorEmail: string;
  authorRole: string;
}

export interface AdminActivityItem {
  id: string;
  action: string;
  description: string;
  actor: string;
  actorRole: string;
  createdAt: string;
}

export const adminKeys = {
  all: ["admin"] as const,
  dashboard: () => [...adminKeys.all, "dashboard"] as const,
  complaints: (params?: AdminComplaintQueryParams) => [...adminKeys.all, "complaints", params] as const,
  complaintDetail: (id: string) => [...adminKeys.all, "complaint", id] as const,
  notes: (complaintId: string) => [...adminKeys.all, "complaint", complaintId, "notes"] as const,
  activity: (complaintId: string) => [...adminKeys.all, "complaint", complaintId, "activity"] as const,
  analytics: (range?: string) => [...adminKeys.all, "analytics", range] as const,
};

// 1. Admin Dashboard Hook (Single round trip)
export function useAdminDashboard() {
  return useQuery({
    queryKey: adminKeys.dashboard(),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<AdminDashboardData>>("/admin/dashboard");
      return response.data;
    },
    staleTime: 60 * 1000,
  });
}

// 2. Admin Complaints List Hook (Server-side paginated & filtered)
export function useAdminComplaints(params: AdminComplaintQueryParams = {}) {
  return useQuery({
    queryKey: adminKeys.complaints(params),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<AdminComplaintsResult>>("/admin/complaints", {
        params: params as Record<string, string | number | boolean | undefined>,
      });
      return response.data;
    },
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
  });
}

// 3. Admin Single Complaint Detail Hook
export function useAdminComplaint(id: string) {
  return useQuery({
    queryKey: adminKeys.complaintDetail(id),
    queryFn: async () => {
      if (!id) return null;
      const response = await apiClient.get<ApiResponse<{ complaint: DbComplaintRecord; activity: AdminActivityItem[] }>>(
        `/admin/complaints/${id}`
      );
      return response.data;
    },
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}

export function prefetchAdminComplaint(queryClient: QueryClient, id: string) {
  if (!id) return;
  return queryClient.prefetchQuery({
    queryKey: adminKeys.complaintDetail(id),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<{ complaint: DbComplaintRecord; activity: AdminActivityItem[] }>>(
        `/admin/complaints/${id}`
      );
      return response.data;
    },
    staleTime: 60 * 1000,
  });
}

export function prefetchAdminComplaints(queryClient: QueryClient, params: AdminComplaintQueryParams = {}) {
  return queryClient.prefetchQuery({
    queryKey: adminKeys.complaints(params),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<AdminComplaintsResult>>("/admin/complaints", {
        params: params as Record<string, string | number | boolean | undefined>,
      });
      return response.data;
    },
    staleTime: 60 * 1000,
  });
}

// 4. Update Complaint with Optimistic Updates & Undo Toast
export function useUpdateAdminComplaint(complaintId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: {
      status?: string;
      department_id?: string | null;
      department?: string;
      priority?: string;
      resolution_note?: string;
    }) => {
      const response = await apiClient.patch<ApiResponse<DbComplaintRecord>>(
        `/admin/complaints/${complaintId}`,
        updates
      );
      return response.data;
    },
    onMutate: async (newUpdates) => {
      await queryClient.cancelQueries({ queryKey: adminKeys.complaintDetail(complaintId) });
      const previous = queryClient.getQueryData<{ complaint: DbComplaintRecord; activity: unknown[] }>(adminKeys.complaintDetail(complaintId));

      queryClient.setQueryData<{ complaint: DbComplaintRecord; activity: unknown[] }>(adminKeys.complaintDetail(complaintId), (old) => {
        if (!old) return old;
        return {
          ...old,
          complaint: {
            ...old.complaint,
            ...newUpdates,
          },
        };
      });

      return { previous };
    },
    onError: (err, newUpdates, context) => {
      if (context?.previous) {
        queryClient.setQueryData(adminKeys.complaintDetail(complaintId), context.previous);
      }
      toast.error(err instanceof Error ? err.message : "Failed to update complaint.");
    },
    onSuccess: (data, variables, context) => {
      // Invalidate relevant query keys
      queryClient.invalidateQueries({ queryKey: adminKeys.all });

      // Offer Undo if status was updated
      if (variables.status && context?.previous?.complaint?.status) {
        const previousStatus = context.previous.complaint.status;
        toast.success(`Complaint status changed to ${variables.status.replace("_", " ").toUpperCase()}`, {
          action: {
            label: "Undo",
            onClick: async () => {
              try {
                await apiClient.patch(`/admin/complaints/${complaintId}`, {
                  status: previousStatus,
                });
                queryClient.invalidateQueries({ queryKey: adminKeys.all });
                toast.info(`Rolled back status to ${previousStatus}`);
              } catch {
                toast.error("Failed to undo status change.");
              }
            },
          },
        });
      } else {
        toast.success("Complaint changes saved.");
      }
    },
  });
}

// 5. Bulk Update Complaints Hook
export function useBulkUpdateComplaints() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      complaintIds: string[];
      action: "status" | "assign_department" | "priority";
      value: string;
    }) => {
      const response = await apiClient.patch<ApiResponse<{ updatedCount: number; message: string }>>(
        "/admin/complaints/bulk",
        payload
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
      toast.success(data.message || `Batch update completed.`);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Bulk update failed.");
    },
  });
}

// 6. Complaint Notes Hook
export function useComplaintNotes(complaintId: string) {
  return useQuery({
    queryKey: adminKeys.notes(complaintId),
    queryFn: async () => {
      if (!complaintId) return [];
      const response = await apiClient.get<ApiResponse<AdminNote[]>>(
        `/admin/complaints/${complaintId}/notes`
      );
      return response.data;
    },
    enabled: Boolean(complaintId),
  });
}

// 7. Create Complaint Note Hook
export function useCreateComplaintNote(complaintId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (text: string) => {
      const response = await apiClient.post<ApiResponse<AdminNote>>(
        `/admin/complaints/${complaintId}/notes`,
        { text }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.notes(complaintId) });
      queryClient.invalidateQueries({ queryKey: adminKeys.activity(complaintId) });
      toast.success("Internal note added.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to add note.");
    },
  });
}

// 8. Complaint Activity History Hook
export function useComplaintActivity(complaintId: string) {
  return useQuery({
    queryKey: adminKeys.activity(complaintId),
    queryFn: async () => {
      if (!complaintId) return [];
      const response = await apiClient.get<ApiResponse<AdminActivityItem[]>>(
        `/admin/complaints/${complaintId}/activity`
      );
      return response.data;
    },
    enabled: Boolean(complaintId),
  });
}

// 9. Admin Analytics Hook
export function useAdminAnalytics(range = "30d") {
  return useQuery({
    queryKey: adminKeys.analytics(range),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<AnalyticsDataset>>(
        `/admin/analytics?range=${range}`
      );
      return response.data;
    },
    staleTime: 1000 * 60, // 1 minute
  });
}
