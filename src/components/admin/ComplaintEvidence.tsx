"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Camera, X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComplaintEvidenceProps {
  photos: string[];
  title?: string;
  category?: string;
  className?: string;
}

export function ComplaintEvidence({
  photos = [],
  title = "Evidence Photo",
  className,
}: ComplaintEvidenceProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const displayPhotos = photos;

  // Handle keyboard events for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev !== null ? (prev > 0 ? prev - 1 : displayPhotos.length - 1) : null
        );
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev !== null ? (prev < displayPhotos.length - 1 ? prev + 1 : 0) : null
        );
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxIndex, displayPhotos.length]);

  return (
    <div
      className={cn(
        "p-5 rounded-2xl border border-line bg-surface shadow-2xs space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-line pb-2.5">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-text">
            Evidence Photos ({displayPhotos.length})
          </h2>
        </div>
        {displayPhotos.length > 0 && (
          <span className="text-xs text-text-muted">
            Click image to inspect in full view
          </span>
        )}
      </div>

      {/* Empty state vs Grid gallery */}
      {displayPhotos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center text-xs text-muted-foreground">
          No photographic evidence attached to this report.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {displayPhotos.map((src, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setLightboxIndex(index)}
              aria-label={`View photo ${index + 1} in full resolution`}
              className="group relative aspect-4/3 rounded-xl overflow-hidden border border-line bg-muted focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer shadow-2xs"
            >
              <Image
                src={src}
                alt={`${title} - Photo ${index + 1}`}
                width={400}
                height={300}
                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                loading="lazy"
                unoptimized
              />
              {/* Hover overlay with zoom icon */}
              <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="p-2 rounded-full frosted-panel text-foreground shadow-md">
                  <ZoomIn className="w-4 h-4" />
                </span>
              </div>
              {/* Photo number badge */}
              <span className="absolute bottom-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-md bg-black/60 text-white backdrop-blur-xs">
                Photo {index + 1}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image Lightbox Viewer"
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300"
        >
          {/* Backdrop close area */}
          <div
            className="absolute inset-0"
            onClick={() => setLightboxIndex(null)}
          />

          {/* Close button */}
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close image lightbox"
            className="absolute top-4 right-4 z-50 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Counter in header */}
          <div className="absolute top-5 left-5 z-50 text-xs font-semibold text-white/80 bg-black/50 px-3 py-1 rounded-full border border-white/10">
            Photo {lightboxIndex + 1} of {displayPhotos.length}
          </div>

          {/* Previous Button */}
          {displayPhotos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((prev) =>
                  prev !== null
                    ? prev > 0
                      ? prev - 1
                      : displayPhotos.length - 1
                    : null
                );
              }}
              aria-label="Previous image"
              className="absolute left-4 z-50 p-3 rounded-full bg-black/50 hover:bg-black/80 text-white border border-white/10 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {/* Main Image Container */}
          <div
            className="relative max-w-4xl max-h-[85vh] w-full flex items-center justify-center z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={displayPhotos[lightboxIndex]}
              alt={`${title} - Photo ${lightboxIndex + 1}`}
              width={1200}
              height={900}
              className="max-h-[80vh] max-w-full rounded-xl object-contain shadow-2xl border border-white/10"
              loading="lazy"
              unoptimized
            />
          </div>

          {/* Next Button */}
          {displayPhotos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((prev) =>
                  prev !== null
                    ? prev < displayPhotos.length - 1
                      ? prev + 1
                      : 0
                    : null
                );
              }}
              aria-label="Next image"
              className="absolute right-4 z-50 p-3 rounded-full bg-black/50 hover:bg-black/80 text-white border border-white/10 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ComplaintEvidence;
