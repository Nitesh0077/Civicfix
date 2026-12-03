"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

export function MobileReportCta() {
  const [visible, setVisible] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const hero = document.getElementById("landing-hero");
    const finalCta = document.getElementById("landing-final-cta");
    if (!hero || !finalCta) return;

    const observer = new IntersectionObserver(() => {
      setVisible(
        hero.getBoundingClientRect().bottom <= 0 &&
        finalCta.getBoundingClientRect().top > window.innerHeight
      );
    });
    observer.observe(hero);
    observer.observe(finalCta);
    return () => observer.disconnect();
  }, []);

  if (!visible || user?.role === "admin") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
      <Button asChild variant="accent" className="w-full min-h-12">
        <Link href="/report">Report an issue</Link>
      </Button>
    </div>
  );
}
