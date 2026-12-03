"use client";

import React from "react";
import { MessageSquare, ShieldAlert, Clock } from "lucide-react";
import { MockInternalNote } from "@/types/complaint.types";
import { cn } from "@/lib/utils";

interface InternalNoteProps {
  value: string;
  onChange: (value: string) => void;
  existingNotes?: MockInternalNote[];
  className?: string;
}

const MAX_CHARS = 500;

export function InternalNote({
  value,
  onChange,
  existingNotes = [],
  className,
}: InternalNoteProps) {
  const currentLength = value.length;
  const isNearLimit = currentLength > MAX_CHARS - 50;
  const isOverLimit = currentLength > MAX_CHARS;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (e.target.value.length <= MAX_CHARS) {
      onChange(e.target.value);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <label
          htmlFor="admin-internal-note"
          className="text-xs font-semibold text-foreground flex items-center gap-1.5"
        >
          <MessageSquare className="w-3.5 h-3.5 text-primary" />
          <span>Internal Note</span>
        </label>
        <span
          className={cn(
            "text-xs font-mono",
            isOverLimit
              ? "text-destructive font-bold"
              : isNearLimit
              ? "text-amber-600 dark:text-amber-400 font-semibold"
              : "text-muted-foreground"
          )}
        >
          {currentLength} / {MAX_CHARS}
        </span>
      </div>

      <div className="relative">
        <textarea
          id="admin-internal-note"
          value={value}
          onChange={handleChange}
          rows={3}
          maxLength={MAX_CHARS}
          placeholder="Add a note for administrators or the assigned department..."
          className="w-full p-3 text-xs rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors resize-y shadow-none leading-relaxed"
        />
      </div>

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>Confidential: Internal notes are strictly hidden from citizen view.</span>
      </div>

      {/* Render list of existing internal notes if any */}
      {existingNotes.length > 0 && (
        <div className="pt-2 space-y-2">
          <span className="micro-label block">
            Previous Internal Notes ({existingNotes.length})
          </span>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {existingNotes.map((note) => (
              <div
                key={note.id}
                className="p-2.5 rounded-lg bg-muted/50 border border-border text-xs space-y-1"
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">{note.author}</span>
                  <div className="flex items-center gap-1 font-mono text-xs">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <span>{note.createdAt}</span>
                  </div>
                </div>
                <p className="text-foreground/80 leading-normal">{note.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default InternalNote;
