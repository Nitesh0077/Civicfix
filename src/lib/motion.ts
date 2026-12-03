import type { Variants, Transition } from "framer-motion";

// Base curve from ai-design-skills / landing-page-design (Section B7): cubic-bezier(0.22, 1, 0.36, 1)
export const ease = [0.22, 1, 0.36, 1] as const;
export const baseCurve = ease;
export const easing = ease;
export const motionEase = ease;

export const durations = {
  fast: 0.2,
  hover: 0.3,
  base: 0.5,
  scroll: 0.7,
  slow: 0.8,
} as const;

export const transitionBase: Transition = {
  duration: durations.base,
  ease,
};

export const transitionFast: Transition = {
  duration: durations.fast,
  ease,
};

export const transitionHover: Transition = {
  duration: durations.hover,
  ease,
};

export const transitionSlow: Transition = {
  duration: durations.slow,
  ease,
};

// Fast mechanical transition presets
export const springSnappy: Transition = {
  duration: durations.base,
  ease,
};

export const springGentle: Transition = {
  duration: durations.slow,
  ease,
};

// Reusable motion variants (subtle, non-theatrical 4px rise)
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 4 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitionBase,
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: transitionFast,
  },
};

export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 4 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitionBase,
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: transitionFast,
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: transitionBase,
  },
  exit: {
    opacity: 0,
    transition: transitionFast,
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: transitionFast,
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    transition: transitionFast,
  },
};

export const aiScanReveal: Variants = {
  hidden: { opacity: 0, y: 4 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitionBase,
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: transitionFast,
  },
};

export const cardHoverLift: Variants = {
  initial: { y: 0 },
  hover: {
    y: -1,
    transition: transitionFast,
  },
};

export const stagger = (
  staggerChildren: number = 0.03,
  delayChildren: number = 0
): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const staggerContainer: Variants = stagger(0.03, 0.01);
export const createStaggerContainer = stagger;

// Reduced motion variants (immediate or subtle opacity only)
export const reducedFadeUp: Variants = {
  hidden: { opacity: 0, y: 0 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: durations.fast },
  },
  exit: {
    opacity: 0,
    y: 0,
    transition: { duration: durations.fast },
  },
};

export const reducedScaleIn: Variants = {
  hidden: { opacity: 0, scale: 1 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: durations.fast },
  },
  exit: {
    opacity: 0,
    scale: 1,
    transition: { duration: durations.fast },
  },
};

export const reducedFadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: durations.fast },
  },
  exit: {
    opacity: 0,
    transition: { duration: durations.fast },
  },
};
