"use client";

import React, { createContext, useContext, useEffect, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CivicNotification } from "@/types/notification.types";
import { useAuth } from "@/providers/auth-provider";
import { createClient } from "@/lib/supabase/client";

export interface NotificationsContextType {
  notifications: CivicNotification[];
  unreadCount: number;
  isLoading: boolean;
  markAllAsRead: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  resetNotifications: () => void;
  refetch: () => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

interface NotificationsApiResponse {
  items: CivicNotification[];
  unreadCount: number;
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { user, profile } = useAuth();
  const profileId = profile?.id || user?.profileId;

  // 1. Fetch user notifications from database API with 60s background polling
  const {
    data: apiResponse,
    isLoading,
    refetch: queryRefetch,
  } = useQuery({
    queryKey: ["notifications", profileId],
    queryFn: async (): Promise<NotificationsApiResponse> => {
      const res = await fetch("/api/notifications");
      if (!res.ok) {
        throw new Error("Failed to fetch notifications");
      }
      const json = await res.json();
      return json.data || { items: [], unreadCount: 0, pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 } };
    },
    enabled: Boolean(profileId),
    refetchInterval: 60 * 1000, // 60s polling interval
    staleTime: 30 * 1000,
  });

  // 2. Supabase Realtime subscription for instant notification updates
  useEffect(() => {
    if (!profileId) return;

    try {
      const supabase = createClient();
      const channelName = `realtime-notifications-${profileId}`;
      const channel = supabase
        .channel(channelName)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${profileId}`,
          },
          () => {
            queryClient.invalidateQueries({ queryKey: ["notifications", profileId] });
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn("Realtime notification setup skipped:", err);
    }
  }, [profileId, queryClient]);

  const notifications = useMemo(() => {
    return apiResponse?.items || [];
  }, [apiResponse]);

  const unreadCount = useMemo(() => {
    return apiResponse?.unreadCount ?? notifications.filter((n) => !n.read).length;
  }, [apiResponse, notifications]);

  // 3. Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    if (!profileId) return;

    // Optimistic update
    queryClient.setQueryData(
      ["notifications", profileId],
      (old: NotificationsApiResponse | undefined) => {
        if (!old) return old;
        return {
          ...old,
          items: old.items.map((n) => ({ ...n, read: true, isRead: true })),
          unreadCount: 0,
        };
      }
    );

    try {
      await fetch("/api/notifications/read-all", { method: "POST" });
    } catch (err) {
      console.warn("Failed to mark all as read:", err);
    } finally {
      queryClient.invalidateQueries({ queryKey: ["notifications", profileId] });
    }
  }, [profileId, queryClient]);

  // 4. Mark single notification as read
  const markAsRead = useCallback(
    async (id: string) => {
      if (!profileId) return;

      // Optimistic update
      queryClient.setQueryData(
        ["notifications", profileId],
        (old: NotificationsApiResponse | undefined) => {
          if (!old) return old;
          const wasUnread = old.items.some((n) => n.id === id && !n.read);
          return {
            ...old,
            items: old.items.map((n) =>
              n.id === id ? { ...n, read: true, isRead: true } : n
            ),
            unreadCount: Math.max(0, old.unreadCount - (wasUnread ? 1 : 0)),
          };
        }
      );

      try {
        await fetch(`/api/notifications/${id}`, { method: "PATCH" });
      } catch (err) {
        console.warn("Failed to mark notification as read:", err);
      } finally {
        queryClient.invalidateQueries({ queryKey: ["notifications", profileId] });
      }
    },
    [profileId, queryClient]
  );

  const resetNotifications = useCallback(() => {
    if (profileId) {
      queryClient.setQueryData(["notifications", profileId], {
        items: [],
        unreadCount: 0,
        pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 },
      });
    }
  }, [profileId, queryClient]);

  const refetch = useCallback(async () => {
    await queryRefetch();
  }, [queryRefetch]);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        isLoading,
        markAllAsRead,
        markAsRead,
        resetNotifications,
        refetch,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) {
    return {
      notifications: [] as CivicNotification[],
      unreadCount: 0,
      isLoading: false,
      markAllAsRead: async () => {},
      markAsRead: async () => {},
      resetNotifications: () => {},
      refetch: async () => {},
    };
  }
  return context;
}
