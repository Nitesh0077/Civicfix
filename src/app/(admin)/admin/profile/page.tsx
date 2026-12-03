"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Mail,
  Phone,
  Edit3,
  Loader2,
  LogOut,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChangePasswordCard } from "@/components/profile/change-password-form";
import { useAuth } from "@/providers/auth-provider";
import { signOutUser } from "@/lib/auth/auth-service";
import { useProfile, useUpdateProfile } from "@/services/profile.service";

interface AdminProfileData {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

export default function AdminProfilePage() {
  const router = useRouter();
  const { user: authUser, refreshProfile } = useAuth();
  const { data: profileData, isLoading } = useProfile();
  const updateProfileMutation = useUpdateProfile();
  const isSaving = updateProfileMutation.isPending;

  const profile: AdminProfileData = useMemo(() => {
    return {
      id: profileData?.id || authUser?.id || "",
      name: profileData?.name || authUser?.name || "Administrator",
      email: profileData?.email || authUser?.email || "",
      phone: profileData?.phone || authUser?.phone || "",
      role: profileData?.role || "admin",
    };
  }, [profileData, authUser]);

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");

  const handleStartEdit = () => {
    setEditName(profile.name);
    setEditPhone(profile.phone);
    setIsEditing(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      toast.error("Full name cannot be empty.");
      return;
    }

    try {
      await updateProfileMutation.mutateAsync({
        name: editName.trim(),
        phone: editPhone.trim() || undefined,
      });
      setIsEditing(false);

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
    toast.success("Logged out from Admin Portal.");
    router.push("/admin/login");
  };

  const initials =
    profile.name
      .split(" ")
      .map((n) => n[0])
      .filter(Boolean)
      .join("")
      .slice(0, 2)
      .toUpperCase() || "A";

  return (
    <div className="max-w-3xl space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-text tracking-tight">
          Admin Profile
        </h1>
        <p className="text-sm text-text-muted mt-0.5">
          Manage your administrative profile details and security credentials.
        </p>
      </div>

      {isLoading ? (
        <div className="p-14 text-center text-text-muted flex items-center justify-center gap-2 bg-surface rounded-2xl border border-line">
          <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
          <span className="text-sm">Loading administrator profile...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Admin Details Card */}
          <div className="rounded-2xl border border-line bg-surface p-6 sm:p-7 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-text">
                Account Details
              </h2>

              {!isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleStartEdit}
                  className="h-8 px-3 text-xs font-semibold border-line hover:bg-surface-muted text-text rounded-xl gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-text-muted" />
                  <span>Edit Details</span>
                </Button>
              )}
            </div>

            {/* Profile Header Block */}
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-xl sm:text-2xl shadow-xs shrink-0 select-none border border-primary/20">
                {initials}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-lg font-bold text-text truncate">
                    {profile.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide bg-primary/10 text-primary border border-primary/25">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                    <span>Admin</span>
                  </span>
                </div>
                <p className="text-xs text-text-muted">
                  Municipal Supervisor & Dispatch Personnel
                </p>
              </div>
            </div>

            {isEditing ? (
              /* Inline Edit Form */
              <form onSubmit={handleSaveProfile} className="space-y-4 pt-2 border-t border-line">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name field */}
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-name" className="text-xs font-semibold text-text">
                      Full Name
                    </Label>
                    <Input
                      id="admin-name"
                      type="text"
                      autoComplete="name"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="e.g. Yash Sharma"
                      disabled={isSaving}
                      required
                      className="h-10 text-base sm:text-sm bg-surface border-line focus-visible:ring-brand-600"
                    />
                  </div>

                  {/* Phone field */}
                  <div className="space-y-1.5">
                    <Label htmlFor="admin-phone" className="text-xs font-semibold text-text">
                      Phone Number
                    </Label>
                    <Input
                      id="admin-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      disabled={isSaving}
                      className="h-10 text-base sm:text-sm bg-surface border-line focus-visible:ring-brand-600"
                    />
                  </div>
                </div>

                {/* Email Read-only */}
                <div className="space-y-1.5">
                  <Label htmlFor="admin-email-static" className="text-xs font-semibold text-text">
                    Email Address
                  </Label>
                  <Input
                    id="admin-email-static"
                    type="email"
                    value={profile.email}
                    disabled
                    className="h-10 text-sm bg-surface-muted text-text-muted border-line cursor-not-allowed"
                  />
                  <p className="text-xs text-text-muted">
                    Email is linked to your administrator credentials and cannot be changed here.
                  </p>
                </div>

                {/* Form Buttons */}
                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(false)}
                    disabled={isSaving}
                    className="h-9 px-4 text-xs font-medium border-line hover:bg-surface-muted text-text rounded-xl cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 mr-1" />
                    <span>Cancel</span>
                  </Button>

                  <Button
                    type="submit"
                    size="sm"
                    loading={isSaving}
                    disabled={isSaving}
                    className="h-9 px-4 text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-xs cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5 mr-1" />
                    <span>Save Changes</span>
                  </Button>
                </div>
              </form>
            ) : (
              /* Contact Details View */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-line text-xs">
                <div className="p-3.5 rounded-xl bg-surface-muted/70 border border-line space-y-0.5">
                  <span className="text-xs text-text-subtle font-medium flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-text-subtle" />
                    <span>Email Address</span>
                  </span>
                  <p className="font-semibold text-text truncate">
                    {profile.email || "No email assigned"}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-surface-muted/70 border border-line space-y-0.5">
                  <span className="text-xs text-text-subtle font-medium flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-text-subtle" />
                    <span>Phone Number</span>
                  </span>
                  <p className="font-semibold text-text truncate">
                    {profile.phone || "Not configured"}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Security & Password Section */}
          <ChangePasswordCard />

          {/* Sign Out Action */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/40 bg-surface text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out of Admin Portal</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

