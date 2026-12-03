"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { FileQuestion, ArrowLeft, Loader2 } from "lucide-react";

import { ComplaintReviewHeader } from "@/components/admin/ComplaintReviewHeader";
import { ComplaintOverview } from "@/components/admin/ComplaintOverview";
import { CitizenInformation } from "@/components/admin/CitizenInformation";
import { ComplaintDescription } from "@/components/admin/ComplaintDescription";
import { ComplaintEvidence } from "@/components/admin/ComplaintEvidence";
import { ComplaintLocation } from "@/components/admin/ComplaintLocation";
import { AdminActionPanel } from "@/components/admin/AdminActionPanel";
import { ActivityHistory } from "@/components/admin/ActivityHistory";
import { UnsavedChangesModal } from "@/components/admin/UnsavedChangesModal";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton, CardSkeleton } from "@/components/ui/skeleton";

import { mapDbComplaintToUi } from "@/lib/complaints-adapter";
import { formatRelativeTime } from "@/lib/date";
import {
  useAdminComplaint,
  useComplaintNotes,
  useCreateComplaintNote,
  useComplaintActivity,
  useUpdateAdminComplaint,
} from "@/services/admin.service";

export default function AdminComplaintReviewDetailPage() {
  const params = useParams();
  const router = useRouter();
  const filters = useSearchParams().toString();
  const queueHref = "/admin/complaints" + (filters ? "?" + filters : "");
  const rawId = (params?.id as string) || "";

  const [showUnsavedModal, setShowUnsavedModal] = useState(false);

  // Queries
  const { data: detailData, isLoading: isDetailLoading, refetch: refetchDetail } =
    useAdminComplaint(rawId);
  const { data: realNotes = [], refetch: refetchNotes } = useComplaintNotes(rawId);
  const { data: realActivity = [], refetch: refetchActivity } = useComplaintActivity(rawId);

  // Mutations
  const updateComplaint = useUpdateAdminComplaint(rawId);
  const createNote = useCreateComplaintNote(rawId);

  const uiComplaint = useMemo(() => {
    if (!detailData?.complaint) return null;
    return mapDbComplaintToUi(detailData.complaint);
  }, [detailData]);

  // Baseline derived from latest loaded complaint data
  const baseline = useMemo(
    () => ({
      status: uiComplaint?.status || "pending",
      department: uiComplaint?.department || "Roads",
      priority: uiComplaint?.priority || "medium",
    }),
    [uiComplaint]
  );

  // User draft overrides (reset cleanly on save or discard)
  const [draftOverrides, setDraftOverrides] = useState<{
    status?: string;
    department?: string;
    priority?: string;
  }>({});
  const status = draftOverrides.status ?? baseline.status;
  const department = draftOverrides.department ?? baseline.department;
  const priority = draftOverrides.priority ?? baseline.priority;
  const setStatus = (val: string) => setDraftOverrides((prev) => ({ ...prev, status: val }));
  const setDepartment = (val: string) => setDraftOverrides((prev) => ({ ...prev, department: val }));
  const setPriority = (val: string) => setDraftOverrides((prev) => ({ ...prev, priority: val }));
  const [internalNoteText, setInternalNoteText] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Dirty state tracking
  const isDirty = useMemo(() => {
    return (
      status !== baseline.status ||
      department !== baseline.department ||
      priority !== baseline.priority ||
      internalNoteText.trim().length > 0
    );
  }, [status, department, priority, internalNoteText, baseline]);

  // Back handler with safety prompt
  const handleBack = (event: React.MouseEvent) => {
    event.preventDefault();
    if (isDirty) {
      setShowUnsavedModal(true);
    } else {
      router.push(queueHref);
    }
  };

  // Reset form to baseline
  const handleReset = () => {
    setDraftOverrides({});
    setInternalNoteText("");
    toast.info("Changes discarded.");
  };

  // Save changes
  const handleSave = async () => {
    setIsSaving(true);
    try {
      // 1. Update complaint status / department / priority
      const updates: Record<string, string> = {};
      if (status !== baseline.status) updates.status = status;
      if (department !== baseline.department) updates.department = department;
      if (priority !== baseline.priority) updates.priority = priority;

      if (Object.keys(updates).length > 0) {
        await updateComplaint.mutateAsync(updates);
      }

      // 2. Submit internal note if provided
      if (internalNoteText.trim()) {
        await createNote.mutateAsync(internalNoteText.trim());
        setInternalNoteText("");
      }

      setDraftOverrides({});

      await Promise.all([refetchDetail(), refetchNotes(), refetchActivity()]);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  // Formatted notes with real relative time
  const formattedNotes = useMemo(() => {
    return realNotes.map((n) => ({
      id: n.id,
      author: n.author,
      text: n.text,
      createdAt: formatRelativeTime(n.createdAt),
    }));
  }, [realNotes]);

  // Formatted activity history with real actor names and timestamps
  const formattedActivity = useMemo(() => {
    if (realActivity.length > 0) {
      return realActivity.map((a) => ({
        id: a.id,
        action: a.action,
        date: formatRelativeTime(a.createdAt),
        actor: a.actor,
        details: a.description,
      }));
    }

    if (detailData?.activity && detailData.activity.length > 0) {
      return detailData.activity.map((a) => {
        const raw = a as unknown as {
          id: string;
          action: string;
          description?: string;
          createdAt?: string;
          created_at?: string;
          actor?: string;
          profiles?: { name?: string | null } | null;
        };
        const timestamp = raw.createdAt || raw.created_at || "";
        return {
          id: raw.id,
          action: raw.action,
          date: timestamp ? formatRelativeTime(timestamp) : "Recently",
          actor: raw.actor || raw.profiles?.name || "Admin Officer",
          details: raw.description || "",
        };
      });
    }

    return [];
  }, [realActivity, detailData]);

  if (isDetailLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (!uiComplaint) {
    return (
      <div className="flex items-center justify-center p-4 sm:p-8">
        <EmptyState
          icon={FileQuestion}
          title="Complaint not found"
          description={`The complaint with ID "${rawId}" does not exist in the database.`}
          action={{
            label: "Back to Complaints",
            href: "/admin/complaints",
            icon: ArrowLeft,
          }}
          className="max-w-md w-full"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <ComplaintReviewHeader
        id={uiComplaint.id}
        status={status}
        backHref={queueHref}
        onBackClick={handleBack}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Overview, Citizen, Description, Evidence, Location, Real History */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <ComplaintOverview
            complaint={uiComplaint}
            department={department}
            priority={priority}
          />

          <CitizenInformation
            name={uiComplaint.reportedBy?.name || "Citizen"}
            email={uiComplaint.reportedBy?.email || ""}
          />

          <ComplaintDescription
            description={uiComplaint.description}
            additionalNotes={uiComplaint.additionalNotes}
          />

          <ComplaintEvidence
            photos={uiComplaint.photos}
            title={uiComplaint.title || uiComplaint.issue}
            category={uiComplaint.category}
          />

          <ComplaintLocation
            address={uiComplaint.fullAddress || uiComplaint.location}
            location={uiComplaint.location}
            coordinates={uiComplaint.coordinates}
          />

          {/* Real Activity History */}
          <ActivityHistory history={formattedActivity} />
        </div>

        {/* RIGHT COLUMN: Sticky Administrative Action Panel */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6 space-y-6">
          <AdminActionPanel
            status={status}
            department={department}
            priority={priority}
            originalSeverity={uiComplaint.severity}
            internalNote={internalNoteText}
            existingNotes={formattedNotes}
            isDirty={isDirty}
            isSaving={isSaving}
            onStatusChange={setStatus}
            onDepartmentChange={setDepartment}
            onPriorityChange={setPriority}
            onInternalNoteChange={setInternalNoteText}
            onSave={handleSave}
            onReset={handleReset}
          />
        </div>
      </div>

      <UnsavedChangesModal
        isOpen={showUnsavedModal}
        onStay={() => setShowUnsavedModal(false)}
        onLeave={() => {
          setShowUnsavedModal(false);
          router.push(queueHref);
        }}
      />
    </div>
  );
}
