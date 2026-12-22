import React, { useEffect, useRef } from 'react';
import { MOTION_DURATION, MOTION_EASE } from '../../animations/motionTokens';
import { createFadeUpReveal } from '../../animations/staggerReveal';

export interface RevealTextProps {
  as?: 'p' | 'div' | 'span';
  className?: string;
  reducedMotion?: boolean;
  start?: string;
  y?: number;
  duration?: number;
  delay?: number;
  ease?: string;
  children: React.ReactNode;
}

/**
 * Restrained editorial fade-up wrapper for section labels, supporting copy, and bio paragraphs.
 * Renders fully visible in SSR HTML and animates strictly once on viewport entry.
 */
export const RevealText: React.FC<RevealTextProps> = ({
  as = 'p',
  className = '',
  reducedMotion = false,
  start = 'top 86%',
  y = 14,
  duration = MOTION_DURATION.supporting,
  delay = 0,
  ease = MOTION_EASE.soft,
  children,
}) => {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !ref.current) return;
    return createFadeUpReveal(ref.current, {
      trigger: ref.current,
      start,
      y,
      duration,
      delay,
      ease,
      once: true,
    });
  }, [delay, duration, ease, reducedMotion, start, y]);

  const Tag = as;

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement & HTMLParagraphElement & HTMLSpanElement>}
      className={className}
    >
      {children}
    </Tag>
  );
};
