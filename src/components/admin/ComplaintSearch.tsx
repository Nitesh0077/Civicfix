"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComplaintSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function ComplaintSearch({
  value,
  onChange,
  placeholder = "Search by complaint ID, issue, location...",
  className,
}: ComplaintSearchProps) {
  return (
    <div className={cn("relative flex-1 min-w-[240px]", className)}>
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full h-10 pl-10 pr-9 text-sm rounded-xl border border-line bg-surface text-text placeholder:text-text-subtle hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 shadow-2xs"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search input"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-text-subtle hover:text-text hover:bg-slate-100 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export default ComplaintSearch;
