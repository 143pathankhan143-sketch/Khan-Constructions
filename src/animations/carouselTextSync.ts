import gsap from 'gsap';

export interface CarouselScrollPair {
  /** Wrapped index [0..count-1] of the lower slot (visible at t = 0). */
  fromIndex: number;
  /** Wrapped index [0..count-1] of the upper slot (visible at t = 1). */
  toIndex: number;
  /** Integer slot index corresponding to `fromIndex` (preserves wraparound identity). */
  fromSlot: number;
  /** Normalized progress within [fromSlot, fromSlot + 1] clamped to [0..1]. */
  t: number;
  /** Nearest integer slot (used for counter display & active semantic project). */
  nearestSlot: number;
  /** Wrapped index [0..count-1] of the nearest active project. */
  activeIndex: number;
}

export const wrapIndex = (value: number, count: number): number => {
  if (count <= 0) return 0;
  return ((value % count) + count) % count;
};

/**
 * Resolves the exact outgoing/incoming project pair and normalized [0..1]
 * progress from the carousel's continuous rendered slot position.
 * Handles arbitrary multi-project jumps and circular wraparound (14 <-> 01)
 * in both directions identically.
 */
export function resolveCarouselPair(
  position: number,
  count: number,
): CarouselScrollPair {
  if (count <= 1 || !Number.isFinite(position)) {
    return {
      fromIndex: 0,
      toIndex: 0,
      fromSlot: 0,
      t: 0,
      nearestSlot: 0,
      activeIndex: 0,
    };
  }

  // Clamp tiny floating-point overshoot so resting exact integers map cleanly to t = 0
  const nearestSlot = Math.round(position);
  const snapped = Math.abs(position - nearestSlot) < 0.001 ? nearestSlot : position;

  const fromSlot = Math.floor(snapped);
  const rawT = snapped - fromSlot;
  const t = Math.min(1, Math.max(0, rawT));

  const fromIndex = wrapIndex(fromSlot, count);
  const toIndex = wrapIndex(fromSlot + 1, count);
  const activeIndex = wrapIndex(nearestSlot, count);

  return {
    fromIndex,
    toIndex,
    fromSlot,
    t,
    nearestSlot,
    activeIndex,
  };
}

/**
 * Computes subtle opacity attenuation strictly during ultra-fast flicking so
 * rapidly skipped word masks never strobe unreadable. Always resolves to 1.0
 * as the carousel slows toward its snapped project.
 */
export function computeVelocityDamping(velocitySlotsPerSec: number): number {
  const speed = Math.abs(velocitySlotsPerSec);
  if (speed <= 3.0) return 1;
  return Math.max(0.32, 1 - (speed - 3.0) * 0.16);
}

export interface CarouselLayerElements {
  fromStatus: HTMLElement | null;
  toStatus: HTMLElement | null;
  fromWords: HTMLElement[];
  toWords: HTMLElement[];
  fromLines: HTMLElement[];
  toLines: HTMLElement[];
}

export interface CarouselTimelineBuildOptions {
  /** Skip vertical status transition when consecutive projects share identical status text. */
  sameStatus: boolean;
}

/**
 * Builds a single paused, strictly bidirectional GSAP timeline over normalized
 * duration [0..1] for one outgoing/incoming project pair.
 * - No bounce, no overshoot, no blur, no independent RAF clock.
 * - scrubbed directly via `timeline.progress(t)` from CircularGallery's render position.
 * - At t = 0: outgoing project 100% visible, incoming 100% masked out.
 * - At t = 0.5: outgoing fully exited, incoming beginning its reveal (zero overlap).
 * - At t = 1: incoming project 100% visible.
 */
export function createCarouselTextTimeline(
  layers: CarouselLayerElements,
  options: CarouselTimelineBuildOptions,
): gsap.core.Timeline {
  const { sameStatus } = options;
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });

  // --- Initial resting state at t = 0 (outgoing visible, incoming hidden) ---
  if (layers.fromStatus) {
    gsap.set(layers.fromStatus, { yPercent: 0, opacity: 1 });
  }
  if (layers.toStatus) {
    gsap.set(layers.toStatus, {
      yPercent: sameStatus ? 0 : 115,
      opacity: sameStatus ? 0 : 0,
    });
  }
  if (layers.fromWords.length > 0) {
    gsap.set(layers.fromWords, { yPercent: 0, opacity: 1 });
  }
  if (layers.toWords.length > 0) {
    gsap.set(layers.toWords, { yPercent: 112, opacity: 0 });
  }
  if (layers.fromLines.length > 0) {
    gsap.set(layers.fromLines, { yPercent: 0, opacity: 1 });
  }
  if (layers.toLines.length > 0) {
    gsap.set(layers.toLines, { yPercent: 110, opacity: 0 });
  }

  // --- Outgoing phase (0.08 -> 0.50) ---
  if (!sameStatus && layers.fromStatus) {
    tl.to(
      layers.fromStatus,
      {
        yPercent: -115,
        opacity: 0,
        duration: 0.34,
        ease: 'power3.inOut',
      },
      0.08,
    );
  }

  if (layers.fromWords.length > 0) {
    const wordSpan = 0.24;
    const perWordStag =
      layers.fromWords.length > 1
        ? Math.min(0.035, 0.14 / (layers.fromWords.length - 1))
        : 0;
    tl.to(
      layers.fromWords,
      {
        yPercent: -112,
        opacity: 0,
        duration: wordSpan,
        stagger: perWordStag,
        ease: 'power3.inOut',
      },
      0.08,
    );
  }

  if (layers.fromLines.length > 0) {
    const lineSpan = 0.26;
    const perLineStag =
      layers.fromLines.length > 1
        ? Math.min(0.055, 0.12 / (layers.fromLines.length - 1))
        : 0;
    tl.to(
      layers.fromLines,
      {
        yPercent: -110,
        opacity: 0,
        duration: lineSpan,
        stagger: perLineStag,
        ease: 'power2.inOut',
      },
      0.12,
    );
  }

  // --- Incoming phase (0.44 -> 0.94, fully settled before tail of spring snap) ---
  if (!sameStatus && layers.toStatus) {
    tl.to(
      layers.toStatus,
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.34,
        ease: 'power3.inOut',
      },
      0.5,
    );
  } else if (sameStatus && layers.toStatus && layers.fromStatus) {
    // Keep shared status rock-steady with zero vertical movement or flicker
    tl.set(layers.fromStatus, { opacity: 1, yPercent: 0 }, 0.5);
    tl.set(layers.toStatus, { opacity: 0, yPercent: 0 }, 0.5);
  }

  if (layers.toWords.length > 0) {
    const wordSpan = 0.28;
    const perWordStag =
      layers.toWords.length > 1
        ? Math.min(0.035, 0.16 / (layers.toWords.length - 1))
        : 0;
    tl.to(
      layers.toWords,
      {
        yPercent: 0,
        opacity: 1,
        duration: wordSpan,
        stagger: perWordStag,
        ease: 'power3.inOut',
      },
      0.44,
    );
  }

  if (layers.toLines.length > 0) {
    const lineSpan = 0.28;
    const perLineStag =
      layers.toLines.length > 1
        ? Math.min(0.055, 0.14 / (layers.toLines.length - 1))
        : 0;
    tl.to(
      layers.toLines,
      {
        yPercent: 0,
        opacity: 1,
        duration: lineSpan,
        stagger: perLineStag,
        ease: 'power2.out',
      },
      0.52,
    );
  }

  // Anchor timeline length at exact 1.00 so progress [0..1] matches slot fraction 1:1
  tl.set({}, {}, 1.0);
  tl.progress(0);

  return tl;
}
