"use client";

import React from "react";
import Link from "next/link";
import { MapPin, ExternalLink, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { AnalyticsProblemArea } from "@/types/analytics.types";
import { cn } from "@/lib/utils";

interface ProblemAreasProps {
  areas: AnalyticsProblemArea[];
  className?: string;
}

export function ProblemAreas({ areas, className }: ProblemAreasProps) {
  return (
    <div
      className={cn(
        "p-5 rounded-2xl border border-line bg-surface shadow-2xs space-y-4",
        className
      )}
    >
      <div className="space-y-0.5 border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-brand-600" />
          <h2 className="text-sm font-bold text-text tracking-tight">
            Problem Areas
          </h2>
        </div>
        <p className="text-xs text-text-muted">
          Geographic municipal zones with dense defect concentration
        </p>
      </div>

      {/* Hotspots List */}
      <div className="space-y-2.5">
        {areas.map((area, index) => {
          return (
            <div
              key={area.name}
              className="p-3 rounded-xl border border-line bg-surface-muted/50 hover:bg-surface-muted flex items-center justify-between gap-3 text-xs transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 h-6 rounded-full bg-muted border border-line text-text font-bold text-xs flex items-center justify-center shrink-0">
                  {index + 1}
                </span>

                <div className="min-w-0">
                  <h4 className="font-bold text-text truncate">
                    {area.name}
                  </h4>
                  <p className="text-xs text-text-muted truncate">
                    Primary: {area.primaryCategory}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <span className="font-bold text-sm text-text block leading-tight">
                    {area.count}
                  </span>
                  <span className="text-xs text-text-muted">complaints</span>
                </div>

                <Link
                  href={`/admin/map?search=${encodeURIComponent(area.name)}`}
                  className="h-7 px-2.5 text-xs font-semibold rounded-lg bg-surface border border-line text-text hover:bg-brand-600 hover:text-white hover:border-brand-600 transition-colors inline-flex items-center gap-1 shadow-2xs cursor-pointer"
                >
                  <span>View on Map</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ProblemAreas;
