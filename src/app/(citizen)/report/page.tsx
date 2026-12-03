"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ReportHeader } from "@/components/report/report-header";
import { ReportStepper } from "@/components/shared/report-stepper";
import { CategoryGrid } from "@/components/report/category-grid";
import { ReportNavigation } from "@/components/report/report-navigation";
import { ReportStepTransition } from "@/components/report/report-step-transition";
import { REPORT_CATEGORIES } from "@/lib/constants/categories.constants";
import { useReportState } from "@/state/report-state";

export default function ReportCategoryPage() {
  const router = useRouter();
  const { category, setCategory } = useReportState();

  useEffect(() => {
    const url = new URL(window.location.href);
    const requested = url.searchParams.get("category");
    if (REPORT_CATEGORIES.some((item) => item.id === requested) && requested) {
      setCategory(requested);
      url.searchParams.delete("category");
      window.history.replaceState(window.history.state, "", url.pathname + url.search);
    }
  }, [setCategory]);

  const handleNext = () => {
    if (category) {
      router.push("/report/location");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
      {/* 1. Header with CivicFix text branding and Dashboard back link */}
      <header>
        <ReportHeader />
      </header>

      {/* 2. Minimal 4-step progress indicator */}
      <section aria-label="Complaint Progress">
        <ReportStepper currentStep={1} />
      </section>

      {/* 3. Category selection grid */}
      <section aria-label="Category Selection">
        <ReportStepTransition>
          <div className="p-5 sm:p-7 rounded-2xl bg-surface border border-line shadow-2xs space-y-6 sm:space-y-8">
            <CategoryGrid
              categories={REPORT_CATEGORIES}
              selectedCategory={category}
              onSelectCategory={setCategory}
            />

            {/* 4. Bottom Navigation */}
            <ReportNavigation
              canProceed={Boolean(category)}
              onNext={handleNext}
              showBack={false}
              nextLabel="Continue to Location"
              disabledHint="Select a category above to continue"
            />
          </div>
        </ReportStepTransition>
      </section>
    </div>
  );
}
