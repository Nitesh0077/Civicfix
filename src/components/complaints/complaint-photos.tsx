"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Image as ImageIcon, X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComplaintPhotosProps {
  photos: string[];
  complaintTitle?: string;
  className?: string;
}

export function ComplaintPhotos({
  photos,
  complaintTitle = "Complaint",
  className,
}: ComplaintPhotosProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const isOpen = lightboxIndex !== null;
  const currentPhoto = isOpen ? photos[lightboxIndex] : null;

  const handleNext = useCallback(() => {
    if (lightboxIndex !== null && photos.length > 1) {
      setLightboxIndex((lightboxIndex + 1) % photos.length);
    }
  }, [lightboxIndex, photos.length]);

  const handlePrev = useCallback(() => {
    if (lightboxIndex !== null && photos.length > 1) {
      setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length);
    }
  }, [lightboxIndex, photos.length]);

  const handleClose = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose, handleNext, handlePrev]);

  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-2xs space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between pb-2 border-b border-line">
        <h2 className="text-sm sm:text-base font-bold text-text tracking-tight flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-brand-600" />
          <span>Photos</span>
          <span className="text-xs text-text-muted font-normal">
            ({photos.length})
          </span>
        </h2>
        {photos.length > 0 && (
          <span className="text-xs text-text-subtle">
            Click to expand
          </span>
        )}
      </div>

      {photos.length === 0 ? (
        <div className="p-6 rounded-xl bg-surface-muted/70 border border-line text-center text-xs text-text-muted">
          No photos attached to this report.
        </div>
      ) : (
        /* Image Grid (Desktop) / Horizontal Scroll (Mobile) */
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {photos.map((url, idx) => (
            <button
              key={url + idx}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative h-28 sm:h-36 rounded-xl overflow-hidden bg-surface-muted border border-line hover:border-primary transition-[transform,colors] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label={`Open photo ${idx + 1} of ${photos.length}`}
            >
              <Image
                src={url}
                alt={`Photo ${idx + 1} of ${complaintTitle}`}
                width={300}
                height={200}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
                unoptimized
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg frosted-panel text-text shadow-xs">
                  <Maximize2 className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {isOpen && currentPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image Preview Lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-2xs p-4 animate-hero-fade"
          onClick={handleClose}
        >
          {/* Lightbox Container */}
          <div
            className="relative max-w-4xl max-h-[90vh] w-full flex flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Toolbar */}
            <div className="w-full flex items-center justify-between text-white pb-3 px-2">
              <span className="text-xs font-mono">
                {lightboxIndex! + 1} / {photos.length}
              </span>

              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Close image lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Preview Image */}
            <div className="relative w-full max-h-[75vh] flex items-center justify-center overflow-hidden rounded-xl bg-black/40">
              <Image
                src={currentPhoto}
                alt={`Expanded preview ${lightboxIndex! + 1}`}
                width={1200}
                height={800}
                className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-2xl"
                loading="lazy"
                unoptimized
              />
            </div>

            {/* Navigation Controls (If multiple photos) */}
            {photos.length > 1 && (
              <div className="flex items-center justify-center gap-4 pt-3 text-white">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
