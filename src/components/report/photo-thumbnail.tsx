"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { Plus, Trash2 } from "lucide-react";
import { ReportPhoto } from "@/state/report-state";
import { cn } from "@/lib/utils";

interface PhotoThumbnailListProps {
  photos: ReportPhoto[];
  activePhotoId: string;
  onSelectPhoto: (id: string) => void;
  onRemovePhoto: (id: string) => void;
  onAddFiles: (files: File[]) => void;
  maxPhotos?: number;
  className?: string;
}

export function PhotoThumbnailList({
  photos,
  activePhotoId,
  onSelectPhoto,
  onRemovePhoto,
  onAddFiles,
  maxPhotos = 3,
  className,
}: PhotoThumbnailListProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const remainingSlots = Math.max(0, maxPhotos - photos.length);
  const isMaxReached = photos.length >= maxPhotos;

  const handleAddClick = () => {
    if (!isMaxReached) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Hidden file input for adding more photos */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={remainingSlots > 1}
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Add another photo"
      />

      <div className="flex items-center justify-between text-xs text-text-muted">
        <span className="font-semibold text-text">
          Uploaded Photos ({photos.length}/{maxPhotos})
        </span>
        <span>
          {isMaxReached
            ? "Maximum photos reached"
            : `You can add ${remainingSlots} more`}
        </span>
      </div>

      {/* Grid of thumbnails */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {photos.map((photo, index) => {
          const isPrimary = index === 0;
          const isActive = photo.id === activePhotoId;
          const slotLabel = isPrimary ? "Primary photo" : "Additional photo";

          return (
            <div
              key={photo.id}
              onClick={() => onSelectPhoto(photo.id)}
              className={cn(
                "group relative flex items-center gap-3 p-2.5 rounded-xl border transition-[transform,colors] duration-200 cursor-pointer bg-surface",
                isActive
                  ? "border-brand-600 ring-2 ring-brand-100 shadow-2xs"
                  : "border-line hover:border-slate-300 hover:shadow-2xs"
              )}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectPhoto(photo.id);
                }
              }}
              aria-label={`Select ${slotLabel}: ${photo.name}`}
            >
              {/* Thumbnail image */}
              <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-muted shrink-0 border border-border">
                <Image
                  src={photo.url}
                  alt={photo.name}
                  width={100}
                  height={100}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  unoptimized
                />
              </div>

              {/* Details */}
              <div className="min-w-0 flex-1 pr-6">
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "text-xs font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded",
                      isPrimary
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {isPrimary ? "Primary" : `Photo ${index + 1}`}
                  </span>
                </div>
                <p className="text-xs font-medium text-text truncate mt-1">
                  {photo.name}
                </p>
                <p className="text-xs text-text-subtle">{photo.size}</p>
              </div>

              {/* Quick Remove Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemovePhoto(photo.id);
                }}
                className="absolute top-2 right-2 p-1 rounded-md text-muted-foreground hover:text-rose-600 hover:bg-rose-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                aria-label={`Remove ${photo.name}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}

        {/* "+ Add another photo" card */}
        {!isMaxReached ? (
          <button
            type="button"
            onClick={handleAddClick}
            className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 text-muted-foreground hover:text-primary transition-[transform,colors] duration-200 cursor-pointer min-h-[70px] text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add another photo</span>
          </button>
        ) : (
          <div className="hidden sm:flex items-center justify-center p-3 rounded-xl border border-border bg-muted/40 text-xs text-muted-foreground text-center min-h-[70px]">
            Max 3 photos added
          </div>
        )}
      </div>
    </div>
  );
}
