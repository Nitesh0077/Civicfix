import Link from "next/link";
import { Camera, MapPin, Bell } from "lucide-react";

const steps = [
  { icon: MapPin, title: "Mark the spot", description: "Choose the issue category and pinpoint its location so the city team knows where to look." },
  { icon: Camera, title: "Tell us what happened", description: "Add a clear description and an optional photo. Submit your report and keep its reference." },
  { icon: Bell, title: "Follow the updates", description: "Open My reports to check the current status and read updates as your report progresses." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-heading" className="scroll-mt-28 border-y border-line bg-surface py-12 sm:py-16">
      <div className="mx-auto grid w-[92%] max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <h2 id="how-it-works-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">A clear path from<br className="hidden sm:block" /> report to update.</h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-text-muted">You bring the local knowledge. CivicFix keeps the location, details, and progress together in one report.</p>
          <div className="mt-8 border-t border-line pt-6">
            <h3 className="text-lg font-semibold">What happens after you submit?</h3>
            <p className="mt-3 max-w-md text-base leading-relaxed text-text-muted">Your report starts as pending. Check its timeline for review, work in progress, and resolution updates. Progress depends on the issue and the team handling it.</p>
            <Link href="/complaints" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">View my reports</Link>
          </div>
        </div>
        <ol className="divide-y divide-line">
          {steps.map(({ icon: Icon, title, description }, index) => (
            <li key={title} className="flex gap-4 py-6 first:pt-0 last:pb-0 sm:gap-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground">{index + 1}</span>
              <div>
                <h3 className="flex items-center gap-2 text-xl font-semibold">{title}<Icon className="size-5 shrink-0 text-primary" aria-hidden="true" /></h3>
                <p className="mt-2 max-w-lg text-base leading-relaxed text-text-muted">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
export default HowItWorks;
