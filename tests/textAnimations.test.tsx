import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createHeroTextTimeline } from '../src/animations/heroTextTimeline';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
} from '../src/animations/motionTokens';
import { clampCounterDuration } from '../src/animations/numberCounter';
import { AnimatedCounter } from '../src/components/animations/AnimatedCounter';
import { ScrollFillText } from '../src/components/animations/ScrollFillText';
import { Header } from '../src/components/Header';
import { HeroStory } from '../src/components/HeroStory';
import { AboutSection } from '../src/sections/AboutSection';
import { ProjectsShowcaseSection } from '../src/sections/ProjectsShowcaseSection';

describe('Premium Motion Tokens & Typography Animation Architecture', () => {
  it('defines unified easing, duration, stagger tokens and counter bounds', () => {
    expect(MOTION_EASE.primary).toBe('power3.out');
    expect(MOTION_EASE.cinematic).toBe('power4.out');
    expect(MOTION_EASE.soft).toBe('power2.out');
    expect(MOTION_EASE.exit).toBe('power2.in');
    expect(MOTION_EASE.scrub).toBe('none');

    expect(MOTION_DURATION.largeHeading).toBeGreaterThanOrEqual(0.8);
    expect(MOTION_DURATION.largeHeading).toBeLessThanOrEqual(1.1);
    expect(MOTION_DURATION.sectionHeading).toBeGreaterThanOrEqual(0.7);
    expect(MOTION_DURATION.sectionHeading).toBeLessThanOrEqual(0.95);
    expect(MOTION_STAGGER.words).toBeGreaterThanOrEqual(0.04);
    expect(MOTION_STAGGER.words).toBeLessThanOrEqual(0.08);
    expect(MOTION_STAGGER.lines).toBeGreaterThanOrEqual(0.08);
    expect(MOTION_STAGGER.lines).toBeLessThanOrEqual(0.14);

    expect(clampCounterDuration(0.5)).toBe(1.4);
    expect(clampCounterDuration(1.6)).toBe(1.6);
    expect(clampCounterDuration(4.0)).toBe(1.8);
  });

  it('renders Header navigation links with underline-from-left CSS class and active aria-current', () => {
    render(
      <Header activeNavId="services" onNavigate={vi.fn()} onDiscussProject={vi.fn()} />,
    );
    const active = screen.getByRole('link', { name: 'Services' });
    expect(active).toHaveClass('kc-nav-link');
    expect(active).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveClass('kc-nav-link');
  });

  it('coordinates all 4 hero stages reversibly with single h1 anchored in scrub mode', () => {
    const { container } = render(
      <HeroStory
        activeStageIndex={0}
        onStartProject={vi.fn()}
        layout="desktop"
        scrubControlled={true}
      />,
    );

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(container.querySelectorAll('[data-hero-stage]')).toHaveLength(4);
    expect(container.querySelectorAll('[data-hero-stage="finishing"] [data-hero-word]')).toHaveLength(4);

    const handle = createHeroTextTimeline(container, {
      isDesktop: true,
      reducedMotion: false,
    });

    // Forward scrub across all 4 stages
    handle.setProgress(0);
    const s1 = container.querySelector('[data-hero-stage="foundation"]') as HTMLElement;
    const s2 = container.querySelector('[data-hero-stage="structure"]') as HTMLElement;
    const s3 = container.querySelector('[data-hero-stage="finishing"]') as HTMLElement;
    const s4 = container.querySelector('[data-hero-stage="completion"]') as HTMLElement;

    expect(Number(s1.style.opacity || '1')).toBeGreaterThan(0.9);
    expect(s2.style.opacity).toBe('0');

    handle.setProgress(0.35);
    expect(s1.style.opacity).toBe('0');
    expect(Number(s2.style.opacity)).toBeCloseTo(1, 2);

    handle.setProgress(0.72);
    expect(s2.style.opacity).toBe('0');
    expect(Number(s3.style.opacity)).toBeCloseTo(1, 2);

    handle.setProgress(0.95);
    expect(s3.style.opacity).toBe('0');
    expect(Number(s4.style.opacity)).toBeCloseTo(1, 2);

    // Reverse scrub restores exact earlier stage cleanly
    handle.setProgress(0.05);
    expect(Number(s1.style.opacity)).toBeCloseTo(1, 2);
    expect(s4.style.opacity).toBe('0');

    handle.destroy();
  });

  it('renders Selected Works scroll-fill segments with exact 100+ verified metric', () => {
    const { container } = render(
      <ProjectsShowcaseSection reducedMotion={true} onRequestPortfolio={vi.fn()} />,
    );
    expect(container.querySelectorAll('[data-fill-segment]')).toHaveLength(2);
    expect(container.querySelector('[data-fill-solid]')?.textContent).toBe('100+');
    expect(screen.getByRole('heading', { name: /100\+ Completed Projects.*Decades of Trust/i })).toBeVisible();
  });

  it('renders ScrollFillText reduced-motion safe without hiding text', () => {
    const { container } = render(
      <ScrollFillText reducedMotion={true}>
        <span data-fill-segment="" className="kc-fill-segment">
          Completed Projects.
        </span>
      </ScrollFillText>,
    );
    expect(container.textContent).toContain('Completed Projects.');
  });

  it('renders AnimatedCounter with tabular-nums and sr-only final label', () => {
    const { container } = render(
      <AnimatedCounter to={100} suffix="+" reducedMotion={true} />,
    );
    expect(container.firstElementChild).toHaveClass('tabular-nums');
    expect(container.querySelector('.sr-only')?.textContent).toBe('100+');
  });

  it('renders AboutSection founder underline and pillar title markers', () => {
    const { container } = render(<AboutSection reducedMotion={true} />);
    expect(container.querySelector('.kc-founder-underline')).not.toBeNull();
    expect(container.querySelectorAll('[data-pillar-title]')).toHaveLength(4);
  });
});
