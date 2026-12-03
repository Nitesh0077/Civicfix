"use client";

import React from "react";
import Link from "next/link";
import { PlusCircle, MapPin } from "lucide-react";

interface WelcomeSectionProps {
  userName: string;
}

export function WelcomeSection({ userName }: WelcomeSectionProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-2xl emerald-panel p-6 sm:p-8">
      <div>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-white tracking-tight">
          Welcome, <span className="text-white capitalize">{userName}</span>
        </h1>
        <p className="text-sm text-white mt-1">
          Follow your reports or flag something that needs attention.
        </p>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
        <Link
          href="/map"
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-border bg-card hover:bg-muted min-h-11 text-sm font-medium text-foreground transition-colors shadow-none"
        >
          <MapPin className="w-3.5 h-3.5 text-primary" />
          <span>Community map</span>
        </Link>

        <Link
          href="/report"
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-accent hover:bg-accent/90 text-accent-foreground min-h-11 text-sm font-semibold shadow-none transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Report an issue</span>
        </Link>
      </div>
    </div>
  );
}

export default WelcomeSection;
