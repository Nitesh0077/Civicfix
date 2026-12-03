"use client";

import React from "react";
import dynamic from "next/dynamic";
import { MapIssue } from "@/types/location";
import { Loader2 } from "lucide-react";

const RealCommunityMap = dynamic(() => import("./RealCommunityMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] sm:h-[480px] lg:h-[600px] rounded-2xl border border-line bg-surface-muted flex flex-col items-center justify-center gap-3 text-slate-500 shadow-2xs">
      <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      <span className="text-sm font-semibold text-text">Loading Community Map...</span>
      <span className="text-xs text-text-muted">Fetching OpenStreetMap tiles and issue markers</span>
    </div>
  ),
});

interface CommunityMapProps {
  issues: MapIssue[];
  selectedIssue: MapIssue | null;
  onSelectIssue: (issue: MapIssue | null) => void;
  onClearFilters?: () => void;
  className?: string;
}

export function CommunityMap(props: CommunityMapProps) {
  return <RealCommunityMap {...props} />;
}
