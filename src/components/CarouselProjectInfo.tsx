import NumberFlow from '@number-flow/react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  computeVelocityDamping,
  createCarouselTextTimeline,
  resolveCarouselPair,
  wrapIndex,
} from '../animations/carouselTextSync';
import type { GalleryScrollSnapshot } from './CircularGallery';
import type { PortfolioItem } from '../data/portfolio';

gsap.registerPlugin(SplitText);

export interface CarouselProjectInfoHandle {
  update: (snapshot: GalleryScrollSnapshot) => void;
}

export interface CarouselProjectInfoProps {
  items: readonly PortfolioItem[];
  /** Discrete active index fallback (used before first gallery frame or under reduced motion). */
  activeIndex: number;
  reducedMotion: boolean;
}

interface PairState {
  fromIndex: number;
  toIndex: number;
  fromSlot: number;
}

interface CounterState {
  number: number;
  trend: number;
}

const COUNTER_TRANSFORM_TIMING: EffectTiming = {
  duration: 380,
  easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
};

const COUNTER_OPACITY_TIMING: EffectTiming = {
  duration: 220,
  easing: 'ease-out',
};

const HIGH_VELOCITY_THRESHOLD = 3.2;
const RAPID_COUNTER_THROTTLE_MS = 95;

function splitWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

function safelySplitLines(el: HTMLElement | null): {
  lines: HTMLElement[];
  revert: () => void;
} {
  if (!el) return { lines: [], revert: () => undefined };
  try {
    const split = SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'kc-carousel-desc-mask',
      aria: 'none',
    });
    const rawLines = Array.isArray(split.lines)
      ? split.lines.filter((node): node is HTMLElement => node instanceof HTMLElement)
      : [];
    if (rawLines.length > 0) {
      return { lines: rawLines, revert: () => split.revert() };
    }
    split.revert();
  } catch {
    // Fallback cleanly to paragraph-level animation in headless/non-layout environments
  }
  return { lines: [el], revert: () => undefined };
}

export const CarouselProjectInfo = forwardRef<
  CarouselProjectInfoHandle,
  CarouselProjectInfoProps
>(function CarouselProjectInfo({ items, activeIndex, reducedMotion }, ref) {
  const count = items.length;
  const safeInitialIdx = wrapIndex(activeIndex, count);

  const [pair, setPair] = useState<PairState>(() => ({
    fromIndex: safeInitialIdx,
    toIndex: count > 1 ? wrapIndex(safeInitialIdx + 1, count) : safeInitialIdx,
    fromSlot: safeInitialIdx,
  }));

  const [counter, setCounter] = useState<CounterState>(() => ({
    number: safeInitialIdx + 1,
    trend: 1,
  }));

  const [resizeTick, setResizeTick] = useState(0);

  // Refs for direct 60fps GSAP timeline scrubbing without React re-renders
  const stageRef = useRef<HTMLDivElement>(null);
  const fromStatusRef = useRef<HTMLSpanElement>(null);
  const toStatusRef = useRef<HTMLSpanElement>(null);
  const fromTitleRef = useRef<HTMLDivElement>(null);
  const toTitleRef = useRef<HTMLDivElement>(null);
  const fromDescRef = useRef<HTMLParagraphElement>(null);
  const toDescRef = useRef<HTMLParagraphElement>(null);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const latestPairRef = useRef<PairState>(pair);
  const latestTRef = useRef<number>(0);
  const lastEmittedKeyRef = useRef<string>('');
  const lastNearestSlotRef = useRef<number>(safeInitialIdx);
  const lastCounterCommitAtRef = useRef<number>(0);
  const lastCounterSlotRef = useRef<number>(safeInitialIdx);
  const lastVelocityDampingRef = useRef<number>(1);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const itemsRef = useRef<readonly PortfolioItem[]>(items);

  reducedMotionRef.current = reducedMotion;
  itemsRef.current = items;

  // Reset cleanly whenever category/items collection changes
  useEffect(() => {
    const nextCount = items.length;
    const nextPair: PairState = {
      fromIndex: 0,
      toIndex: nextCount > 1 ? 1 : 0,
      fromSlot: 0,
    };
    latestPairRef.current = nextPair;
    latestTRef.current = 0;
    lastEmittedKeyRef.current = '';
    lastNearestSlotRef.current = 0;
    lastCounterSlotRef.current = 0;
    lastCounterCommitAtRef.current = 0;
    lastVelocityDampingRef.current = 1;
    if (stageRef.current) {
      stageRef.current.style.opacity = '1';
    }
    setPair(nextPair);
    setCounter({ number: 1, trend: 1 });
  }, [items]);

  // Sync discrete activeIndex fallback when reducedMotion or external jump updates
  useEffect(() => {
    if (!reducedMotion) return;
    const safeIdx = wrapIndex(activeIndex, count);
    const prevSlot = lastCounterSlotRef.current;
    const trend = safeIdx >= prevSlot ? 1 : -1;
    lastCounterSlotRef.current = safeIdx;
    lastNearestSlotRef.current = safeIdx;
    const nextPair: PairState = {
      fromIndex: safeIdx,
      toIndex: safeIdx,
      fromSlot: safeIdx,
    };
    latestPairRef.current = nextPair;
    latestTRef.current = 0;
    setPair(nextPair);
    setCounter({ number: safeIdx + 1, trend });
  }, [activeIndex, count, reducedMotion]);

  // Debounced ResizeObserver so description SplitText re-splits accurately on viewport changes
  useEffect(() => {
    const el = stageRef.current;
    if (!el || reducedMotion || typeof ResizeObserver === 'undefined') return;
    let prevWidth = Math.round(el.getBoundingClientRect().width);
    let timer = 0;
    const ro = new ResizeObserver((entries) => {
      const nextWidth = Math.round(entries[0]?.contentRect.width ?? prevWidth);
      if (Math.abs(nextWidth - prevWidth) < 8) return;
      prevWidth = nextWidth;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setResizeTick((tick) => tick + 1);
      }, 150);
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [reducedMotion]);

  const fromItem = items[wrapIndex(pair.fromIndex, count)] ?? items[0];
  const toItem = items[wrapIndex(pair.toIndex, count)] ?? fromItem;
  const sameStatus = fromItem?.badgeLabel === toItem?.badgeLabel;
  const hasMultiple = count > 1 && fromItem && toItem && fromItem.id !== toItem.id;
  const activeSemanticItem =
    items[wrapIndex(counter.number - 1, count)] ?? fromItem;

  const fromWords = useMemo(
    () => (fromItem ? splitWords(fromItem.title) : []),
    [fromItem],
  );
  const toWords = useMemo(
    () => (toItem ? splitWords(toItem.title) : []),
    [toItem],
  );

  // Build cached paused GSAP timeline whenever pair items or container width change
  useLayoutEffect(() => {
    if (!fromItem) return;

    timelineRef.current?.kill();
    timelineRef.current = null;

    if (reducedMotion || !hasMultiple) {
      if (fromStatusRef.current) gsap.set(fromStatusRef.current, { yPercent: 0, opacity: 1 });
      if (fromTitleRef.current) {
        const words = fromTitleRef.current.querySelectorAll<HTMLElement>('[data-c-word]');
        gsap.set(words, { yPercent: 0, opacity: 1 });
      }
      if (fromDescRef.current) gsap.set(fromDescRef.current, { yPercent: 0, opacity: 1 });
      if (stageRef.current) stageRef.current.style.opacity = '1';
      return;
    }

    const fromSplit = safelySplitLines(fromDescRef.current);
    const toSplit = safelySplitLines(toDescRef.current);

    const fromWordEls = fromTitleRef.current
      ? Array.from(fromTitleRef.current.querySelectorAll<HTMLElement>('[data-c-word]'))
      : [];
    const toWordEls = toTitleRef.current
      ? Array.from(toTitleRef.current.querySelectorAll<HTMLElement>('[data-c-word]'))
      : [];

    const tl = createCarouselTextTimeline(
      {
        fromStatus: fromStatusRef.current,
        toStatus: toStatusRef.current,
        fromWords: fromWordEls,
        toWords: toWordEls,
        fromLines: fromSplit.lines,
        toLines: toSplit.lines,
      },
      { sameStatus },
    );

    // Immediately apply exact current drag/scroll progress before paint (zero 1-frame flash)
    tl.progress(latestTRef.current);
    timelineRef.current = tl;

    return () => {
      tl.kill();
      if (timelineRef.current === tl) {
        timelineRef.current = null;
      }
      fromSplit.revert();
      toSplit.revert();
    };
  }, [fromItem, toItem, sameStatus, hasMultiple, reducedMotion, resizeTick]);

  // Expose zero-re-render continuous progress receiver driven by CircularGallery's RAF
  useImperativeHandle(
    ref,
    () => ({
      update(snapshot: GalleryScrollSnapshot) {
        const currentItems = itemsRef.current;
        const itemCount = currentItems.length;
        if (itemCount === 0) return;

        const resolved = resolveCarouselPair(snapshot.position, itemCount);
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const absVel = Math.abs(snapshot.velocity);
        const distToTarget = Math.abs(snapshot.target - snapshot.position);
        const isHighVelocityFlick =
          absVel > HIGH_VELOCITY_THRESHOLD && distToTarget > 1.0 && !snapshot.isDragging;

        // Avoid redundant work when carousel is parked on the exact same resting position
        const emitKey = `${resolved.fromSlot}:${resolved.t.toFixed(4)}:${isHighVelocityFlick ? absVel.toFixed(1) : '1'}`;
        if (
          emitKey === lastEmittedKeyRef.current &&
          lastCounterSlotRef.current === resolved.nearestSlot
        ) {
          return;
        }
        lastEmittedKeyRef.current = emitKey;

        // 1. Reduced motion: crisp instant swap without timeline scrubbing or opacity fade
        if (reducedMotionRef.current) {
          if (resolved.nearestSlot !== lastNearestSlotRef.current) {
            const trend = resolved.nearestSlot >= lastNearestSlotRef.current ? 1 : -1;
            lastNearestSlotRef.current = resolved.nearestSlot;
            lastCounterSlotRef.current = resolved.nearestSlot;
            const instantPair: PairState = {
              fromIndex: resolved.activeIndex,
              toIndex: resolved.activeIndex,
              fromSlot: resolved.nearestSlot,
            };
            latestPairRef.current = instantPair;
            latestTRef.current = 0;
            setPair(instantPair);
            setCounter({ number: resolved.activeIndex + 1, trend });
          }
          return;
        }

        // 2. Scrub cached paused timeline directly in 1:1 sync with rendered position
        latestTRef.current = resolved.t;
        const prevPair = latestPairRef.current;

        if (
          prevPair.fromIndex !== resolved.fromIndex ||
          prevPair.toIndex !== resolved.toIndex ||
          prevPair.fromSlot !== resolved.fromSlot
        ) {
          const nextPair: PairState = {
            fromIndex: resolved.fromIndex,
            toIndex: resolved.toIndex,
            fromSlot: resolved.fromSlot,
          };
          latestPairRef.current = nextPair;
          setPair(nextPair);
        } else {
          timelineRef.current?.progress(resolved.t);
        }

        // 3. Velocity damping strictly during rapid multi-project flicks (never lingers on settle)
        const nextOpacity = isHighVelocityFlick ? computeVelocityDamping(snapshot.velocity) : 1;
        if (stageRef.current && Math.abs(nextOpacity - lastVelocityDampingRef.current) > 0.015) {
          lastVelocityDampingRef.current = nextOpacity;
          stageRef.current.style.opacity = nextOpacity === 1 ? '1' : nextOpacity.toFixed(3);
        }

        // 4. NumberFlow counter update — directional, rapid-skip safe, zero queueing
        if (resolved.nearestSlot !== lastNearestSlotRef.current) {
          const shouldThrottle =
            isHighVelocityFlick &&
            now - lastCounterCommitAtRef.current < RAPID_COUNTER_THROTTLE_MS;

          if (!shouldThrottle) {
            const delta = resolved.nearestSlot - lastCounterSlotRef.current;
            const trend = delta >= 0 ? 1 : -1;
            lastNearestSlotRef.current = resolved.nearestSlot;
            lastCounterSlotRef.current = resolved.nearestSlot;
            lastCounterCommitAtRef.current = now;
            setCounter({
              number: resolved.activeIndex + 1,
              trend,
            });
          }
        } else if (
          !isHighVelocityFlick &&
          lastCounterSlotRef.current !== resolved.nearestSlot
        ) {
          const delta = resolved.nearestSlot - lastCounterSlotRef.current;
          const trend = delta >= 0 ? 1 : -1;
          lastCounterSlotRef.current = resolved.nearestSlot;
          lastCounterCommitAtRef.current = now;
          setCounter({
            number: resolved.activeIndex + 1,
            trend,
          });
        }
      },
    }),
    [],
  );

  if (!fromItem || !activeSemanticItem) return null;

  const formattedTotal = String(count).padStart(2, '0');
  const formattedCurrent = String(counter.number).padStart(2, '0');
  const canUseNumberFlowElement =
    typeof window !== 'undefined' &&
    typeof customElements !== 'undefined' &&
    Boolean(customElements.get('number-flow-react'));

  return (
    <div
      ref={stageRef}
      className="mx-auto mt-3 max-w-[680px] px-4 text-center sm:px-6"
      data-testid="carousel-project-info"
      style={reducedMotion ? undefined : { transition: 'opacity 140ms ease-out' }}
    >
      {/* Single clean semantic announcement for assistive technology (no duplicate animated text) */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        <span>{`${activeSemanticItem.badgeLabel}, Project ${formattedCurrent} of ${formattedTotal}. `}</span>
        <h3>{activeSemanticItem.title}</h3>
        <p>{activeSemanticItem.caption}</p>
      </div>

      {/* Visual layer: preserved typography, spacing, colors — purely decorative to screen readers */}
      <div aria-hidden="true">
        {/* Status label + NumberFlow rolling counter */}
        <p className="inline-flex items-center justify-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#D5AF79]">
          <span className="kc-carousel-status-mask relative inline-grid items-center justify-items-center">
            <span
              ref={fromStatusRef}
              className="col-start-1 row-start-1 inline-block will-change-transform"
            >
              {fromItem.badgeLabel}
            </span>
            {hasMultiple && !reducedMotion && (
              <span
                ref={toStatusRef}
                className="col-start-1 row-start-1 inline-block will-change-transform"
              >
                {toItem.badgeLabel}
              </span>
            )}
          </span>

          <span className="text-[#D5AF79]">·</span>

          <span className="inline-flex items-baseline tabular-nums">
            <span className="inline-block min-w-[1.65em] text-right">
              {canUseNumberFlowElement ? (
                <NumberFlow
                  value={counter.number}
                  format={{ minimumIntegerDigits: 2, useGrouping: false }}
                  trend={counter.trend}
                  transformTiming={COUNTER_TRANSFORM_TIMING}
                  spinTiming={COUNTER_TRANSFORM_TIMING}
                  opacityTiming={COUNTER_OPACITY_TIMING}
                  respectMotionPreference={true}
                  animated={!reducedMotion}
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                />
              ) : (
                <span className="tabular-nums">{formattedCurrent}</span>
              )}
            </span>
            <span className="ml-1 text-[#D5AF79]">/ {formattedTotal}</span>
          </span>
        </p>

        {/* Stacked single-cell grid so outgoing & incoming layers share identical footprint */}
        <div className="mt-1.5 grid grid-cols-1 grid-rows-1 items-start">
          {/* Layer A (from slot) */}
          <div key={fromItem.id} className="col-start-1 row-start-1">
            <div
              ref={fromTitleRef}
              className="kc-font-display text-[18px] font-semibold text-[#F4F1EB]"
            >
              {fromWords.map((word, idx) => (
                <span key={`${fromItem.id}-fw-${idx}`}>
                  <span className="kc-carousel-mask">
                    <span data-c-word className="inline-block will-change-transform">
                      {word}
                    </span>
                  </span>
                  {idx < fromWords.length - 1 ? ' ' : null}
                </span>
              ))}
            </div>
            <p
              ref={fromDescRef}
              className="mt-1 text-[13.5px] leading-relaxed text-[#A5A7AD]"
            >
              {fromItem.caption}
            </p>
          </div>

          {/* Layer B (to slot) */}
          {hasMultiple && !reducedMotion && (
            <div
              key={toItem.id}
              className="pointer-events-none col-start-1 row-start-1"
            >
              <div
                ref={toTitleRef}
                className="kc-font-display text-[18px] font-semibold text-[#F4F1EB]"
              >
                {toWords.map((word, idx) => (
                  <span key={`${toItem.id}-tw-${idx}`}>
                    <span className="kc-carousel-mask">
                      <span data-c-word className="inline-block will-change-transform">
                        {word}
                      </span>
                    </span>
                    {idx < toWords.length - 1 ? ' ' : null}
                  </span>
                ))}
              </div>
              <p
                ref={toDescRef}
                className="mt-1 text-[13.5px] leading-relaxed text-[#A5A7AD]"
              >
                {toItem.caption}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
