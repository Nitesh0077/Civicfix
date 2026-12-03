"use client";

import React from "react";
import { History, Clock } from "lucide-react";
import { MockActivityHistoryItem } from "@/types/complaint.types";
import { cn } from "@/lib/utils";

interface ActivityHistoryProps {
  history: MockActivityHistoryItem[];
  className?: string;
}

export function ActivityHistory({ history, className }: ActivityHistoryProps) {
  return (
    <div
      className={cn(
        "p-5 rounded-2xl border border-line bg-surface shadow-2xs space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-line pb-2.5">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-brand-600" />
          <h2 className="text-sm font-semibold text-text">
            Activity History ({history.length})
          </h2>
        </div>
        <span className="text-xs text-text-muted">Read-only audit trail</span>
      </div>

      {/* Chronological Timeline */}
      <div className="relative pl-4 space-y-4 before:absolute before:left-1.75 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
        {history.map((item, index) => (
          <div key={item.id || index} className="relative flex items-start gap-3">
            {/* Timeline bullet icon */}
            <span className="absolute -left-4 mt-0.5 w-3.5 h-3.5 rounded-full bg-surface border-2 border-primary flex items-center justify-center">
              <span className="w-1 h-1 rounded-full bg-primary" />
            </span>

            <div className="space-y-0.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-text">{item.action}</span>
                <span className="text-xs text-text-subtle flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{item.date}</span>
                </span>
              </div>

              {item.actor && (
                <p className="text-xs text-text-muted">
                  By: <span className="font-medium text-text-muted">{item.actor}</span>
                </p>
              )}

              {item.details && (
                <p className="text-xs text-text-muted italic">
                  {item.details}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ActivityHistory;
