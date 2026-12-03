"use client";

import React from "react";
import { Plus, Minus, RotateCcw, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onFitAll?: () => void;
  canZoomIn?: boolean;
  canZoomOut?: boolean;
  className?: string;
}

export function MapControls({
  onZoomIn,
  onZoomOut,
  onResetView,
  onFitAll,
  canZoomIn = true,
  canZoomOut = true,
  className,
}: MapControlsProps) {
  return (
    <div
      role="toolbar"
      aria-label="Map navigation controls"
      className={cn(
        "frosted-panel glass-overlay flex flex-col rounded-xl overflow-hidden border border-line divide-y divide-line/70",
        className
      )}
    >
      <button
        type="button"
        onClick={onZoomIn}
        disabled={!canZoomIn}
        aria-label="Zoom in"
        title="Zoom In"
        className="w-11 h-11 flex items-center justify-center text-text hover:bg-surface-muted disabled:opacity-40 transition-colors cursor-pointer"
      >
        <Plus className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={onZoomOut}
        disabled={!canZoomOut}
        aria-label="Zoom out"
        title="Zoom Out"
        className="w-11 h-11 flex items-center justify-center text-text hover:bg-surface-muted disabled:opacity-40 transition-colors cursor-pointer"
      >
        <Minus className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={onResetView}
        aria-label="Reset map view"
        title="Reset View"
        className="w-11 h-11 flex items-center justify-center text-text hover:bg-surface-muted transition-colors cursor-pointer"
      >
        <RotateCcw className="w-4 h-4 text-text-muted" />
      </button>

      {onFitAll && (
        <button
          type="button"
          onClick={onFitAll}
          aria-label="Fit all points"
          title="Fit All Points"
          className="w-11 h-11 flex items-center justify-center text-text hover:bg-surface-muted transition-colors cursor-pointer"
        >
          <Maximize2 className="w-4 h-4 text-text-muted" />
        </button>
      )}
    </div>
  );
}

export default MapControls;
