"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Tag } from "lucide-react";
import { toast } from "sonner";
import { ReportHeader } from "@/components/report/report-header";
import { ReportStepper } from "@/components/shared/report-stepper";
import { PhotoUploader, UploadProgressItem } from "@/components/report/photo-uploader";
import { PhotoPreview } from "@/components/report/photo-preview";
import { PhotoThumbnailList } from "@/components/report/photo-thumbnail";
import { ReportNavigation } from "@/components/report/report-navigation";
import { ReportStepTransition } from "@/components/report/report-step-transition";
import { useReportState, ReportPhoto } from "@/state/report-state";
import { REPORT_CATEGORIES } from "@/lib/constants/categories.constants";
import { uploadComplaintImage, validateComplaintImage } from "@/lib/supabase/storage";
import { compressImage } from "@/lib/image-compression";

const MAX_PHOTOS = 3;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ReportPhotoPage() {
  const router = useRouter();
  const { state, addPhoto, removePhoto } = useReportState();

  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [uploadingFiles, setUploadingFiles] = useState<UploadProgressItem[]>([]);

  // Derive active photo
  const activePhoto = useMemo(() => {
    if (selectedPhotoId) {
      const found = state.photos.find((p) => p.id === selectedPhotoId);
      if (found) return found;
    }
    return state.photos[0] || null;
  }, [state.photos, selectedPhotoId]);

  // Clean up object URLs on component unmount
  useEffect(() => {
    return () => {
      state.photos.forEach((photo) => {
        if (photo.url.startsWith("blob:")) {
          try {
            URL.revokeObjectURL(photo.url);
          } catch {
            // Ignore revocation error
          }
        }
      });
    };
  }, [state.photos]);

  const uploadSingleFile = useCallback(
    async (file: File) => {
      const tempId = `upload_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      
      setUploadingFiles((prev) => [
        ...prev,
        { id: tempId, name: file.name, progress: 15, file },
      ]);

      try {
        // 1. Client-side image compression
        const compressed = await compressImage(file);
        
        setUploadingFiles((prev) =>
          prev.map((item) => (item.id === tempId ? { ...item, progress: 45 } : item))
        );

        // 2. Upload to storage
        const { url, error } = await uploadComplaintImage(compressed);
        if (!url || error) throw new Error("Photo upload failed");

        setUploadingFiles((prev) =>
          prev.map((item) => (item.id === tempId ? { ...item, progress: 100 } : item))
        );

        const newPhoto: ReportPhoto = {
          id: `photo_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          url,
          name: file.name,
          size: formatFileSize(compressed.size),
          sizeBytes: compressed.size,
        };

        addPhoto(newPhoto);
        setSelectedPhotoId(newPhoto.id);

        // Remove from uploading list after brief success tick
        setTimeout(() => {
          setUploadingFiles((prev) => prev.filter((item) => item.id !== tempId));
        }, 500);
      } catch (err) {
        setUploadingFiles((prev) =>
          prev.map((item) =>
            item.id === tempId
              ? { ...item, error: "Upload failed. Please check your connection and retry." }
              : item
          )
        );
      }
    },
    [addPhoto]
  );

  const validateAndProcessFiles = useCallback(
    async (files: File[]) => {
      setValidationError(null);

      if (state.photos.length >= MAX_PHOTOS) {
        setValidationError(`Maximum ${MAX_PHOTOS} photos allowed.`);
        return;
      }

      const availableSlots = MAX_PHOTOS - state.photos.length;
      const filesToProcess = files.slice(0, availableSlots);

      for (const file of filesToProcess) {
        const validation = validateComplaintImage(file);
        if (!validation.isValid) {
          setValidationError(validation.error || "Invalid file format or size.");
          return;
        }
      }

      for (const file of filesToProcess) {
        await uploadSingleFile(file);
      }
    },
    [state.photos.length, uploadSingleFile]
  );

  const handleRetryUpload = (item: UploadProgressItem) => {
    if (item.file) {
      setUploadingFiles((prev) => prev.filter((p) => p.id !== item.id));
      uploadSingleFile(item.file);
    }
  };

  const handleCancelUpload = (id: string) => {
    setUploadingFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRemovePhoto = useCallback(
    (id: string) => {
      const targetPhoto = state.photos.find((p) => p.id === id);
      if (!targetPhoto) return;

      removePhoto(id);
      setSelectedPhotoId((prev) => (prev === id ? null : prev));
      setValidationError(null);

      // Show Undo Toast
      toast("Photo removed", {
        description: targetPhoto.name,
        action: {
          label: "Undo",
          onClick: () => {
            addPhoto(targetPhoto);
            setSelectedPhotoId(targetPhoto.id);
          },
        },
      });
    },
    [state.photos, removePhoto, addPhoto]
  );

  const activeIndex = useMemo(() => {
    if (!activePhoto) return 0;
    return state.photos.findIndex((p) => p.id === activePhoto.id);
  }, [state.photos, activePhoto]);

  const handleNext = () => {
    router.push("/report/details");
  };

  const selectedCategoryObj = REPORT_CATEGORIES.find(
    (c) => c.id === state.category
  );

  return (
    <div className="text-text">
      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-hero-fade">
        <ReportHeader title="Add photos" description="A photo can help the team find the problem. You can also continue without one." />

        {/* Stepper with Step 3 active */}
        <section aria-label="Workflow Stepper">
          <ReportStepper currentStep={3} />
        </section>

        {/* Context Summary Bar */}
        {(state.category || state.location) && (
          <div className="flex flex-wrap items-center gap-2.5 px-3.5 py-2 rounded-xl bg-surface border border-line text-xs text-text-muted shadow-2xs">
            <span className="font-semibold text-text">Selected so far:</span>
            {state.category && (
              <span className="inline-flex items-center gap-1 bg-surface-muted px-2 py-0.5 rounded-md border border-line text-text font-medium">
                <Tag className="w-3 h-3 text-brand-600" />
                {selectedCategoryObj?.name || state.category}
              </span>
            )}
            {(state.location?.address ||
              (typeof state.location?.latitude === "number" &&
                typeof state.location?.longitude === "number")) && (
              <span className="inline-flex items-center gap-1 bg-surface-muted px-2 py-0.5 rounded-md border border-line text-text font-medium truncate max-w-[280px] sm:max-w-none">
                <MapPin className="w-3 h-3 text-brand-600 shrink-0" />
                <span className="truncate">
                  {state.location.address ||
                    `${state.location.latitude?.toFixed(4)}, ${state.location.longitude?.toFixed(4)}`}
                </span>
              </span>
            )}
          </div>
        )}

        {/* Main Photo Upload & Preview Section */}
        <section aria-label="Photo Upload Section">
          <ReportStepTransition>
            <div className="p-5 sm:p-7 rounded-2xl bg-surface border border-line shadow-2xs space-y-6">
              {/* Uploader Zone with Limits and Progress */}
              <PhotoUploader
                onFilesSelected={validateAndProcessFiles}
                maxFilesRemaining={MAX_PHOTOS - state.photos.length}
                uploadingFiles={uploadingFiles}
                onRetryUpload={handleRetryUpload}
                onCancelUpload={handleCancelUpload}
                errorMessage={validationError}
                onClearError={() => setValidationError(null)}
              />

              {/* Thumbnails of already attached photos */}
              {state.photos.length > 0 && (
                <div className="space-y-4 pt-3 border-t border-line">
                  <PhotoThumbnailList
                    photos={state.photos}
                    activePhotoId={activePhoto?.id || ""}
                    onSelectPhoto={setSelectedPhotoId}
                    onRemovePhoto={handleRemovePhoto}
                    onAddFiles={validateAndProcessFiles}
                    maxPhotos={MAX_PHOTOS}
                  />

                  {/* Active Photo Full Preview */}
                  {activePhoto && (
                    <PhotoPreview
                      photo={activePhoto}
                      isPrimary={activeIndex === 0}
                      onRemove={handleRemovePhoto}
                    />
                  )}
                </div>
              )}

              {/* Bottom Navigation */}
              <ReportNavigation
                canProceed={!uploadingFiles.some((item) => !item.error && item.progress < 100)}
                disabledHint="Please wait while your photo uploads."
                onNext={handleNext}
                backHref="/report/location"
                nextLabel={state.photos.length > 0 ? "Continue to details" : "Continue without photos"}
              />
            </div>
          </ReportStepTransition>
        </section>
      </div>
    </div>
  );
}
