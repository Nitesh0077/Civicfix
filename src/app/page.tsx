import type { Metadata } from "next";
import { LandingNavbar } from "@/components/landing/navbar";
import { LandingHero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { CommonIssues } from "@/components/landing/common-issues";
import { FaqSection } from "@/components/landing/faq-section";
import { FinalCta } from "@/components/landing/final-cta";
import { LandingFooter } from "@/components/landing/footer";
import { MobileReportCta } from "@/components/landing/mobile-report-cta";

export const metadata: Metadata = {
  title: "CivicFix — Report Issues. Build a Better City.",
  description:
    "Report potholes, broken streetlights, and other neighborhood issues. Add a location, share details, and follow your report progress with CivicFix.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground antialiased selection:bg-muted selection:text-foreground">

      <LandingNavbar />

      <main id="main-content" className="flex-1">
        <LandingHero />

        <CommonIssues />

        <HowItWorks />

        <FaqSection />

        <FinalCta />
      </main>

      <LandingFooter />
      <MobileReportCta />
    </div>
  );
}
