"use client";

import React, { useState, useEffect } from "react";
import { X, Building2, Check } from "lucide-react";
import { Department, DepartmentStatus } from "@/types/department.types";
import { cn } from "@/lib/utils";

interface DepartmentFormProps {
  isOpen: boolean;
  departmentToEdit?: Department | null;
  onClose: () => void;
  onSave: (data: { name: string; description: string; status: DepartmentStatus }) => void;
  className?: string;
}

export function DepartmentForm({
  isOpen,
  departmentToEdit,
  onClose,
  onSave,
  className,
}: DepartmentFormProps) {
  const isEditing = !!departmentToEdit;
  const formKey = isOpen ? (departmentToEdit?.id ?? "new") : "closed";

  const [draft, setDraft] = useState<{
    key: string;
    name?: string;
    description?: string;
    status?: DepartmentStatus;
    errors?: { name?: string; description?: string };
  }>({ key: "" });

  const activeDraft = draft.key === formKey ? draft : { key: formKey };
  const name = activeDraft.name ?? departmentToEdit?.name ?? "";
  const description = activeDraft.description ?? departmentToEdit?.description ?? "";
  const status = activeDraft.status ?? departmentToEdit?.status ?? "active";
  const errors = activeDraft.errors ?? {};

  // Trap escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { name?: string; description?: string } = {};
    if (!name.trim()) newErrors.name = "Department name is required.";
    if (!description.trim()) newErrors.description = "Description is required.";

    if (Object.keys(newErrors).length > 0) {
      setDraft((prev) => ({ ...(prev.key === formKey ? prev : { key: formKey }), errors: newErrors }));
      return;
    }

    onSave({
      name: name.trim(),
      description: description.trim(),
      status,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dept-modal-title"
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-300",
        className
      )}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-line bg-surface shadow-2xl p-5 space-y-4 animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
              <Building2 className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <h2
                id="dept-modal-title"
                className="text-base font-bold text-text"
              >
                {isEditing ? "Edit Department" : "Add Department"}
              </h2>
              <p className="text-xs text-text-muted">
                {isEditing
                  ? `Update configuration for ${departmentToEdit.name}`
                  : "Register a civic municipal department"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {/* Department Name */}
          <div className="space-y-1">
            <label
              htmlFor="dept-name-input"
              className="font-bold text-text block"
            >
              Department Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="dept-name-input"
              type="text"
              autoComplete="off"
              value={name}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...(prev.key === formKey ? prev : { key: formKey }),
                  name: e.target.value,
                }))
              }
              placeholder="e.g. Roads, Sanitation, Water..."
              className={cn(
                "w-full h-10 px-3 text-base sm:text-sm rounded-xl border bg-surface text-text placeholder:text-text-subtle focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300",
                errors.name ? "border-rose-400" : "border-line"
              )}
            />
            {errors.name && (
              <p role="alert" className="text-xs text-rose-600 font-medium">{errors.name}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label
              htmlFor="dept-desc-input"
              className="font-bold text-text block"
            >
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="dept-desc-input"
              rows={3}
              value={description}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...(prev.key === formKey ? prev : { key: formKey }),
                  description: e.target.value,
                }))
              }
              placeholder="Handles roads, potholes, and related infrastructure issues..."
              className={cn(
                "w-full p-3 text-base sm:text-sm rounded-xl border bg-surface text-text placeholder:text-text-subtle focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 resize-y leading-relaxed",
                errors.description ? "border-rose-400" : "border-line"
              )}
            />
            {errors.description && (
              <p role="alert" className="text-xs text-rose-600 font-medium">
                {errors.description}
              </p>
            )}
          </div>

          {/* Status Selection */}
          <div className="space-y-1">
            <label
              htmlFor="dept-status-input"
              className="font-bold text-text block"
            >
              Status
            </label>
            <select
              id="dept-status-input"
              value={status}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...(prev.key === formKey ? prev : { key: formKey }),
                  status: e.target.value as DepartmentStatus,
                }))
              }
              className="w-full h-10 px-3 text-base sm:text-sm rounded-xl border border-line bg-surface text-text focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 cursor-pointer"
            >
              <option value="active">Active (Can receive complaint assignments)</option>
              <option value="inactive">Inactive (Disabled from triage assignments)</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="pt-2 border-t border-line flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 font-semibold rounded-xl border border-line bg-surface text-text hover:bg-surface-muted transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 active:scale-[0.98] transition-[transform,background-color] duration-300 inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isEditing ? "Save Changes" : "Create Department"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DepartmentForm;
