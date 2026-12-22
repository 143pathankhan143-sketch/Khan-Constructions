import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MOTION_EASE,
  SCROLL_TRIGGERS,
  getResponsiveDuration,
} from './motionTokens';

gsap.registerPlugin(ScrollTrigger);

export interface StaggerBatchOptions {
  start?: string;
  y?: number;
  duration?: number;
  stagger?: number;
  ease?: string;
  batchMax?: number;
}

/**
 * Viewport-batched entrance animation for grids (e.g. 26 Service cards).
 * Animates ONLY elements entering the viewport instead of starting all 26 at once.
 */
export function createStaggerBatch(
  elements: HTMLElement[],
  options: StaggerBatchOptions = {},
): () => void {
  if (typeof window === 'undefined' || elements.length === 0) {
    return () => {};
  }

  const {
    start = SCROLL_TRIGGERS.cardsBatchStart,
    y = 24,
    duration = 0.55,
    stagger = 0.075,
    ease = MOTION_EASE.primary,
    batchMax = 6,
  } = options;

  const responsiveDuration = getResponsiveDuration(duration);
  const responsiveStagger = stagger * (responsiveDuration / duration);

  // Set initial offset only for cards strictly below the initial fold
  const foldLine = window.innerHeight * 0.96;
  const pending: HTMLElement[] = [];

  for (const el of elements) {
    const rect = el.getBoundingClientRect();
    if (rect.top > foldLine) {
      gsap.set(el, { opacity: 0, y });
      pending.push(el);
    }
  }

  if (pending.length === 0) {
    return () => {};
  }

  const triggers = ScrollTrigger.batch(pending, {
    start,
    batchMax,
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: responsiveDuration,
        stagger: responsiveStagger,
        ease,
        clearProps: 'transform,opacity',
        overwrite: 'auto',
      });
    },
  });

  return () => {
    triggers.forEach((st) => st.kill());
    gsap.set(pending, { clearProps: 'transform,opacity' });
  };
}

export interface SimpleRevealOptions {
  trigger?: HTMLElement | null;
  start?: string;
  y?: number;
  duration?: number;
  delay?: number;
  ease?: string;
  once?: boolean;
}

/**
 * Restrained single-element fade-up reveal. Never permanently hides visible SSR text.
 */
export function createFadeUpReveal(
  element: HTMLElement,
  options: SimpleRevealOptions = {},
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const {
    trigger = element,
    start = 'top 86%',
    y = 14,
    duration = 0.55,
    delay = 0,
    ease = MOTION_EASE.soft,
    once = true,
  } = options;

  // Never hide copy already visible in the initial viewport (e.g. direct #hash loads, SSR, tests)
  if (trigger) {
    const rect = trigger.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      return () => {};
    }
  }

  const tween = gsap.fromTo(
    element,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration: getResponsiveDuration(duration),
      delay,
      ease,
      clearProps: 'transform,opacity',
      scrollTrigger: trigger
        ? {
            trigger,
            start,
            once,
          }
        : undefined,
    },
  );

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(element, { clearProps: 'transform,opacity' });
  };
}
