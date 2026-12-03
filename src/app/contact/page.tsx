import Link from "next/link";
import { LandingNavbar } from "@/components/landing/navbar";
import { LandingFooter } from "@/components/landing/footer";
import { Mail, ArrowLeft } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-muted">
      <LandingNavbar />
      <main id="main-content" className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
        <div className="glass-card p-8 sm:p-12 rounded-2xl border border-line space-y-6">
          <div className="w-12 h-12 mx-auto rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Mail className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">
            Contact CivicFix
          </h1>
          <p className="text-sm sm:text-base text-text-muted max-w-md mx-auto">
            Have questions, feedback, or municipal department partnership inquiries?
            Reach out to our civic coordination team.
          </p>
          <div className="pt-2 text-sm font-medium text-text">
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-primary underline">
              <a href="mailto:support@civicfix.gov">support@civicfix.gov</a>
              <a href="mailto:support@civicfix.org">support@civicfix.org</a>
            </div>
          </div>
          <div className="pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-surface border border-line text-sm font-medium text-text hover:bg-surface-muted transition-colors shadow-2xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
