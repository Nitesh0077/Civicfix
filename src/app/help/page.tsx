import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LandingNavbar } from "@/components/landing/navbar";
import { LandingFooter } from "@/components/landing/footer";

const topics = [
  { title: "Report a neighborhood issue", text: "Choose a category, mark the location, and describe what needs fixing.", href: "/report" },
  { title: "Track a report", text: "Find a report you submitted and see its current status.", href: "/complaints" },
  { title: "Explore the community map", text: "Check whether someone has already reported an issue nearby.", href: "/map" },
  { title: "Contact CivicFix", text: "Get in touch about account access or a question about the service.", href: "/contact" },
];

export default function HelpPage() {
  return (
    <>
      <LandingNavbar />
      <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <h1 className="heading-2 text-primary">How can we help?</h1>
        <div className="mt-8 divide-y divide-line rounded-2xl border border-line bg-surface px-5 sm:px-8">
          {topics.map(({ title, text, href }) => (
            <Link key={href} href={href} className="flex items-center justify-between gap-5 py-5 hover:text-primary">
              <div><h2 className="text-lg font-semibold">{title}</h2><p className="mt-1 text-sm text-text-muted">{text}</p></div>
              <ArrowRight className="size-5 shrink-0 text-primary" />
            </Link>
          ))}
        </div>

        <section id="privacy" className="mt-10 rounded-2xl border border-line bg-surface p-5 sm:p-8 space-y-2 scroll-mt-24">
          <h2 className="text-lg font-semibold text-foreground">Privacy Policy</h2>
          <p className="text-sm text-text-muted leading-relaxed">
            CivicFix collects only the account details, location coordinates, descriptions, and evidence photos needed to triage and resolve municipal service requests. Public map views expose only generalized issue locations and status history, never private account contact details.
          </p>
        </section>

        <section id="terms" className="mt-6 rounded-2xl border border-line bg-surface p-5 sm:p-8 space-y-2 scroll-mt-24">
          <h2 className="text-lg font-semibold text-foreground">Terms of Service</h2>
          <p className="text-sm text-text-muted leading-relaxed">
            Use CivicFix for genuine neighborhood maintenance and infrastructure issues. Do not submit emergencies requiring immediate police, fire, or medical dispatch, and ensure uploaded photographs contain only public-scene evidence.
          </p>
        </section>
      </main>
      <LandingFooter />
    </>
  );
}
