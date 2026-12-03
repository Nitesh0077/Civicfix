"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ProfileInformation } from "@/components/profile/profile-information";
import { ChangePasswordCard } from "@/components/profile/change-password-form";
import { UserProfile } from "@/types/user.types";
import { useAuth } from "@/providers/auth-provider";
import { signOutUser } from "@/lib/auth/auth-service";
import { useProfile, useUpdateProfile } from "@/services/profile.service";

export default function ProfileSettingsPage() {
  const router = useRouter();
  const { user: authUser, refreshProfile } = useAuth();
  const { data: profileData, isLoading } = useProfile();
  const updateProfileMutation = useUpdateProfile();

  const user: UserProfile = useMemo(() => {
    return {
      id: profileData?.id || authUser?.id || "",
      name: profileData?.name || authUser?.name || "Citizen",
      email: profileData?.email || authUser?.email || "",
      phone: profileData?.phone || authUser?.phone || "",
      avatarText: ((profileData?.name || authUser?.name || "C").charAt(0)).toUpperCase(),
      complaintsCount: profileData?.complaintsCount || 0,
      resolvedCount: profileData?.resolvedCount || 0,
      notificationPreferences: {
        complaintStatusUpdates: true,
        systemNotifications: true,
      },
    };
  }, [profileData, authUser]);

  const handleUpdateUser = async (updated: Partial<UserProfile>) => {
    try {
      await updateProfileMutation.mutateAsync({
        name: updated.name,
        phone: updated.phone,
      });
      if (refreshProfile) {
        refreshProfile();
      }
    } catch {
      // Error handled by mutation
    }
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
    } catch {
      // Ignore
    }
    toast.success("Signed out successfully.");
    router.push("/login");
  };

  return (
    <div className="max-w-2xl space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-text tracking-tight">
          My Profile
        </h1>
        <p className="text-sm text-text-muted mt-0.5">
          Your personal information and complaint statistics.
        </p>
      </div>

      {isLoading ? (
        <div className="p-14 text-center text-text-muted flex items-center justify-center gap-2 bg-surface rounded-2xl border border-line">
          <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
          <span className="text-sm">Loading details...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Profile Card */}
          <ProfileInformation
            user={user}
            onUpdateUser={handleUpdateUser}
          />

          {/* Security / Change Password Section */}
          <ChangePasswordCard />

          {/* Minimal Sign Out Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-surface text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out of Account</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
