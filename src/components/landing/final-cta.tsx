"use client";

import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";

export function FinalCta() {

  return (
    <section id="landing-final-cta" className="py-12 sm:py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl border border-border bg-brand-100 p-8 sm:p-12 text-center shadow-none">
          <div className="max-w-xl mx-auto space-y-4">

            <h2 className="heading-4 sm:heading-3 font-bold tracking-tight text-foreground text-balance">
              Spot something broken on your street?
            </h2>

            <p className="text-base text-muted-foreground leading-relaxed max-w-md mx-auto text-pretty">
              Add a location and a few details so the city team can find it.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Button asChild variant="accent" className="h-11 px-6 font-semibold gap-2">
                  <Link href="/report">Report an issue
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>

              <Button asChild variant="outline" className="h-11 px-5 font-semibold gap-2 frosted-panel hover:bg-surface/90">
                  <Link href="/map"><MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>View community map</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinalCta;
