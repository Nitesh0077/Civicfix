import { useQuery, useMutation, useQueryClient, QueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import {
  Complaint,
  ComplaintFilterParams,
  ComplaintComment,
} from "@/types/complaint.types";
import { ApiResponse } from "@/types/api.types";
import { DbComplaintRecord } from "@/lib/complaints-adapter";
import { CreateComplaintInput, ComplaintCommentInput } from "@/lib/validations/complaint.schema";

export const complaintKeys = {
  all: ["complaints"] as const,
  lists: () => [...complaintKeys.all, "list"] as const,
  list: (params: ComplaintFilterParams) => [...complaintKeys.lists(), params] as const,
  details: () => [...complaintKeys.all, "detail"] as const,
  detail: (id: string) => [...complaintKeys.details(), id] as const,
  comments: (id: string) => [...complaintKeys.detail(id), "comments"] as const,
};

// Hook: Fetch paginated complaints list
export function useComplaints(params: ComplaintFilterParams = {}) {
  return useQuery({
    queryKey: complaintKeys.list(params),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<DbComplaintRecord[]>>(
        "/complaints",
        { params: params as Record<string, string | number | boolean | undefined> }
      );
      return response.data;
    },
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
  });
}

// Hook: Fetch single complaint detail
export function useComplaint(id: string) {
  return useQuery({
    queryKey: complaintKeys.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<DbComplaintRecord>>(`/complaints/${id}`);
      return response.data;
    },
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}

export function prefetchComplaint(queryClient: QueryClient, id: string) {
  if (!id) return;
  return queryClient.prefetchQuery({
    queryKey: complaintKeys.detail(id),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<DbComplaintRecord>>(`/complaints/${id}`);
      return response.data;
    },
    staleTime: 60 * 1000,
  });
}

export function prefetchComplaints(queryClient: QueryClient, params: ComplaintFilterParams = {}) {
  return queryClient.prefetchQuery({
    queryKey: complaintKeys.list(params),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<DbComplaintRecord[]>>("/complaints", {
        params: params as Record<string, string | number | boolean | undefined>,
      });
      return response.data;
    },
    staleTime: 60 * 1000,
  });
}

// Hook: Create new complaint mutation
export function useCreateComplaint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateComplaintInput) => {
      const response = await apiClient.post<ApiResponse<Complaint>>("/complaints", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complaintKeys.lists() });
    },
  });
}

// Hook: Upvote a complaint
export function useUpvoteComplaint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.post<ApiResponse<{ upvotesCount: number; hasUpvoted: boolean }>>(
        `/complaints/${id}/upvote`
      );
      return response.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: complaintKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: complaintKeys.lists() });
    },
  });
}

// Hook: Add comment to a complaint
export function useAddComplaintComment(complaintId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ComplaintCommentInput) => {
      const response = await apiClient.post<ApiResponse<ComplaintComment>>(
        `/complaints/${complaintId}/comments`,
        data
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: complaintKeys.detail(complaintId) });
      queryClient.invalidateQueries({ queryKey: complaintKeys.comments(complaintId) });
    },
  });
}
