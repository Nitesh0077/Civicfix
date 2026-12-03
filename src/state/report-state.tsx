"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Check } from "lucide-react";
import type { LocationState } from "@/types/location";
import { cn } from "@/lib/utils";

export type ComplaintSeverity = "low" | "medium" | "high";

export interface ReportLocationState extends LocationState {
  landmark?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface ReportPhoto {
  id: string;
  url: string;
  name: string;
  size: string;
  sizeBytes: number;
}

export interface ReportIssueState {
  category: string;
  location: ReportLocationState | null;
  photos: ReportPhoto[];
  description: string;
  severity: ComplaintSeverity;
  additionalInformation?: string;
  aiCategory?: string;
  aiConfidence?: number;
  suggestedDepartment?: string;
}

const STORAGE_KEY = "civicfix_report_draft";

const INITIAL_REPORT_STATE: ReportIssueState = {
  category: "",
  location: null,
  photos: [],
  description: "",
  severity: "medium",
  additionalInformation: "",
  aiCategory: undefined,
  aiConfidence: undefined,
  suggestedDepartment: undefined,
};

export interface ReportStateContextType {
  state: ReportIssueState;
  category: string;
  isDraftSaved: boolean;
  draftSaveFailed: boolean;
  lastSaved: Date | null;
  setCategory: (categoryId: string) => void;
  updateState: (updates: Partial<ReportIssueState>) => void;
  addPhoto: (photo: ReportPhoto) => void;
  removePhoto: (id: string) => void;
  setPhotos: (photos: ReportPhoto[]) => void;
  resetReport: () => void;
}

const ReportStateContext = createContext<ReportStateContextType | undefined>(undefined);

export function ReportStateProvider({ children }: { children: React.ReactNode }) {
  const [draftSaveFailed, setDraftSaveFailed] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [state, setState] = useState<ReportIssueState>(INITIAL_REPORT_STATE);

  // Hydrate client draft asynchronously after mount to avoid SSR hydration mismatch
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === "object") {
            setState({
              ...INITIAL_REPORT_STATE,
              ...parsed,
              photos: Array.isArray(parsed.photos) ? parsed.photos : [],
            });
          }
        }
      } catch {
        // Ignore JSON parsing errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const persistState = useCallback((next: ReportIssueState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setDraftSaveFailed(false);
      setLastSaved(new Date());
    } catch {
      setDraftSaveFailed(true);
      setLastSaved(null);
    }
  }, []);

  const setCategory = useCallback((categoryId: string) => {
    setState((prev) => {
      const next = { ...prev, category: categoryId };
      persistState(next);
      return next;
    });
  }, [persistState]);

  const updateState = useCallback((updates: Partial<ReportIssueState>) => {
    setState((prev) => {
      const next = { ...prev, ...updates };
      persistState(next);
      return next;
    });
  }, [persistState]);

  const addPhoto = useCallback((photo: ReportPhoto) => {
    setState((prev) => {
      if (prev.photos.length >= 3) return prev;
      const next = {
        ...prev,
        photos: [...prev.photos, photo],
      };
      persistState(next);
      return next;
    });
  }, [persistState]);

  const removePhoto = useCallback((id: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        photos: prev.photos.filter((p) => p.id !== id),
      };
      persistState(next);
      return next;
    });
  }, [persistState]);

  const setPhotos = useCallback((photos: ReportPhoto[]) => {
    setState((prev) => {
      const next = {
        ...prev,
        photos: photos.slice(0, 3),
      };
      persistState(next);
      return next;
    });
  }, [persistState]);

  const resetReport = useCallback(() => {
    setState(INITIAL_REPORT_STATE);
    setDraftSaveFailed(false);
    setLastSaved(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const hasContent =
    Boolean(state.category) ||
    Boolean(state.location) ||
    state.photos.length > 0 ||
    Boolean((state.description || "").trim());
  const isDraftSaved = hasContent && !draftSaveFailed;

  return (
    <ReportStateContext.Provider
      value={{
        state,
        category: state.category,
        isDraftSaved,
        draftSaveFailed,
        lastSaved,
        setCategory,
        updateState,
        addPhoto,
        removePhoto,
        setPhotos,
        resetReport,
      }}
    >
      {children}
    </ReportStateContext.Provider>
  );
}

export function useReportState() {
  const context = useContext(ReportStateContext);
  if (!context) {
    throw new Error("useReportState must be used within a ReportStateProvider");
  }
  return context;
}

export function DraftSavedBadge({ className }: { className?: string }) {
  const { isDraftSaved, draftSaveFailed } = useReportState();
  if (draftSaveFailed) {
    return <span role="status" className="text-sm text-status-urgent-fg">Draft could not be saved. Keep this tab open.</span>;
  }
  if (!isDraftSaved) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary animate-fade-in select-none",
        className
      )}
      title="Your progress is automatically saved on this device"
    >
      <Check className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
      <span>Draft saved</span>
    </span>
  );
}
