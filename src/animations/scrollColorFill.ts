import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCROLL_TRIGGERS } from './motionTokens';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollColorFillOptions {
  start?: string;
  end?: string;
  scrub?: number | boolean;
}

/**
 * Scroll-controlled horizontal left-to-right text color fill (Selected Works signature).
 * - Interpolates `--kc-fill-pct` from 0% to 100% sequentially across `.kc-fill-segment` lines.
 * - Interpolates any `.kc-fill-solid` accent token (e.g. CountUp wrapper) in lockstep.
 * - Strictly reversible on upward scroll with zero pinning and zero layout shifts.
 */
export function createScrollColorFill(
  container: HTMLElement,
  options: ScrollColorFillOptions = {},
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const {
    start = SCROLL_TRIGGERS.projectsFillStart,
    end = SCROLL_TRIGGERS.projectsFillEnd,
    scrub = 0.35,
  } = options;

  const segments = Array.from(
    container.querySelectorAll<HTMLElement>('[data-fill-segment]'),
  );
  const solids = Array.from(
    container.querySelectorAll<HTMLElement>('[data-fill-solid]'),
  );

  if (segments.length === 0 && solids.length === 0) {
    return () => {};
  }

  const ctx = gsap.context(() => {
    // Initialize muted-yet-readable starting state only inside client animation setup
    segments.forEach((el) => {
      el.style.setProperty('--kc-fill-pct', '0%');
    });
    solids.forEach((el) => {
      el.style.setProperty('--kc-fill-alpha', '0');
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start,
        end,
        scrub,
        invalidateOnRefresh: true,
      },
    });

    // If a solid lead token (e.g. "100+") precedes text segments, warm it first
    solids.forEach((el) => {
      const startColor = el.dataset.fillStart || '#8B8F99';
      const endColor = el.dataset.fillEnd || '#F4F1EB';
      tl.fromTo(
        el,
        { color: startColor },
        { color: endColor, duration: 0.25, ease: 'none' },
        0,
      );
    });

    // Sequentially sweep each heading line left → right in reading order
    const totalSegs = Math.max(1, segments.length);
    const segSpan = 1 / totalSegs;
    segments.forEach((seg, index) => {
      const startAt = Math.max(0, index * segSpan - (index > 0 ? 0.08 : 0));
      const dur = segSpan + (index > 0 ? 0.08 : 0);
      tl.fromTo(
        seg,
        { '--kc-fill-pct': '0%' } as gsap.TweenVars,
        { '--kc-fill-pct': '100%', duration: dur, ease: 'none' } as gsap.TweenVars,
        startAt,
      );
    });
  }, container);

  return () => {
    // Always restore full legible final color on cleanup
    segments.forEach((el) => {
      el.style.setProperty('--kc-fill-pct', '100%');
    });
    solids.forEach((el) => {
      el.style.removeProperty('color');
    });
    ctx.revert();
  };
}
