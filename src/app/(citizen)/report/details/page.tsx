"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { CivicLogo } from "@/components/shared/civic-logo";
import { ReportHeader } from "@/components/report/report-header";
import { ReportStepper } from "@/components/shared/report-stepper";
import { IssueDescription } from "@/components/report/issue-description";
import { SeveritySelector } from "@/components/report/severity-selector";
import { ReportSummary } from "@/components/report/report-summary";
import { ReportNavigation } from "@/components/report/report-navigation";
import { ReportSuccess } from "@/components/report/report-success";
import { ReportStepTransition } from "@/components/report/report-step-transition";
import { AIClassifierCard } from "@/components/report/AIClassifierCard";
import { DuplicateWarningModal } from "@/components/report/DuplicateWarningModal";
import { useReportState, ComplaintSeverity } from "@/state/report-state";
import type { AIClassificationOutput } from "@/lib/ai/classifyComplaint";
import type { DuplicateCheckOutput } from "@/lib/ai/checkDuplicate";

export default function ReportDetailsPage() {
  const { state, updateState, resetReport } = useReportState();

  const [description, setDescription] = useState(state.description || "");
  const [severity, setSeverity] = useState<ComplaintSeverity>(
    state.severity || "medium"
  );
  const [additionalInfo, setAdditionalInfo] = useState(
    state.additionalInformation || ""
  );

  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedComplaintId, setSubmittedComplaintId] = useState<string | null>(
    null
  );
  const [duplicateWarning, setDuplicateWarning] = useState<DuplicateCheckOutput | null>(null);

  // Sync inputs back to shared report state
  useEffect(() => {
    updateState({
      description,
      severity,
      additionalInformation: additionalInfo,
    });
  }, [description, severity, additionalInfo, updateState]);

  // Handle applying AI category to the report
  const handleApplyAICategory = (category: string, aiResult: AIClassificationOutput) => {
    updateState({
      category,
      aiCategory: aiResult.category,
      aiConfidence: aiResult.confidence,
      suggestedDepartment: aiResult.suggestedDepartment,
    });
  };

  const executeSubmission = async (duplicateOf?: string | null) => {
    setIsSubmitting(true);
    try {
      const lat =
        state.location?.latitude ??
        state.location?.coordinates?.lat ??
        null;
      const lng =
        state.location?.longitude ??
        state.location?.coordinates?.lng ??
        null;

      if (lat === null || lng === null) {
        setValidationError("Please select the location of the issue.");
        setIsSubmitting(false);
        return;
      }

      const photoUrl = state.photos[0]?.url || null;

      const payload = {
        description: description.trim(),
        category: state.category || "other",
        latitude: lat,
        longitude: lng,
        address: state.location?.address || null,
        image_url: photoUrl,
        images: state.photos.map((p) => p.url),
        severity: state.severity || "medium",
        additionalInformation: additionalInfo.trim() || null,
        duplicate_of: duplicateOf || null,
      };

      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok || json.success === false) {
        const rawErr = json.error;
        const errorMsg =
          (typeof rawErr === "object" && rawErr !== null ? rawErr.message : rawErr) ||
          json.message ||
          "Failed to submit complaint. Please check your inputs and try again.";
        throw new Error(String(errorMsg));
      }

      const complaintData = json.data || json.complaint;
      if (!complaintData?.id) {
        const rawErr = json.error;
        const errText = typeof rawErr === "object" && rawErr !== null ? rawErr.message : rawErr;
        throw new Error(
          errText || "Submission failed: No ticket ID returned from server."
        );
      }

      setSubmittedComplaintId(complaintData.id);
      setDuplicateWarning(null);
      resetReport();
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : "An error occurred while submitting. Please try again.";
      setValidationError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (forceSubmit = false) => {
    setValidationError(null);

    const effectiveCategory = state.category;

    // 1. Validation checks
    const lat =
      state.location?.latitude ??
      state.location?.coordinates?.lat ??
      null;
    const lng =
      state.location?.longitude ??
      state.location?.coordinates?.lng ??
      null;

    if (lat === null || lng === null) {
      setValidationError("Please select the location of the issue.");
      return;
    }

    if (!description.trim()) {
      setValidationError("Please describe the issue before submitting.");
      return;
    }

    if (!severity) {
      setValidationError("Please select an urgency level.");
      return;
    }

    // 2. Duplicate Detection Check (unless forced by "Submit Anyway")
    if (!forceSubmit) {
      try {
        const dupRes = await fetch("/api/ai/check-duplicate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            description,
            category: effectiveCategory,
            latitude: lat,
            longitude: lng,
            address: state.location?.address || "",
          }),
        });

        if (dupRes.ok) {
          const dupJson = await dupRes.json();
          const dupResult: DuplicateCheckOutput = dupJson.data || dupJson;
          if (dupResult.isDuplicate && dupResult.existingComplaintId) {
            setDuplicateWarning(dupResult);
            return;
          }
        }
      } catch {
        // Continue if duplicate check fails
      }
    }

    // 3. Complete Submission
    await executeSubmission(duplicateWarning?.existingComplaintId);
  };

  // If already successfully submitted, show success state
  if (submittedComplaintId) {
    return (
      <div className="text-text">
        <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-hero-fade">
          <header className="flex items-center justify-between pb-3 border-b border-line">
            <CivicLogo href="/dashboard" />
          </header>

          <ReportSuccess complaintId={submittedComplaintId} />
        </div>
      </div>
    );
  }

  return (
    <div className="text-text">
      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-hero-fade">
        <ReportHeader title="Review and send" description="Describe what you saw and check your report before sending it." />

        {/* Stepper with Step 4 active */}
        <section aria-label="Workflow Stepper">
          <ReportStepper currentStep={4} />
        </section>

        {/* Validation Error Banner */}
        {validationError && (
          <div
            role="alert"
            className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm animate-hero-fade"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span className="flex-1">{validationError}</span>
            {validationError.includes("photo") && (
              <Link
                href="/report/photo"
                className="text-xs font-semibold text-red-800 underline hover:no-underline"
              >
                Go to Photos →
              </Link>
            )}
            {validationError.includes("location") && (
              <Link
                href="/report/location"
                className="text-xs font-semibold text-red-800 underline hover:no-underline"
              >
                Go to Location →
              </Link>
            )}
            {validationError.includes("category") && (
              <Link
                href="/report"
                className="text-xs font-semibold text-red-800 underline hover:no-underline"
              >
                Go to Category →
              </Link>
            )}
          </div>
        )}

        {/* Main Content Area: Responsive Layout (2-col on desktop, stacked on mobile) */}
        <section aria-label="Report Details Form">
          <ReportStepTransition>
            <div className="p-5 sm:p-7 rounded-2xl bg-surface border border-line shadow-2xs space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                {/* LEFT: Details Form Fields (7 cols on desktop) */}
                <div className="lg:col-span-7 space-y-6">
                  {/* 1. Main Issue Description */}
                  <IssueDescription
                    description={description}
                    onChangeDescription={(val) => {
                      setDescription(val);
                      if (validationError) setValidationError(null);
                    }}
                    additionalInfo={additionalInfo}
                    onChangeAdditionalInfo={setAdditionalInfo}
                    error={
                      validationError && !description.trim()
                        ? "Description is required"
                        : undefined
                    }
                  />

                  {/* 1.5. AI Complaint Classification Assistant */}
                  <AIClassifierCard
                    description={description}
                    currentCategory={state.category}
                    onApplyCategory={handleApplyAICategory}
                    onApplySeverity={(sev) => setSeverity(sev)}
                  />

                  {/* 2. Urgency / Severity Selector */}
                  <SeveritySelector
                    severity={severity}
                    onChangeSeverity={(sev) => {
                      setSeverity(sev);
                      if (validationError) setValidationError(null);
                    }}
                  />
                </div>

                {/* RIGHT: Complaint Summary Review (5 cols on desktop) */}
                <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
                  <ReportSummary state={state} severity={severity} />
                </div>
              </div>

              {/* Bottom Navigation & Submit CTA */}
              <ReportNavigation
                canProceed={Boolean(
                  description.trim().length >= 10 &&
                  (state.location?.latitude != null || state.location?.coordinates?.lat != null) &&
                  !isSubmitting
                )}
                onNext={() => handleSubmit(false)}
                backHref="/report/photo"
                nextLabel="Submit Report"
                isLoading={isSubmitting}
                loadingLabel="Submitting..."
                showArrow={false}
                disabledHint={
                  state.location?.latitude == null && state.location?.coordinates?.lat == null
                    ? "Please select a location in the location step"
                    : !description.trim()
                    ? "Please enter a description"
                    : description.trim().length < 10
                    ? "Description must be at least 10 characters"
                    : undefined
                }
              />
            </div>
          </ReportStepTransition>
        </section>
      </div>

      {/* AI Duplicate Detection Warning Modal */}
      {duplicateWarning && duplicateWarning.existingComplaintId && (
        <DuplicateWarningModal
          isOpen={Boolean(duplicateWarning)}
          matchedComplaint={{
            id: duplicateWarning.existingComplaintId,
            title: duplicateWarning.matchedTitle || "Previously Reported Issue",
            description: duplicateWarning.matchedTitle || "Existing complaint",
            location: state.location?.address || "Nearby location",
            distanceMeters: duplicateWarning.distanceMeters,
          }}
          similarityPercentage={Math.round((duplicateWarning.similarity || 0) * 100)}
          reason={duplicateWarning.reason}
          onClose={() => setDuplicateWarning(null)}
          onSubmitAnyway={() => handleSubmit(true)}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
}
