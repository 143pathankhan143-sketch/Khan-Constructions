/**
 * Central motion design tokens for Khan Constructions.
 * All GSAP timelines, CSS micro-interactions, and ScrollTrigger reveals
 * share these values for restrained, architecturally precise choreography.
 */

export const MOTION_EASE = {
  primary: 'power3.out',
  cinematic: 'power4.out',
  soft: 'power2.out',
  exit: 'power2.in',
  hover: 'power2.out',
  scrub: 'none',
} as const;

export const MOTION_DURATION = {
  largeHeading: 0.95,
  largeHeadingFinal: 1.05,
  sectionHeading: 0.85,
  contactHeading: 0.9,
  founderName: 0.8,
  founderUnderline: 0.6,
  label: 0.4,
  supporting: 0.55,
  cardEntrance: 0.55,
  cardTitle: 0.4,
  filterTransition: 0.25,
  projectTitle: 0.5,
  pillar: 0.5,
  button: 0.25,
  navHover: 0.28,
  counterMin: 1.4,
  counterDefault: 1.6,
  counterMax: 1.8,
} as const;

export const MOTION_STAGGER = {
  words: 0.065,
  lines: 0.11,
  sectionLines: 0.1,
  aboutLines: 0.12,
  paragraphs: 0.12,
  cards: 0.075,
  pillars: 0.1,
  digits: 0.075,
} as const;

export const MOTION_DISTANCE = {
  desktop: {
    supportingY: 14,
    cardY: 24,
    cardTitleY: 12,
    projectTitleY: 14,
    paragraphY: 12,
    pillarY: 16,
    heroExitY: -22,
    heroEnterY: 28,
    heroWordY: 18,
    heroWordBlur: 3,
  },
  mobile: {
    supportingY: 10,
    cardY: 16,
    cardTitleY: 8,
    projectTitleY: 10,
    paragraphY: 8,
    pillarY: 10,
    heroExitY: -14,
    heroEnterY: 16,
    heroWordY: 10,
    heroWordBlur: 0,
  },
} as const;

export const SCROLL_TRIGGERS = {
  servicesStart: 'top 82%',
  projectsFillStart: 'top 85%',
  projectsFillEnd: 'top 45%',
  aboutStart: 'top 82%',
  contactStart: 'top 84%',
  cardsBatchStart: 'top 88%',
} as const;

/** Returns true on mobile/portrait-tablet viewports (< 1024px). */
export function isCompactViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  const mq = window.matchMedia('(min-width: 1024px)');
  return mq ? !mq.matches : false;
}

/** Scales a desktop duration by ~25% down on compact mobile viewports. */
export function getResponsiveDuration(desktopDuration: number): number {
  return isCompactViewport() ? Number((desktopDuration * 0.75).toFixed(3)) : desktopDuration;
}

/** Returns responsive motion distances (mobile disables blur and shortens travel). */
export function getResponsiveDistances() {
  return isCompactViewport() ? MOTION_DISTANCE.mobile : MOTION_DISTANCE.desktop;
}
