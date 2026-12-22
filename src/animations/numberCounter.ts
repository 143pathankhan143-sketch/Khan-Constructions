import { MOTION_DURATION, MOTION_STAGGER } from './motionTokens';

/**
 * Shared timing and formatting defaults for odometer/rolling business counters.
 * Used by CountUp and AnimatedCounter so durations and staggers stay unified.
 */
export const COUNTER_CONFIG = {
  duration: MOTION_DURATION.counterDefault,
  minDuration: MOTION_DURATION.counterMin,
  maxDuration: MOTION_DURATION.counterMax,
  digitStagger: MOTION_STAGGER.digits,
  easing: 'easeOut' as const,
} as const;

export function clampCounterDuration(seconds: number): number {
  return Math.min(
    COUNTER_CONFIG.maxDuration,
    Math.max(COUNTER_CONFIG.minDuration, seconds),
  );
}
