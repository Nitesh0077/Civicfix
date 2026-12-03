"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { CivicLogo } from "@/components/shared/civic-logo";
import { cn } from "@/lib/utils";

export interface AuthVisualConfig {
  src: string;
  alt: string;
  eyebrow: string;
  caption: string;
  secondarySrc?: string;
  secondaryAlt?: string;
}

const DEFAULT_AUTH_VISUAL: AuthVisualConfig = {
  src: "/images/indian-civic-street.jpg",
  alt: "Clean Indian residential neighborhood street in warm morning sunlight with sandstone facades and streetlights",
  eyebrow: "Citizen Civic Portal",
  caption: "Report local street, lighting, water, and sanitation issues with tracked municipal follow-up.",
  secondarySrc: "/images/indian-ward-crew.jpg",
  secondaryAlt: "Indian municipal field engineers inspecting a repaired urban drain and streetlight pole",
};

export interface AuthCardProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  visual?: AuthVisualConfig;
  className?: string;
}

export function AuthCard({
  title,
  subtitle,
  badge,
  children,
  footer,
  backHref = "/",
  backLabel = "Back to home",
  visual = DEFAULT_AUTH_VISUAL,
  className,
}: AuthCardProps) {
  return (
    <div className="auth-shell min-h-screen flex flex-col justify-center items-center bg-surface-muted relative overflow-hidden text-text antialiased p-4 sm:p-6">
      <main id="main-content" className="w-full max-w-5xl flex flex-col">
        {/* Back navigation */}
        <div className="w-full flex items-center justify-start mb-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-text transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </Link>
        </div>

        {/* Split Auth Shell with Indian Civic Photography + Form */}
        <div
          className={cn(
            "w-full bg-card border border-line rounded-2xl overflow-hidden shadow-floating grid grid-cols-1 lg:grid-cols-12 animate-fade-in",
            className
          )}
        >
          {/* Visual Panel: Indian Civic Photography */}
          <div className="relative h-52 sm:h-64 lg:h-auto lg:min-h-[540px] lg:col-span-6 bg-muted overflow-hidden border-b lg:border-b-0 lg:border-r border-line">
            <Image
              src={visual.src}
              alt={visual.alt}
              fill
              priority
              sizes="(min-width: 1024px) 520px, 100vw"
              className="object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
              aria-hidden="true"
            />

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end gap-3.5 text-white">
              {visual.secondarySrc && (
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border border-white/30 shadow-md shrink-0">
                  <Image
                    src={visual.secondarySrc}
                    alt={visual.secondaryAlt || visual.alt}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-white/85">
                  {visual.eyebrow}
                </p>
                <p className="text-xs sm:text-sm text-white/95 leading-snug line-clamp-3">
                  {visual.caption}
                </p>
              </div>
            </div>
          </div>

          {/* Form Panel */}
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center space-y-6">
            {/* Logo & Header */}
            <div className="text-left space-y-4">
              <CivicLogo href="/" />

              <div className="flex items-center justify-start gap-2 pt-3">
                <h1 className="text-2xl font-bold tracking-tight text-text">
                  {title}
                </h1>
                {badge}
              </div>

              {subtitle && (
                <p className="body-6 text-text-muted">
                  {subtitle}
                </p>
              )}
            </div>

            {/* Form Content Slot */}
            {children}

            {/* Footer Slot */}
            {footer && (
              <div className="pt-3 border-t border-line text-center text-xs text-text-muted">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
