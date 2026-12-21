import { useEffect, useRef, useState } from 'react';

/**
 * SSR- and crawler-safe subtle reveal hook.
 * Renders content visible immediately in initial prerendered HTML so search
 * engines, AI crawlers, and no-JS visitors always see 100% of page content.
 * Applies a restrained entrance animation only when motion is allowed and
 * the element enters below the initial viewport on client scroll.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  reducedMotion: boolean,
  threshold = 0.12,
) {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(true);

  useEffect(() => {
    if (reducedMotion) {
      setIsVisible(true);
      return;
    }
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    // Only animate sections strictly below the initial fold; never hide visible SSR content
    const rect = node.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.95) {
      setIsVisible(true);
      return;
    }

    setIsVisible(false);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -30px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion, threshold]);

  return { ref, isVisible };
}
