import React from 'react';
import { COUNTER_CONFIG, clampCounterDuration } from '../../animations/numberCounter';
import { CountUp, type CountUpProps } from '../CountUp';

export type AnimatedCounterProps = Omit<CountUpProps, 'duration' | 'mode'> & {
  duration?: number;
  mode?: 'count' | 'roll';
};

/**
 * Standardized odometer / counter wrapper built on the existing CountUp engine.
 * Enforces 1.4–1.8s durations, tabular numeral alignment, stationary suffix,
 * once-only viewport trigger, and SSR/ARIA final-value safety.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  duration = COUNTER_CONFIG.duration,
  mode = 'roll',
  easing = COUNTER_CONFIG.easing,
  replayOnHover = false,
  className = '',
  ...rest
}) => {
  return (
    <CountUp
      {...rest}
      mode={mode}
      easing={easing}
      duration={clampCounterDuration(duration)}
      replayOnHover={replayOnHover}
      className={`tabular-nums ${className}`.trim()}
    />
  );
};
