"use client";

import React, { useState } from "react";
import { Mail, Phone, Edit3, FileText, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserProfile } from "@/types/user.types";
import { EditProfileForm } from "./edit-profile-form";
import { cn } from "@/lib/utils";

interface ProfileInformationProps {
  user: UserProfile;
  onUpdateUser: (updated: Partial<UserProfile>) => void;
  className?: string;
}

export function ProfileInformation({
  user,
  onUpdateUser,
  className,
}: ProfileInformationProps) {
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = (updated: Partial<UserProfile>) => {
    onUpdateUser(updated);
    setIsEditing(false);
  };

  const initials =
    user.avatarText ||
    user.name
      .split(" ")
      .map((n) => n[0])
      .filter(Boolean)
      .join("")
      .slice(0, 2)
      .toUpperCase() ||
    "C";

  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface p-6 sm:p-7 shadow-xs space-y-6",
        className
      )}
    >
      {/* Top Header Row */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-text">
          Account Details
        </h2>

        {!isEditing && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsEditing(true)}
            className="h-8 px-3 text-xs font-semibold border-line hover:bg-surface-muted text-text rounded-xl gap-1.5 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-slate-500" />
            <span>Edit</span>
          </Button>
        )}
      </div>

      {isEditing ? (
        <EditProfileForm
          user={user}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <div className="space-y-6">
          {/* Main User Card */}
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-brand-100 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 border border-brand-200 dark:border-brand-800 flex items-center justify-center font-bold text-xl sm:text-2xl shadow-2xs shrink-0 select-none">
              {initials}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-text truncate capitalize">
                  {user.name}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/25 text-xs font-bold uppercase tracking-wider">
                  Citizen
                </span>
              </div>
              <p className="text-xs text-text-muted">
                Registered civic account
              </p>
            </div>
          </div>

          {/* Contact Details List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-line text-xs">
            <div className="p-3 rounded-xl bg-surface-muted/70 border border-line space-y-0.5">
              <span className="text-xs text-text-subtle font-medium flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-text-subtle" />
                <span>Email Address</span>
              </span>
              <p className="font-semibold text-text truncate">
                {user.email || "No email on file"}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-surface-muted/70 border border-line space-y-0.5">
              <span className="text-xs text-text-subtle font-medium flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-text-subtle" />
                <span>Phone Number</span>
              </span>
              <p className="font-semibold text-text truncate">
                {user.phone || "Not added"}
              </p>
            </div>
          </div>

          {/* Activity Statistics */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-surface-muted/70 border border-line flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-status-progress-bg text-status-progress-fg border border-status-progress-border flex items-center justify-center shrink-0">
                <FileText className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-xl font-bold text-text leading-tight tabular-nums">
                  {user.complaintsCount}
                </p>
                <p className="text-xs text-text-muted font-medium">
                  Complaints Filed
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-muted/70 border border-line flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-xl font-bold text-text leading-tight tabular-nums">
                  {user.resolvedCount}
                </p>
                <p className="text-xs text-text-muted font-medium">
                  Issues Resolved
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfileInformation;
