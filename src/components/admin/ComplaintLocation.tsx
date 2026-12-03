"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Navigation, Compass, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComplaintLocationProps {
  address: string;
  location: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  className?: string;
}

export function ComplaintLocation({
  address,
  location,
  coordinates,
  className,
}: ComplaintLocationProps) {
  const displayAddress = address || location || "Main Road, Near City Center, Pilani";
  const latStr = coordinates?.lat?.toFixed(4) || "28.3639";
  const lngStr = coordinates?.lng?.toFixed(4) || "75.6025";

  return (
    <div
      className={cn(
        "p-5 rounded-2xl border border-line bg-surface shadow-2xs space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-line pb-2.5">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-brand-600" />
          <h2 className="text-sm font-semibold text-text">
            Issue Location
          </h2>
        </div>
        <Link
          href={`/admin/map?lat=${latStr}&lng=${lngStr}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
        >
          <span>Open Full Map</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      {/* Address & Coordinates Info */}
      <div className="space-y-2">
        <div className="flex items-start gap-2.5 text-xs text-text">
          <Navigation className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm leading-snug">{displayAddress}</p>
            <p className="text-xs text-text-muted mt-0.5">{location}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-muted border border-slate-200 text-text-muted font-mono text-xs">
            <Compass className="w-3.5 h-3.5 text-text-subtle" />
            <span>Lat: {latStr}° N</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-muted border border-slate-200 text-text-muted font-mono text-xs">
            <Compass className="w-3.5 h-3.5 text-text-subtle" />
            <span>Lng: {lngStr}° E</span>
          </div>
        </div>
      </div>

      {/* Mock Map Preview */}
      <div className="relative h-48 w-full rounded-xl overflow-hidden border border-line bg-[#eef2f6]">
        {/* Stylized vector map background */}
        <svg
          className="absolute inset-0 w-full h-full object-cover"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 400 200"
          preserveAspectRatio="none"
        >
          <rect width="400" height="200" fill="#E2E8F0" />
          {/* Green zones / parks */}
          <path d="M 0,20 Q 80,40 140,10 L 160,80 Q 70,70 0,60 Z" fill="#DCFCE7" opacity="0.8" />
          <path d="M 280,110 Q 340,90 400,120 L 400,190 Q 320,180 270,160 Z" fill="#DCFCE7" opacity="0.8" />
          {/* Waterway */}
          <path
            d="M 0,160 C 100,140 220,190 400,150 L 400,175 C 220,215 100,165 0,185 Z"
            fill="#BAE6FD"
            opacity="0.85"
          />
          {/* Main roads */}
          <line x1="0" y1="95" x2="400" y2="105" stroke="#FFFFFF" strokeWidth="8" />
          <line x1="0" y1="95" x2="400" y2="105" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="6,4" />
          <line x1="200" y1="0" x2="200" y2="200" stroke="#FFFFFF" strokeWidth="8" />
          <line x1="200" y1="0" x2="200" y2="200" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="6,4" />
          {/* Secondary streets */}
          <line x1="80" y1="0" x2="120" y2="200" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="300" y1="0" x2="280" y2="200" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="0" y1="40" x2="400" y2="35" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="0" y1="150" x2="400" y2="155" stroke="#FFFFFF" strokeWidth="4" />
        </svg>

        {/* Center Target Pin with pulse */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
          <span className="relative flex h-6 w-6">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-60" />
            <span className="relative inline-flex rounded-full h-6 w-6 bg-rose-600 border-2 border-white shadow-lg items-center justify-center text-white">
              <MapPin className="w-3.5 h-3.5 fill-current" />
            </span>
          </span>
          <div className="mt-1 px-2 py-0.5 rounded bg-slate-900/85 text-white text-xs font-semibold whitespace-nowrap shadow-md backdrop-blur-xs">
            {location}
          </div>
        </div>

        {/* Map Watermark / Scale */}
        <div className="absolute bottom-2 right-2 text-xs text-text-muted bg-surface/85 px-1.5 py-0.5 rounded border border-line">
          CivicFix Geographic Preview
        </div>
      </div>
    </div>
  );
}

export default ComplaintLocation;
