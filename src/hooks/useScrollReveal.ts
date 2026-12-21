import { useEffect, useRef, useState } from 'react';

/**
 * Lightweight IntersectionObserver reveal hook.
 * Never hides content in environments without IntersectionObserver or when
 * prefers-reduced-motion is enabled.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  reducedMotion: boolean,
  threshold = 0.12,
) {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (reducedMotion) return true;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (reducedMotion || isVisible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -40px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible, reducedMotion, threshold]);

  return { ref, isVisible };
}
