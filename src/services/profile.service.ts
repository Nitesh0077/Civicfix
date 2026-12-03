import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api-client";
import { ApiResponse } from "@/types/api.types";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "citizen" | "admin" | string;
  complaintsCount: number;
  resolvedCount: number;
}

export const profileKeys = {
  all: ["profile"] as const,
  detail: () => [...profileKeys.all, "me"] as const,
};

export function useProfile() {
  return useQuery({
    queryKey: profileKeys.detail(),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<UserProfile>>("/profile");
      return response.data;
    },
    staleTime: 60 * 1000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: { name?: string; phone?: string }) => {
      const response = await apiClient.patch<ApiResponse<UserProfile>>("/profile", updates);
      return response.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(profileKeys.detail(), updated);
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
      toast.success("Profile updated successfully.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update profile.");
    },
  });
}

