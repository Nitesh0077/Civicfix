import Link from "next/link";
import { ArrowLeft, Home, FileQuestion, PlusCircle } from "lucide-react";
import { CivicLogo } from "@/components/shared/civic-logo";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-foreground antialiased">
      {/* Top Bar */}
      <header className="w-full px-4 sm:px-8 py-3.5 border-b border-border bg-card flex items-center justify-between">
        <CivicLogo href="/" />

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Dashboard</span>
        </Link>
      </header>

      {/* Main 404 Centerpiece */}
      <main id="main-content" className="flex-1 flex items-center justify-center p-4 sm:p-6 animate-fade-in">
        <div className="glass-card w-full max-w-md p-6 sm:p-8 rounded-2xl border border-border text-center space-y-5">
          <div className="w-12 h-12 rounded-lg bg-muted text-foreground border border-border flex items-center justify-center mx-auto">
            <FileQuestion className="w-6 h-6 stroke-[2]" />
          </div>

          <div className="space-y-2">
            <span className="inline-block px-2.5 py-0.5 rounded-md text-xs font-mono font-medium bg-muted text-foreground border border-border">
              404 · Page not found
            </span>
            <h1 className="heading-4 font-bold tracking-tight text-foreground text-balance">
              Page not found
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed text-pretty">
              The civic page or complaint report you are searching for does not exist, has been resolved, or was relocated.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-medium transition-colors shadow-none"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Go to dashboard</span>
            </Link>

            <Link
              href="/report"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-foreground text-xs font-medium transition-colors shadow-none"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Report an issue</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-4 text-center font-mono text-xs text-muted-foreground border-t border-border">
        © {new Date().getFullYear()} CivicFix Municipal Platform. All rights reserved.
      </footer>
    </div>
  );
}

