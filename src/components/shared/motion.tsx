"use client";

import React from "react";
import {
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";
import {
  fadeUp,
  fadeUpItem,
  scaleIn,
  stagger,
  aiScanReveal,
  cardHoverLift,
  reducedFadeUp,
  reducedScaleIn,
  durations,
  ease,
  springSnappy,
  springGentle,
} from "@/lib/motion";
import { cn } from "@/lib/utils";

export {
  fadeUp,
  fadeUpItem,
  scaleIn,
  stagger,
  aiScanReveal,
  cardHoverLift,
  springSnappy,
  springGentle,
};

/**
 * Root LazyMotion wrapper providing tree-shakeable animation features.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user"><LazyMotion features={domAnimation} strict={false}>
      {children}
    </LazyMotion></MotionConfig>
  );
}

export interface FadeInProps extends HTMLMotionProps<"div"> {
  delay?: number;
  duration?: number;
  className?: string;
  children?: React.ReactNode;
}

export function FadeIn({
  delay = 0,
  duration = durations.base,
  className,
  children,
  ...props
}: FadeInProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <m.div
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={shouldReduceMotion ? reducedFadeUp : fadeUp}
      transition={{
        duration: shouldReduceMotion ? durations.fast : duration,
        delay,
        ease,
      }}
      className={className}
      {...props}
    >
      {children}
    </m.div>
  );
}

export interface StaggerProps extends HTMLMotionProps<"div"> {
  staggerDelay?: number;
  delayChildren?: number;
  className?: string;
  children?: React.ReactNode;
}

export function Stagger({
  staggerDelay = 0.04,
  delayChildren = 0,
  className,
  children,
  ...props
}: StaggerProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <m.div
      initial="hidden"
      animate="visible"
      variants={shouldReduceMotion ? undefined : stagger(staggerDelay, delayChildren)}
      className={className}
      {...props}
    >
      {children}
    </m.div>
  );
}

export interface StaggerItemProps extends HTMLMotionProps<"div"> {
  index?: number;
  maxAnimated?: number;
  className?: string;
  children?: React.ReactNode;
}

export function StaggerItem({
  index = 0,
  maxAnimated = 8,
  className,
  children,
  ...props
}: StaggerItemProps) {
  const shouldReduceMotion = useReducedMotion();

  // Beyond maxAnimated items, render statically without entrance lag
  if (index >= maxAnimated || shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      variants={fadeUp}
      className={className}
      {...props}
    >
      {children}
    </m.div>
  );
}

export const MotionList = Stagger;
export const MotionItem = StaggerItem;

export interface ScaleInProps extends HTMLMotionProps<"div"> {
  className?: string;
  children?: React.ReactNode;
}

export function ScaleIn({ className, children, ...props }: ScaleInProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <m.div
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={shouldReduceMotion ? reducedScaleIn : scaleIn}
      className={className}
      {...props}
    >
      {children}
    </m.div>
  );
}

/**
 * Route page transition wrapper: subtle fade + 8px rise.
 */
export function PageTransition({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <m.div
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.15,
        ease,
      }}
      className={cn("w-full", className)}
    >
      {children}
    </m.div>
  );
}
