import React, { useEffect, useRef } from 'react';
import { SCROLL_TRIGGERS } from '../../animations/motionTokens';
import { createScrollColorFill } from '../../animations/scrollColorFill';

export interface ScrollFillTextProps {
  as?: 'h2' | 'h3';
  id?: string;
  className?: string;
  reducedMotion?: boolean;
  start?: string;
  end?: string;
  children: React.ReactNode;
}

/**
 * Scroll-scrubbed horizontal left-to-right text color fill container.
 * Wrap text segments in `<span data-fill-segment className="kc-fill-segment">`
 * (and optional inline Counter/solid token in `<span data-fill-solid>`).
 * Strictly reversible on scroll-up with zero pinning and instant readable fallback.
 */
export const ScrollFillText: React.FC<ScrollFillTextProps> = ({
  as = 'h2',
  id,
  className = '',
  reducedMotion = false,
  start = SCROLL_TRIGGERS.projectsFillStart,
  end = SCROLL_TRIGGERS.projectsFillEnd,
  children,
}) => {
  const ref = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !ref.current) return;
    return createScrollColorFill(ref.current, {
      start,
      end,
      scrub: 0.35,
    });
  }, [end, reducedMotion, start]);

  const Tag = as;

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
};
