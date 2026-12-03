"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserProfile } from "@/types/user.types";
import { cn } from "@/lib/utils";

const profileSchema = z.object({
  name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface EditProfileFormProps {
  user: UserProfile;
  onSave: (updated: Partial<UserProfile>) => void;
  onCancel: () => void;
  className?: string;
}

export function EditProfileForm({
  user,
  onSave,
  onCancel,
  className,
}: EditProfileFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
      phone: user.phone || "",
    },
  });

  const onSubmit = (data: ProfileFormValues) => {
    const parts = data.name.trim().split(" ");
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : data.name.slice(0, 2).toUpperCase();

    onSave({
      name: data.name,
      email: data.email,
      phone: data.phone || "",
      avatarText: initials,
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={cn("space-y-4 pt-2", className)}
      noValidate
    >
      <div className="space-y-3.5">
        {/* Full Name */}
        <div className="space-y-1.5">
          <Label htmlFor="edit-name" className="text-xs font-semibold text-text">
            Full Name
          </Label>
          <Input
            id="edit-name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            disabled={isSubmitting}
            {...register("name")}
            className={cn(
              "h-10 text-base sm:text-sm bg-surface border-line focus-visible:ring-brand-600",
              errors.name && "border-red-500 focus-visible:ring-red-400"
            )}
          />
          {errors.name && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Email (Read-only as it's linked to Auth) */}
        <div className="space-y-1.5">
          <Label htmlFor="edit-email" className="text-xs font-semibold text-text">
            Email Address
          </Label>
          <Input
            id="edit-email"
            type="email"
            autoComplete="email"
            disabled
            placeholder="user@example.com"
            {...register("email")}
            className="h-10 text-base sm:text-sm bg-muted text-muted-foreground border-border cursor-not-allowed"
          />
          <p className="text-xs text-text-muted">
            Email is managed by your sign-in credentials.
          </p>
        </div>

        {/* Phone */}
        <div className="space-y-1.5">
          <Label htmlFor="edit-phone" className="text-xs font-semibold text-text">
            Phone Number
          </Label>
          <Input
            id="edit-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 XXXXX XXXXX"
            disabled={isSubmitting}
            {...register("phone")}
            className={cn(
              "h-10 text-base sm:text-sm bg-surface border-line focus-visible:ring-brand-600",
              errors.phone && "border-red-500 focus-visible:ring-red-400"
            )}
          />
          {errors.phone && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      {/* Action Buttons: Cancel + Save */}
      <div className="pt-2 flex items-center justify-end gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-9 px-4 text-xs font-medium border-line hover:bg-surface-muted text-text rounded-xl cursor-pointer"
        >
          Cancel
        </Button>

        <Button
          type="submit"
          size="sm"
          disabled={isSubmitting}
          className="h-9 px-4 text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-2xs cursor-pointer"
        >
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
