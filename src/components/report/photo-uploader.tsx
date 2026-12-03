"use client";

import React, { useRef, useState, useCallback } from "react";
import { Camera, UploadCloud, AlertCircle, RefreshCw, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface UploadProgressItem {
  id: string;
  name: string;
  progress: number;
  error?: string;
  file?: File;
}

interface PhotoUploaderProps {
  onFilesSelected: (files: File[]) => void;
  maxFilesRemaining: number;
  uploadingFiles?: UploadProgressItem[];
  onRetryUpload?: (item: UploadProgressItem) => void;
  onCancelUpload?: (id: string) => void;
  errorMessage?: string | null;
  onClearError?: () => void;
  className?: string;
}

export function PhotoUploader({
  onFilesSelected,
  maxFilesRemaining,
  uploadingFiles = [],
  onRetryUpload,
  onCancelUpload,
  errorMessage,
  onClearError,
  className,
}: PhotoUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = Array.from(e.target.files);
      onFilesSelected(selected);
      e.target.value = "";
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      onClearError?.();

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const dropped = Array.from(e.dataTransfer.files);
        onFilesSelected(dropped);
      }
    },
    [onFilesSelected, onClearError]
  );

  const triggerUpload = () => {
    onClearError?.();
    fileInputRef.current?.click();
  };

  const triggerCamera = () => {
    onClearError?.();
    cameraInputRef.current?.click();
  };

  return (
    <div className={cn("w-full space-y-4", className)}>
      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={maxFilesRemaining > 1}
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload photo from device"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Take photo with camera"
      />

      {/* Constraints Banner Upfront */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-muted border border-border text-xs">
        <span className="font-semibold text-foreground">Upload limits:</span>
        <span className="text-muted-foreground font-mono text-xs">
          Max 3 photos • Up to 10 MB each • JPEG, PNG, or WebP
        </span>
      </div>

      {/* Main Upload Dropzone Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "w-full rounded-xl border-2 border-dashed transition-colors duration-300 p-8 sm:p-10 text-center flex flex-col items-center justify-center bg-card shadow-none",
          isDragOver
            ? "border-primary bg-primary/5"
            : "border-border hover:border-foreground/30 hover:bg-muted/20"
        )}
      >
        <div className="w-11 h-11 rounded-lg bg-muted text-foreground border border-border flex items-center justify-center mb-3">
          <UploadCloud className="w-5 h-5 stroke-[2]" />
        </div>

        <h3 className="text-sm sm:text-base font-semibold text-foreground mb-1">
          Drag and drop your photos here
        </h3>
        <p className="text-xs text-muted-foreground max-w-sm mb-5 leading-relaxed">
          Attach clear images of the pothole, waste, or broken infrastructure to help field teams locate it quickly.
        </p>

        {/* Dual Actions: Browse Files & Take Photo */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={triggerUpload}
            disabled={maxFilesRemaining <= 0}
            className="h-9 px-4 rounded-lg text-xs font-semibold bg-accent hover:bg-accent/90 text-accent-foreground shadow-none transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Browse Files</span>
          </button>

          <button
            type="button"
            onClick={triggerCamera}
            disabled={maxFilesRemaining <= 0}
            className="h-9 px-4 rounded-lg text-xs font-medium bg-card border border-border text-foreground hover:bg-muted transition-colors inline-flex items-center gap-2 cursor-pointer shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Camera className="w-3.5 h-3.5 text-foreground" />
            <span>Take Photo</span>
          </button>
        </div>

        {maxFilesRemaining <= 0 && (
          <p className="mt-3 font-mono text-xs text-amber-600 dark:text-amber-400 font-medium">
            Maximum photos reached (3/3). Remove a photo below to add another.
          </p>
        )}
      </div>

      {/* Per-File Upload Progress Bars */}
      {uploadingFiles.length > 0 && (
        <div className="space-y-2.5 pt-1">
          {uploadingFiles.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-lg border border-border bg-card flex flex-col gap-2 shadow-none"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground truncate max-w-[200px] sm:max-w-none">
                  {item.name}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {item.error ? (
                    <span className="text-destructive font-semibold text-xs flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Failed
                    </span>
                  ) : (
                    <span className="text-muted-foreground font-mono text-xs">
                      {Math.round(item.progress)}%
                    </span>
                  )}

                  {item.error && onRetryUpload && (
                    <button
                      type="button"
                      onClick={() => onRetryUpload(item)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-destructive/10 text-destructive hover:bg-destructive/20 text-xs font-medium border border-destructive/20 transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Retry</span>
                    </button>
                  )}

                  {onCancelUpload && (
                    <button
                      type="button"
                      onClick={() => onCancelUpload(item.id)}
                      className="p-1 text-muted-foreground hover:text-foreground rounded-md"
                      aria-label="Cancel upload"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-200",
                    item.error ? "bg-destructive" : "bg-primary"
                  )}
                  style={{ width: `${item.error ? 100 : item.progress}%` }}
                />
              </div>

              {item.error && (
                <p className="text-xs text-destructive leading-tight">
                  {item.error}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Validation Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2.5 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs animate-fade-in"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="flex-1 font-medium">{errorMessage}</span>
          {onClearError && (
            <button
              type="button"
              onClick={onClearError}
              className="p-1 text-destructive/70 hover:text-destructive"
              aria-label="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default PhotoUploader;
