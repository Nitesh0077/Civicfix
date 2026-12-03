import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ReportPreview } from "./report-preview";
import { Button } from "@/components/ui/button";

export function LandingHero() {
  return (
    <section id="landing-hero" aria-labelledby="landing-heading" className="landing-hero mt-5 md:mt-8 mx-auto w-[92%] max-w-7xl overflow-hidden rounded-3xl md:grid md:grid-cols-[1.13fr_1fr]">
      <div className="emerald-panel flex flex-col items-start justify-center px-6 py-10 sm:p-10 lg:min-h-[465px] lg:p-14">
        <h1 id="landing-heading" className="text-[clamp(2.75rem,10vw,4.5rem)] font-bold md:text-[clamp(3rem,5.7vw,5.5rem)]">
          Your street.<br />Your say.
        </h1>
        <p className="my-6 max-w-[36ch] text-base leading-relaxed text-white sm:text-lg">
          Spot a broken light or a pothole? Tell your city where it is and follow the repair.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Button asChild variant="accent" size="lg" className="min-h-12 rounded-full">
            <Link href="/report">Report an issue <ArrowRight aria-hidden="true" /></Link>
          </Button>
          <Link href="/complaints" className="py-3 text-sm font-semibold text-white underline">Track my reports</Link>
        </div>
        <p className="mt-4 text-sm text-white">Sign in to report an issue and keep track of updates.</p>
      </div>
      <ReportPreview />
    </section>
  );
}
export default LandingHero;
