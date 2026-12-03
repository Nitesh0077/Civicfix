"use client";

import React, { useState } from "react";
import { Check, ShieldCheck, Loader2, RotateCcw } from "lucide-react";
import { StatusSelect } from "./StatusSelect";
import { DepartmentSelect } from "./DepartmentSelect";
import { PrioritySelect } from "./PrioritySelect";
import { InternalNote } from "./InternalNote";
import { MockInternalNote } from "@/types/complaint.types";
import { cn } from "@/lib/utils";

interface AdminActionPanelProps {
  status: string;
  department: string;
  priority: string;
  originalSeverity: string;
  internalNote: string;
  existingNotes?: MockInternalNote[];
  isSaving: boolean;
  isDirty: boolean;
  onStatusChange: (status: string) => void;
  onDepartmentChange: (department: string) => void;
  onPriorityChange: (priority: string) => void;
  onInternalNoteChange: (note: string) => void;
  onSave: () => void;
  onReset: () => void;
  className?: string;
}

export function AdminActionPanel({
  status,
  department,
  priority,
  originalSeverity,
  internalNote,
  existingNotes,
  isSaving,
  isDirty,
  onStatusChange,
  onDepartmentChange,
  onPriorityChange,
  onInternalNoteChange,
  onSave,
  onReset,
  className,
}: AdminActionPanelProps) {
  return (
    <div
      className={cn(
        "p-5 rounded-xl border border-border bg-card shadow-none space-y-5 sticky top-20",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <h2 className="micro-label !text-foreground font-semibold">
            Administrative Action Docket
          </h2>
        </div>

        {isDirty && (
          <span className="font-mono text-xs font-medium px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
            Unsaved Changes
          </span>
        )}
      </div>

      {/* Interactive Controls */}
      <div className="space-y-4">
        {/* Status Dropdown */}
        <StatusSelect value={status} onChange={onStatusChange} />

        {/* Department Dropdown */}
        <DepartmentSelect value={department} onChange={onDepartmentChange} />

        {/* Priority Dropdown */}
        <PrioritySelect
          value={priority}
          originalSeverity={originalSeverity}
          onChange={onPriorityChange}
        />

        {/* Internal Note */}
        <InternalNote
          value={internalNote}
          onChange={onInternalNoteChange}
          existingNotes={existingNotes}
        />
      </div>

      {/* Action Footer */}
      <div className="pt-2 border-t border-border flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="flex-1 h-9 px-4 text-xs font-semibold rounded-lg bg-accent hover:bg-accent/90 text-accent-foreground active:scale-[0.98] transition-colors duration-300 inline-flex items-center justify-center gap-2 cursor-pointer shadow-none disabled:opacity-50"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </>
          )}
        </button>

        {isDirty && (
          <button
            type="button"
            onClick={onReset}
            disabled={isSaving}
            className="h-9 px-3 text-xs font-medium rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-none"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default AdminActionPanel;
