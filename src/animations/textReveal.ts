import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  getResponsiveDuration,
} from './motionTokens';

gsap.registerPlugin(ScrollTrigger, SplitText);

export interface LineMaskRevealOptions {
  trigger?: HTMLElement | null;
  start?: string;
  duration?: number;
  stagger?: number;
  delay?: number;
  ease?: string;
  once?: boolean;
  /** Play immediately instead of waiting for ScrollTrigger (e.g. hero initial entrance). */
  immediate?: boolean;
  onStart?: () => void;
  onComplete?: () => void;
}

export interface WordRevealOptions {
  trigger?: HTMLElement | null;
  start?: string;
  duration?: number;
  stagger?: number;
  delay?: number;
  y?: number;
  blur?: number;
  ease?: string;
  once?: boolean;
}

/**
 * Architectural line-by-line masked reveal built with GSAP SplitText (`mask: "lines"`).
 * - Preserves semantic headings and screen reader reading via `aria: "auto"`.
 * - Adds descender-safe clip padding so g/p/y/j/q and punctuation never clip.
 * - Re-splits automatically on font load and resize (`autoSplit: true`).
 * - Falls back cleanly in non-DOM/jsdom environments and reverts cleanly on unmount.
 */
export function createLineMaskReveal(
  element: HTMLElement,
  options: LineMaskRevealOptions = {},
): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const {
    trigger = element,
    start = 'top 82%',
    duration = MOTION_DURATION.sectionHeading,
    stagger = MOTION_STAGGER.lines,
    delay = 0,
    ease = MOTION_EASE.cinematic,
    once = true,
    immediate = false,
    onStart,
    onComplete,
  } = options;

  let activeTween: gsap.core.Tween | null = null;
  let splitInstance: SplitText | null = null;
  let cancelled = false;

  const responsiveDuration = getResponsiveDuration(duration);
  const responsiveStagger = stagger * (responsiveDuration / duration);

  // Never hide headings already inside the initial viewport (e.g. direct #hash loads, SSR, tests)
  if (!immediate && trigger) {
    const rect = trigger.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      return () => {};
    }
  }

  const init = () => {
    if (cancelled) return;

    // Preserve content visibility in case SplitText fails on constrained environments
    try {
      splitInstance = SplitText.create(element, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'kc-split-line',
        aria: 'auto',
        autoSplit: true,
        reduceWhiteSpace: true,
        onSplit: (self) => {
          // Ensure mask wrappers have descender-safe vertical room
          self.masks.forEach((mask) => {
            mask.classList.add('kc-split-line-mask');
          });

          if (!self.lines.length) return;

          activeTween?.kill();
          const tweenVars: gsap.TweenVars = {
            yPercent: 0,
            opacity: 1,
            duration: responsiveDuration,
            stagger: responsiveStagger,
            delay,
            ease,
            clearProps: 'transform,opacity',
            onStart,
            onComplete,
          };

          if (!immediate && trigger) {
            tweenVars.scrollTrigger = {
              trigger,
              start,
              once,
            };
          }

          activeTween = gsap.fromTo(
            self.lines,
            { yPercent: 105, opacity: 0 },
            tweenVars,
          );
        },
      });
    } catch {
      gsap.set(element, { clearProps: 'all', opacity: 1 });
    }
  };

  // Defer split slightly until web fonts settle so line breaks match final metrics
  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    if (document.fonts.status === 'loaded') {
      init();
    } else {
      // Wait for fonts without hiding content permanently (timeout fallback)
      const fallbackTimer = window.setTimeout(init, 240);
      document.fonts.ready.then(() => {
        window.clearTimeout(fallbackTimer);
        if (!splitInstance && !cancelled) {
          init();
        }
      });
      return () => {
        cancelled = true;
        window.clearTimeout(fallbackTimer);
        activeTween?.scrollTrigger?.kill();
        activeTween?.kill();
        splitInstance?.revert();
      };
    }
  } else {
    init();
  }

  return () => {
    cancelled = true;
    activeTween?.scrollTrigger?.kill();
    activeTween?.kill();
    splitInstance?.revert();
  };
}

/**
 * Controlled word-by-word upward entrance with optional subtle desktop blur (<= 3px).
 */
export function createWordReveal(
  element: HTMLElement,
  options: WordRevealOptions = {},
): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const {
    trigger = element,
    start = 'top 84%',
    duration = 0.65,
    stagger = MOTION_STAGGER.words,
    delay = 0,
    y = 18,
    blur = 0,
    ease = MOTION_EASE.primary,
    once = true,
  } = options;

  let splitInstance: SplitText | null = null;
  let activeTween: gsap.core.Tween | null = null;

  try {
    splitInstance = SplitText.create(element, {
      type: 'words',
      wordsClass: 'kc-split-word',
      aria: 'auto',
      onSplit: (self) => {
        if (!self.words.length) return;
        activeTween?.kill();

        const fromVars: gsap.TweenVars = { y, opacity: 0 };
        const toVars: gsap.TweenVars = {
          y: 0,
          opacity: 1,
          duration: getResponsiveDuration(duration),
          stagger,
          delay,
          ease,
          clearProps: blur > 0 ? 'transform,opacity,filter' : 'transform,opacity',
          scrollTrigger: trigger
            ? {
                trigger,
                start,
                once,
              }
            : undefined,
        };

        if (blur > 0) {
          const cappedBlur = Math.min(3, blur);
          fromVars.filter = `blur(${cappedBlur}px)`;
          toVars.filter = 'blur(0px)';
        }

        activeTween = gsap.fromTo(self.words, fromVars, toVars);
      },
    });
  } catch {
    gsap.set(element, { clearProps: 'all', opacity: 1 });
  }

  return () => {
    activeTween?.scrollTrigger?.kill();
    activeTween?.kill();
    splitInstance?.revert();
  };
}
