import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface HeroTimelineOptions {
  trigger: HTMLElement;
  scrollMultiplier?: number;
  scrub?: number;
  onProgress: (progress: number, direction: -1 | 0 | 1) => void;
}

export interface HeroTimelineHandle {
  scrollTrigger: ScrollTrigger;
  getScrollYForProgress: (progress: number) => number;
  destroy: () => void;
}

/**
 * Creates the pinned scroll-controlled hero timeline using GSAP ScrollTrigger.
 * - Continuous bidirectional scrub (forward down, reverse up, stationary on stop)
 * - No autoplay, no looping, no snapping, no scroll hijacking
 */
export function createHeroTimeline(options: HeroTimelineOptions): HeroTimelineHandle {
  const { trigger, scrollMultiplier = 4, scrub = 0.45, onProgress } = options;
  let lastProgress = -1;

  const st = ScrollTrigger.create({
    trigger,
    start: 'top top',
    end: () => `+=${Math.round(window.innerHeight * scrollMultiplier)}`,
    pin: true,
    pinSpacing: true,
    anticipatePin: 1,
    scrub,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const p = Math.min(1, Math.max(0, self.progress));
      const direction: -1 | 0 | 1 =
        lastProgress < 0
          ? 1
          : p > lastProgress
            ? 1
            : p < lastProgress
              ? -1
              : 0;
      lastProgress = p;
      onProgress(p, direction);
    },
    onRefresh: (self) => {
      const p = Math.min(1, Math.max(0, self.progress));
      onProgress(p, 0);
    },
  });

  // Sync initial state immediately
  onProgress(Math.min(1, Math.max(0, st.progress)), 0);

  return {
    scrollTrigger: st,
    getScrollYForProgress: (progress: number) => {
      const clamped = Math.min(1, Math.max(0, progress));
      return st.start + clamped * (st.end - st.start);
    },
    destroy: () => {
      st.kill();
    },
  };
}
