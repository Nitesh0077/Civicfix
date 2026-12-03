"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/auth/password-input";
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from "@/lib/validations/auth.schema";
import { cn } from "@/lib/utils";

export interface ChangePasswordCardProps {
  className?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ChangePasswordCard({
  className,
  onSuccess,
}: ChangePasswordCardProps) {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: ChangePasswordInput) => {
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const resData = await res.json().catch(() => ({}));

      if (!res.ok || !resData.success) {
        const errorMsg = resData.error || "Failed to update password.";

        if (errorMsg === "Current password is incorrect.") {
          setError("currentPassword", {
            type: "server",
            message: "Current password is incorrect.",
          });
        }

        toast.error(errorMsg);
        return;
      }

      toast.success(
        "Password updated successfully! Other sessions have been logged out."
      );
      reset();
      onSuccess?.();
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Network error. Please try again.";
      toast.error(errorMsg);
    }
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-xs space-y-5",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-line flex items-center justify-center text-text-muted shrink-0">
          <KeyRound className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-text">Security & Password</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Ensure your account uses a secure password (minimum 8 characters, letters & numbers).
          </p>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        method="post"
        noValidate
        className="space-y-4"
      >
        {/* 1. Current Password */}
        <div className="space-y-1.5">
          <label
            htmlFor="currentPassword"
            className="block text-xs font-semibold text-text"
          >
            Current Password
          </label>
          <PasswordInput
            id="currentPassword"
            autoComplete="current-password"
            placeholder="Enter current password"
            disabled={isSubmitting}
            error={errors.currentPassword?.message}
            {...register("currentPassword")}
          />
        </div>

        {/* 2. New Password with Strength Meter */}
        <div className="space-y-1.5">
          <label
            htmlFor="newPassword"
            className="block text-xs font-semibold text-text"
          >
            New Password
          </label>
          <PasswordInput
            id="newPassword"
            autoComplete="new-password"
            placeholder="Minimum 8 characters (letters and numbers)"
            disabled={isSubmitting}
            showStrengthMeter
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />
        </div>

        {/* 3. Confirm New Password */}
        <div className="space-y-1.5">
          <label
            htmlFor="confirmPassword"
            className="block text-xs font-semibold text-text"
          >
            Confirm New Password
          </label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            disabled={isSubmitting}
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex justify-end">
          <Button
            type="submit"
            loading={isSubmitting}
            disabled={isSubmitting}
            className="h-10 px-5 text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-xs cursor-pointer"
          >
            Update Password
          </Button>
        </div>
      </form>
    </div>
  );
}

// Backward-compatibility alias
export const ChangePasswordForm = ChangePasswordCard;

export default ChangePasswordCard;
