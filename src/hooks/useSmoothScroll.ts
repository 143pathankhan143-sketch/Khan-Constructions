import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export interface SmoothScrollController {
  scrollToElement: (selectorOrEl: string | HTMLElement, offset?: number) => void;
  scrollToY: (y: number, immediate?: boolean) => void;
  refresh: () => void;
  pause: () => void;
  resume: () => void;
}

/**
 * Coordinates Lenis smooth scroll with GSAP ScrollTrigger on a single animation clock.
 * Automatically stands down when prefers-reduced-motion is enabled.
 */
export function useSmoothScroll(reducedMotion: boolean): SmoothScrollController {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    lenis.on('scroll', onLenisScroll);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const scrollToElement = useCallback(
    (selectorOrEl: string | HTMLElement, offset = 0) => {
      const target =
        typeof selectorOrEl === 'string'
          ? document.querySelector<HTMLElement>(selectorOrEl)
          : selectorOrEl;
      if (!target) return;

      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, {
          offset,
          duration: 1.05,
        });
      } else {
        const y = target.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({
          top: Math.max(0, y),
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [reducedMotion],
  );

  const scrollToY = useCallback(
    (y: number, immediate = false) => {
      const safeY = Math.max(0, y);
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(safeY, {
          immediate,
          duration: immediate ? 0 : 1.0,
        });
      } else {
        window.scrollTo({
          top: safeY,
          behavior: immediate || reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [reducedMotion],
  );

  const refresh = useCallback(() => {
    ScrollTrigger.refresh();
  }, []);

  const pause = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const resume = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  return { scrollToElement, scrollToY, refresh, pause, resume };
}
