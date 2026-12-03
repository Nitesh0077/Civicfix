"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { ReportHeader } from "@/components/report/report-header";
import { ReportStepper } from "@/components/shared/report-stepper";
import { LocationPicker } from "@/components/maps/LocationPicker";
import { ReportNavigation } from "@/components/report/report-navigation";
import { ReportStepTransition } from "@/components/report/report-step-transition";
import { useReportState } from "@/state/report-state";
import type { LocationState } from "@/types/location";
import { toast } from "sonner";

export default function ReportLocationPage() {
  const router = useRouter();
  const { state, updateState } = useReportState();

  const [location, setLocation] = useState<LocationState>(() => {
    return {
      latitude:
        state.location?.latitude ??
        state.location?.coordinates?.lat ??
        null,
      longitude:
        state.location?.longitude ??
        state.location?.coordinates?.lng ??
        null,
      address: state.location?.address ?? null,
    };
  });

  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync to shared state whenever location updates
  const handleLocationChange = (newLoc: LocationState) => {
    setLocation(newLoc);
    if (newLoc.latitude !== null && newLoc.longitude !== null) {
      setValidationError(null);
      updateState({
        location: {
          latitude: newLoc.latitude,
          longitude: newLoc.longitude,
          address: newLoc.address,
          coordinates: {
            lat: newLoc.latitude,
            lng: newLoc.longitude,
          },
        },
      });
    } else {
      updateState({ location: null });
    }
  };

  const hasLocation = location.latitude !== null && location.longitude !== null;

  const handleNext = () => {
    if (!hasLocation) {
      const msg = "Please select the location of the issue.";
      setValidationError(msg);
      toast.error(msg);
      return;
    }
    router.push("/report/photo");
  };

  return (
    <div className="text-text">
      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 animate-hero-fade">
        <ReportHeader title="Where is the issue?" description="Search for an address or place the pin where the team should go." />

        {/* Stepper with Step 2 active */}
        <section aria-label="Workflow Stepper">
          <ReportStepper currentStep={2} />
        </section>

        {/* Main Location Workflow Area */}
        <section aria-label="Location Selection">
          <ReportStepTransition>
            <div className="p-5 sm:p-7 rounded-2xl bg-surface border border-line shadow-2xs space-y-6">
              {/* Validation Error Banner */}
              {validationError && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm animate-hero-fade"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                  <span className="flex-1 font-medium">{validationError}</span>
                </div>
              )}

              {/* Reusable Leaflet Location Picker */}
              <LocationPicker
                value={location}
                onChange={handleLocationChange}
              />

              {/* Bottom Navigation */}
              <ReportNavigation
                canProceed={hasLocation}
                onNext={handleNext}
                backHref="/report"
                disabledHint="Select or search an issue location to proceed"
              />
            </div>
          </ReportStepTransition>
        </section>
      </div>
    </div>
  );
}
