import React, { useEffect, useRef } from 'react';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  SCROLL_TRIGGERS,
} from '../../animations/motionTokens';
import { createLineMaskReveal } from '../../animations/textReveal';

export interface RevealHeadingProps {
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  id?: string;
  className?: string;
  reducedMotion?: boolean;
  start?: string;
  duration?: number;
  stagger?: number;
  delay?: number;
  ease?: string;
  immediate?: boolean;
  children: React.ReactNode;
}

/**
 * Semantic heading with architectural GSAP SplitText line-by-line mask reveal.
 * - Preserves exact heading level (h1-h4), SSR HTML text, gold spans, and ARIA text.
 * - Never hides content permanently if JS/animations fail or reduced-motion is active.
 */
export const RevealHeading: React.FC<RevealHeadingProps> = ({
  as = 'h2',
  id,
  className = '',
  reducedMotion = false,
  start = SCROLL_TRIGGERS.servicesStart,
  duration = MOTION_DURATION.sectionHeading,
  stagger = MOTION_STAGGER.sectionLines,
  delay = 0,
  ease = MOTION_EASE.cinematic,
  immediate = false,
  children,
}) => {
  const ref = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !ref.current) return;
    return createLineMaskReveal(ref.current, {
      trigger: ref.current,
      start,
      duration,
      stagger,
      delay,
      ease,
      immediate,
      once: true,
    });
  }, [delay, duration, ease, immediate, reducedMotion, start, stagger]);

  const Tag = as;

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
};
