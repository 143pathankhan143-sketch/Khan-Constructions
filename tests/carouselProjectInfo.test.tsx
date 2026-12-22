import { act, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  computeVelocityDamping,
  createCarouselTextTimeline,
  resolveCarouselPair,
  wrapIndex,
} from '../src/animations/carouselTextSync';
import {
  CarouselProjectInfo,
  type CarouselProjectInfoHandle,
} from '../src/components/CarouselProjectInfo';
import { PORTFOLIO_ITEMS } from '../src/data/portfolio';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('carouselTextSync math & choreography', () => {
  it('wraps indices circularly in both directions', () => {
    expect(wrapIndex(0, 14)).toBe(0);
    expect(wrapIndex(14, 14)).toBe(0);
    expect(wrapIndex(-1, 14)).toBe(13);
    expect(wrapIndex(-15, 14)).toBe(13);
    expect(wrapIndex(29, 14)).toBe(1);
  });

  it('resolves continuous drag positions across 0%, 25%, 50%, 75%, and 100%', () => {
    expect(resolveCarouselPair(0, 14)).toMatchObject({
      fromIndex: 0,
      toIndex: 1,
      fromSlot: 0,
      t: 0,
      activeIndex: 0,
    });
    expect(resolveCarouselPair(0.25, 14)).toMatchObject({
      fromIndex: 0,
      toIndex: 1,
      t: 0.25,
      activeIndex: 0,
    });
    expect(resolveCarouselPair(0.5, 14)).toMatchObject({
      fromIndex: 0,
      toIndex: 1,
      t: 0.5,
      activeIndex: 1,
    });
    expect(resolveCarouselPair(0.75, 14)).toMatchObject({
      fromIndex: 0,
      toIndex: 1,
      t: 0.75,
      activeIndex: 1,
    });
    expect(resolveCarouselPair(1.0, 14)).toMatchObject({
      fromIndex: 1,
      toIndex: 2,
      fromSlot: 1,
      t: 0,
      activeIndex: 1,
    });
  });

  it('handles circular wraparound between Project 14 and Project 1 in both directions', () => {
    const forwardWrap = resolveCarouselPair(13.6, 14);
    expect(forwardWrap.fromIndex).toBe(13);
    expect(forwardWrap.toIndex).toBe(0);
    expect(forwardWrap.activeIndex).toBe(0);
    expect(forwardWrap.t).toBeCloseTo(0.6, 4);

    const backwardWrap = resolveCarouselPair(-0.4, 14);
    expect(backwardWrap.fromIndex).toBe(13);
    expect(backwardWrap.toIndex).toBe(0);
    expect(backwardWrap.activeIndex).toBe(0);
    expect(backwardWrap.t).toBeCloseTo(0.6, 4);

    const backwardPastHalf = resolveCarouselPair(-0.65, 14);
    expect(backwardPastHalf.fromIndex).toBe(13);
    expect(backwardPastHalf.toIndex).toBe(0);
    expect(backwardPastHalf.activeIndex).toBe(13);
    expect(backwardPastHalf.t).toBeCloseTo(0.35, 4);
  });

  it('applies subtle velocity damping only above rapid flick threshold', () => {
    expect(computeVelocityDamping(0)).toBe(1);
    expect(computeVelocityDamping(2.8)).toBe(1);
    expect(computeVelocityDamping(-3.0)).toBe(1);
    expect(computeVelocityDamping(5.0)).toBeLessThan(1);
    expect(computeVelocityDamping(5.0)).toBeGreaterThanOrEqual(0.32);
    expect(computeVelocityDamping(20.0)).toBe(0.32);
  });

  it('builds a paused bidirectional timeline that freezes at midpoint and keeps identical status steady', () => {
    const makeEl = () => document.createElement('span');
    const fromStatus = makeEl();
    const toStatus = makeEl();
    const fromWords = [makeEl(), makeEl()];
    const toWords = [makeEl(), makeEl()];
    const fromLines = [makeEl()];
    const toLines = [makeEl()];

    const tl = createCarouselTextTimeline(
      { fromStatus, toStatus, fromWords, toWords, fromLines, toLines },
      { sameStatus: true },
    );

    expect(tl.paused()).toBe(true);
    expect(tl.duration()).toBeCloseTo(1, 3);

    tl.progress(0);
    expect(fromStatus.style.opacity).toBe('1');
    expect(toStatus.style.opacity).toBe('0');

    // Freeze halfway: shared status never flickers or exits
    tl.progress(0.5);
    expect(fromStatus.style.opacity).toBe('1');
    expect(toStatus.style.opacity).toBe('0');

    // Outgoing words are gone behind mask while incoming are still masked out / just starting
    expect(Number(fromWords[0].style.opacity)).toBeLessThan(0.05);

    // Full settle reveals incoming 100%
    tl.progress(1);
    expect(Number(toWords[0].style.opacity)).toBe(1);
    expect(Number(toWords[1].style.opacity)).toBe(1);
    expect(Number(toLines[0].style.opacity)).toBe(1);

    // Reverse drag restores outgoing cleanly
    tl.progress(0);
    expect(Number(fromWords[0].style.opacity)).toBe(1);
    expect(Number(toWords[0].style.opacity)).toBe(0);

    tl.kill();
  });
});

describe('CarouselProjectInfo component', () => {
  it('renders NumberFlow counter, stationary / 14, and a single accessible semantic project readout', () => {
    const { container } = render(
      <CarouselProjectInfo
        items={PORTFOLIO_ITEMS}
        activeIndex={0}
        reducedMotion={false}
      />,
    );

    expect(container.textContent).toContain('01');
    expect(container.textContent).toContain('/ 14');

    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(PORTFOLIO_ITEMS[0].title);

    // Decorative animation layer stays hidden from assistive technology
    const visualLayer = container.querySelector('[aria-hidden="true"]');
    expect(visualLayer).toBeTruthy();
  });

  it('scrubs forward, freezes mid-transition, reverses, and wraps 14 -> 01 without stale text', () => {
    const ref = createRef<CarouselProjectInfoHandle>();
    const { container } = render(
      <CarouselProjectInfo
        ref={ref}
        items={PORTFOLIO_ITEMS}
        activeIndex={0}
        reducedMotion={false}
      />,
    );

    const stage = container.querySelector('[data-testid="carousel-project-info"]') as HTMLElement;

    // 1. Mid-drag forward (hold at 45%)
    act(() => {
      ref.current?.update({
        position: 0.45,
        target: 0.45,
        velocity: 0,
        isDragging: true,
        count: PORTFOLIO_ITEMS.length,
      });
    });
    expect(stage.style.opacity).toBe('1');
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      PORTFOLIO_ITEMS[0].title,
    );

    // 2. Rapid multi-project jump straight to Project 06 (skipping 02..05)
    act(() => {
      ref.current?.update({
        position: 5.0,
        target: 5.0,
        velocity: 6.5,
        isDragging: false,
        count: PORTFOLIO_ITEMS.length,
      });
    });
    // Settles immediately to Project 06 once distance to target <= 1.0
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      PORTFOLIO_ITEMS[5].title,
    );
    expect(stage.style.opacity).toBe('1');

    // 3. Forward circular wraparound: Project 14 (13) -> Project 01 (14)
    act(() => {
      ref.current?.update({
        position: 13.7,
        target: 14.0,
        velocity: 0.8,
        isDragging: false,
        count: PORTFOLIO_ITEMS.length,
      });
    });
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      PORTFOLIO_ITEMS[0].title,
    );

    // 4. Backward circular wraparound: Project 01 (0) -> Project 14 (-1)
    act(() => {
      ref.current?.update({
        position: -0.9,
        target: -1.0,
        velocity: -0.6,
        isDragging: false,
        count: PORTFOLIO_ITEMS.length,
      });
    });
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      PORTFOLIO_ITEMS[13].title,
    );
  });

  it('respects reducedMotion with instant swap and no transition wrapper', () => {
    const ref = createRef<CarouselProjectInfoHandle>();
    const { container } = render(
      <CarouselProjectInfo
        ref={ref}
        items={PORTFOLIO_ITEMS}
        activeIndex={0}
        reducedMotion={true}
      />,
    );

    const stage = container.querySelector('[data-testid="carousel-project-info"]') as HTMLElement;
    expect(stage.style.transition).toBe('');

    act(() => {
      ref.current?.update({
        position: 3.0,
        target: 3.0,
        velocity: 0,
        isDragging: false,
        count: PORTFOLIO_ITEMS.length,
      });
    });
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      PORTFOLIO_ITEMS[3].title,
    );
  });

  it('animates status changes, skips identical consecutive status flicker, and resets cleanly on category change', () => {
    const makeEl = () => document.createElement('span');
    const diffFromStatus = makeEl();
    const diffToStatus = makeEl();
    const diffTl = createCarouselTextTimeline(
      {
        fromStatus: diffFromStatus,
        toStatus: diffToStatus,
        fromWords: [makeEl()],
        toWords: [makeEl()],
        fromLines: [makeEl()],
        toLines: [makeEl()],
      },
      { sameStatus: false },
    );

    diffTl.progress(0);
    expect(Number(diffFromStatus.style.opacity)).toBe(1);
    expect(Number(diffToStatus.style.opacity)).toBe(0);
    diffTl.progress(0.5);
    expect(Number(diffFromStatus.style.opacity)).toBeLessThan(0.05);
    diffTl.progress(1);
    expect(Number(diffToStatus.style.opacity)).toBe(1);
    diffTl.kill();

    const ref = createRef<CarouselProjectInfoHandle>();
    const { container, rerender } = render(
      <CarouselProjectInfo
        ref={ref}
        items={PORTFOLIO_ITEMS}
        activeIndex={0}
        reducedMotion={false}
      />,
    );

    // Jump to Project 06 first
    act(() => {
      ref.current?.update({
        position: 5.0,
        target: 5.0,
        velocity: 0,
        isDragging: false,
        count: PORTFOLIO_ITEMS.length,
      });
    });
    expect(container.textContent).toContain('06');

    // Repeating same resting slot (e.g. clicking already-active photo) keeps exact text steady
    act(() => {
      ref.current?.update({
        position: 5.0,
        target: 5.0,
        velocity: 0,
        isDragging: false,
        count: PORTFOLIO_ITEMS.length,
      });
    });
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      PORTFOLIO_ITEMS[5].title,
    );

    // Switch to Completed Buildings subset (2 items)
    const completedSubset = PORTFOLIO_ITEMS.filter((item) => item.category === 'completed');
    rerender(
      <CarouselProjectInfo
        ref={ref}
        items={completedSubset}
        activeIndex={0}
        reducedMotion={false}
      />,
    );
    expect(container.textContent).toContain('01');
    expect(container.textContent).toContain('/ 02');
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      completedSubset[0].title,
    );
  });
});
