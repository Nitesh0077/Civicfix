"use client";

import Link from "next/link";
import { CivicLogo } from "@/components/shared/civic-logo";

export function LandingFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-card border-t border-border pt-12 pb-28 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 3-Column Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12 pb-12 border-b border-border">
          {/* Column 1: Name and mission */}
          <div className="md:col-span-5 space-y-4">
            <CivicLogo href="/" />
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              Report neighborhood issues, share the details that matter, and follow updates from your city team in one place.
            </p>

          </div>

          {/* Column 2: Citizen Services */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="micro-label !text-foreground font-semibold">
              Citizen Services
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/report" className="inline-flex min-h-10 items-center hover:text-foreground transition-colors">
                  Report an Issue
                </Link>
              </li>
              <li>
                <Link href="/complaints" className="hover:text-foreground transition-colors">
                  Track My Complaints
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-foreground transition-colors">
                  Live Community Map
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-foreground transition-colors">
                  Citizen Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Administration & Support */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="micro-label !text-foreground font-semibold">
              Administration &amp; Support
            </h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link href="/admin/login" className="hover:text-foreground transition-colors">
                  Municipal Control Room
                </Link>
              </li>
              <li>
                <Link href="/help" className="hover:text-foreground transition-colors">
                  Help &amp; Documentation
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Attribution */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {currentYear} CivicFix. Public Citizen Service Portal.</p>
          <div className="flex items-center gap-6">
            <Link href="/help#privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
            <Link href="/help#terms" className="hover:text-foreground transition-colors">Terms of Service</Link>
            <Link href="/map" className="hover:text-foreground transition-colors">Community map</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default LandingFooter;
