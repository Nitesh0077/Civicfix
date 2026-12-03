"use client";

import React from "react";
import Image from "next/image";
import { Trash2, CheckCircle2 } from "lucide-react";
import { ReportPhoto } from "@/state/report-state";
import { cn } from "@/lib/utils";

interface PhotoPreviewProps {
  photo: ReportPhoto;
  isPrimary?: boolean;
  label?: string;
  onRemove: (id: string) => void;
  className?: string;
}

export function PhotoPreview({
  photo,
  isPrimary = true,
  label,
  onRemove,
  className,
}: PhotoPreviewProps) {
  const displayLabel = label || (isPrimary ? "Primary photo" : "Additional photo");

  return (
    <div
      className={cn(
        "w-full rounded-2xl bg-surface border border-line shadow-2xs overflow-hidden transition-[transform,colors] duration-200 animate-hero-fade",
        className
      )}
    >
      {/* Visual Image Preview Area */}
      <div className="relative w-full h-56 sm:h-72 bg-slate-900/5 flex items-center justify-center overflow-hidden border-b border-line">
        {/* Badge in top left */}
        <div className="absolute top-3 left-3 z-10">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-xs backdrop-blur-xs",
              isPrimary
                ? "bg-surface/95 text-brand-600 border border-brand-500/20"
                : "bg-surface/95 text-text border border-line"
            )}
          >
            {isPrimary && <CheckCircle2 className="w-3.5 h-3.5 text-brand-600" />}
            <span>{displayLabel}</span>
          </span>
        </div>

        {/* Image preview rendering */}
        {/* We use standard img with object-cover/contain so local blob/object URLs display smoothly */}
        <Image
          src={photo.url}
          alt={`Preview of issue photo: ${photo.name}`}
          width={800}
          height={600}
          className="w-full h-full object-contain sm:object-cover"
          loading="lazy"
          unoptimized
        />
      </div>

      {/* Info & Remove action bar */}
      <div className="p-4 sm:p-5 flex items-center justify-between gap-3 bg-surface">
        <div className="min-w-0 flex-1">
          <p
            className="text-sm font-semibold text-text truncate"
            title={photo.name}
          >
            {photo.name}
          </p>
          <p className="text-xs text-text-muted mt-0.5">{photo.size}</p>
        </div>

        {/* Remove button */}
        <button
          type="button"
          onClick={() => onRemove(photo.id)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 active:bg-red-100 border border-transparent hover:border-red-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          aria-label={`Remove photo ${photo.name}`}
        >
          <Trash2 className="w-4 h-4" />
          <span>Remove</span>
        </button>
      </div>
    </div>
  );
}
