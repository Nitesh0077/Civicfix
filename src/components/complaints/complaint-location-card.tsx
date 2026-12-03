"use client";

import React from "react";
import dynamic from "next/dynamic";
import { MapPin, Loader2 } from "lucide-react";
import { MockComplaint } from "@/types/complaint.types";
import { cn } from "@/lib/utils";

const RealMiniMap = dynamic(() => import("./RealMiniMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-44 sm:h-52 rounded-xl bg-muted border border-line flex flex-col items-center justify-center gap-2 text-muted-foreground">
      <Loader2 className="w-5 h-5 animate-spin text-primary" />
      <span className="text-xs font-medium">Loading map...</span>
    </div>
  ),
});

interface ComplaintLocationCardProps {
  complaint: MockComplaint;
  className?: string;
}

export function ComplaintLocationCard({
  complaint,
  className,
}: ComplaintLocationCardProps) {
  const address = complaint.fullAddress || complaint.location;
  const lat = complaint.coordinates?.lat;
  const lng = complaint.coordinates?.lng;
  const hasCoordinates = typeof lat === "number" && Number.isFinite(lat) &&
    typeof lng === "number" && Number.isFinite(lng);

  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-2xs space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between pb-2 border-b border-line">
        <h2 className="text-sm sm:text-base font-bold text-text tracking-tight flex items-center gap-2">
          <MapPin className="w-4 h-4 text-brand-600" />
          <span>Location</span>
        </h2>
        <span className="text-xs font-mono text-text-subtle">
          {hasCoordinates ? `${lat.toFixed(4)}, ${lng.toFixed(4)}` : "No coordinates saved"}
        </span>
      </div>

      <div className="space-y-3">
        {/* Address Details */}
        <div className="space-y-1">
          <p className="text-sm font-semibold text-text leading-snug">
            {address}
          </p>
          {complaint.additionalNotes && (
            <p className="text-xs text-text-muted">
              <span className="font-medium text-foreground">Landmark:</span>{" "}
              {complaint.additionalNotes}
            </p>
          )}
        </div>

        {/* Real Interactive Leaflet Mini Map */}
        {hasCoordinates ? <RealMiniMap
          latitude={lat}
          longitude={lng}
          address={address}
        /> : <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">A map location was not saved for this report.</p>}
      </div>
    </div>
  );
}
