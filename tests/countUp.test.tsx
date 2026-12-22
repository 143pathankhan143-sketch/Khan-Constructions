import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CountUp } from '../src/components/CountUp';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('CountUp', () => {
  it('displays final verified text initially in count mode for SSR/SEO safety', () => {
    render(<CountUp to={500} suffix="+" mode="count" reducedMotion={true} />);
    expect(screen.getByText('500+')).toBeVisible();
  });

  it('renders sr-only final text and aria-hidden odometer slots in roll mode', () => {
    const { container } = render(
      <CountUp to={30} suffix="+ Years" mode="roll" reducedMotion={true} />,
    );
    const srOnly = container.querySelector('.sr-only');
    expect(srOnly?.textContent).toBe('30+ Years');
    const visual = container.querySelector('[aria-hidden="true"]');
    expect(visual).not.toBeNull();
    expect(container.querySelectorAll('filter').length).toBe(2);
  });

  it('animates from start value to target value in count mode when visible', () => {
    let now = 0;
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const onStart = vi.fn();
    const onEnd = vi.fn();

    render(
      <CountUp
        to={500}
        from={0}
        suffix="+"
        mode="count"
        duration={1}
        trigger="load"
        reducedMotion={false}
        onStart={onStart}
        onEnd={onEnd}
      />,
    );

    expect(onStart).toHaveBeenCalledTimes(1);
    expect(screen.getByText('0+')).toBeVisible();

    act(() => {
      now = 500;
      rafCallbacks.shift()?.(now);
    });

    const midText = screen.getByText(/^\d+\+$/).textContent ?? '0+';
    const midValue = parseInt(midText, 10);
    expect(midValue).toBeGreaterThan(0);
    expect(midValue).toBeLessThan(500);

    act(() => {
      now = 1100;
      rafCallbacks.shift()?.(now);
    });

    expect(screen.getByText('500+')).toBeVisible();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('does not animate when reducedMotion is true', () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame');
    render(
      <CountUp
        to={30}
        suffix="+ Years"
        mode="count"
        trigger="load"
        reducedMotion={true}
      />,
    );
    expect(screen.getByText('30+ Years')).toBeVisible();
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it('supports replayOnHover after initial completion', () => {
    let now = 0;
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const onStart = vi.fn();
    render(
      <CountUp
        to={30}
        from={0}
        suffix="+"
        mode="count"
        duration={0.5}
        trigger="load"
        replayOnHover
        reducedMotion={false}
        onStart={onStart}
      />,
    );

    expect(onStart).toHaveBeenCalledTimes(1);

    // Finish initial run
    act(() => {
      now = 600;
      rafCallbacks.shift()?.(now);
    });
    expect(screen.getByText('30+')).toBeVisible();

    // Hover replays animation
    fireEvent.pointerEnter(screen.getByText('30+'));
    expect(onStart).toHaveBeenCalledTimes(2);
  });
});
