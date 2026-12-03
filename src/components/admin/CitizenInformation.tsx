"use client";

import React from "react";
import { User, Mail, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface CitizenInformationProps {
  name?: string;
  email?: string;
  phone?: string;
  className?: string;
}

export function CitizenInformation({
  name = "Verified Citizen",
  email = "Not provided",
  className,
}: CitizenInformationProps) {
  return (
    <div
      className={cn(
        "p-4 rounded-2xl border border-line bg-surface shadow-2xs space-y-3",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-line pb-2.5">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-text">
            Reported By
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
          <ShieldCheck className="w-3 h-3 text-primary" />
          <span>Verified Citizen</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <span className="text-text-muted text-xs font-medium block">
            Full Name
          </span>
          <p className="font-semibold text-text mt-0.5">{name}</p>
        </div>

        <div>
          <span className="text-text-muted text-xs font-medium block">
            Email Address
          </span>
          <div className="flex items-center gap-1.5 mt-0.5 text-text font-medium">
            <Mail className="w-3.5 h-3.5 text-text-subtle" />
            <span>{email}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CitizenInformation;
