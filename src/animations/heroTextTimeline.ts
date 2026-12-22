import gsap from 'gsap';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  getResponsiveDistances,
  getResponsiveDuration,
} from './motionTokens';

export interface HeroTextTimelineHandle {
  /** Synchronizes hero typography instantaneously to normalized ScrollTrigger progress [0..1]. */
  setProgress: (progress: number) => void;
  /** Plays the Stage 1 Foundation entrance once on fresh load at the top of the page. */
  playIntroIfTop: () => void;
  /** Kills all tweens and restores clean DOM styles on unmount. */
  destroy: () => void;
}

/**
 * Single coordinated, fully reversible hero typography timeline driven by the
 * existing HeroSection ScrollTrigger progress [0..1] (zero extra pins or clocks).
 *
 * Calibrated construction stage thresholds (matching src/data/constructionStages.ts):
 * - 0.00 – 0.15 : Foundation ("Every Legacy Begins / with a Strong Foundation.")
 * - 0.15 – 0.57 : Structure  ("Strength in / Every Structure.")
 * - 0.57 – 0.83 : Finishing  ("Precision in / Every Detail.")
 * - 0.83 – 1.00 : Completion ("Built to Last / Generations.")
 */
export function createHeroTextTimeline(
  container: HTMLElement,
  options: { isDesktop: boolean; reducedMotion: boolean },
): HeroTextTimelineHandle {
  const { isDesktop, reducedMotion } = options;

  if (typeof window === 'undefined' || reducedMotion) {
    return {
      setProgress: () => {},
      playIntroIfTop: () => {},
      destroy: () => {},
    };
  }

  const dist = getResponsiveDistances();
  const useBlurOnFinishing = isDesktop && dist.heroWordBlur > 0;
  let introPlayed = false;
  let introTween: gsap.core.Timeline | null = null;
  let currentProgress = 0;

  const qStage = (id: string) =>
    container.querySelector<HTMLElement>(`[data-hero-stage="${id}"]`);

  const s1 = qStage('foundation');
  const s2 = qStage('structure');
  const s3 = qStage('finishing');
  const s4 = qStage('completion');

  if (!s1 && !s2 && !s3 && !s4) {
    return {
      setProgress: () => {},
      playIntroIfTop: () => {},
      destroy: () => {},
    };
  }

  const lineInners = (el: HTMLElement | null) =>
    el ? Array.from(el.querySelectorAll<HTMLElement>('[data-hero-line]')) : [];
  const wordsOf = (el: HTMLElement | null) =>
    el ? Array.from(el.querySelectorAll<HTMLElement>('[data-hero-word]')) : [];
  const partOf = (el: HTMLElement | null, name: string) =>
    el?.querySelector<HTMLElement>(`[data-hero-part="${name}"]`) ?? null;

  const s1Eyebrow = partOf(s1, 'eyebrow');
  const s1Lines = lineInners(s1);
  const s1Desc = partOf(s1, 'desc');

  const s2Eyebrow = partOf(s2, 'eyebrow');
  const s2Lines = lineInners(s2);
  const s2Desc = partOf(s2, 'desc');

  const s3Eyebrow = partOf(s3, 'eyebrow');
  const s3Words = wordsOf(s3);
  const s3Desc = partOf(s3, 'desc');

  const s4Eyebrow = partOf(s4, 'eyebrow');
  const s4Primary = partOf(s4, 'line-primary');
  const s4Accent = partOf(s4, 'line-accent');
  const s4Support = partOf(s4, 'support');
  const s4Desc = partOf(s4, 'desc');
  const s4Cta = partOf(s4, 'cta');

  // Master paused timeline normalized strictly over duration 1.0 (1 unit == 100% hero scroll)
  const tl = gsap.timeline({ paused: true, defaults: { ease: MOTION_EASE.scrub } });

  // Deterministic initial states for Stages 2, 3, 4 (Stage 1 starts visible unless intro plays)
  if (s1) gsap.set(s1, { autoAlpha: 1, y: 0 });
  if (s2) gsap.set(s2, { autoAlpha: 0, y: 0 });
  if (s3) gsap.set(s3, { autoAlpha: 0, y: 0 });
  if (s4) gsap.set(s4, { autoAlpha: 0, y: 0 });

  // --- Stage 1 Exit (0.112 -> 0.155) ---
  if (s1) {
    tl.fromTo(
      s1,
      { autoAlpha: 1, y: 0 },
      {
        autoAlpha: 0,
        y: dist.heroExitY,
        duration: 0.043,
        ease: 'power2.in',
        immediateRender: false,
      },
      0.112,
    );
  }

  // --- Stage 2 Structure Entrance (0.145 -> 0.215), Hold (0.215 -> 0.525), Exit (0.525 -> 0.575) ---
  if (s2) {
    tl.set(s2, { autoAlpha: 1 }, 0.145);
    if (s2Eyebrow) {
      tl.fromTo(
        s2Eyebrow,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.032,
          ease: 'power2.out',
          immediateRender: false,
        },
        0.145,
      );
    }
    if (s2Lines.length > 0) {
      tl.fromTo(
        s2Lines,
        { y: dist.heroEnterY, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.048,
          stagger: 0.012,
          ease: 'power3.out',
          immediateRender: false,
        },
        0.148,
      );
    }
    if (s2Desc) {
      tl.fromTo(
        s2Desc,
        { opacity: 0, y: dist.supportingY },
        {
          opacity: 1,
          y: 0,
          duration: 0.036,
          ease: 'power2.out',
          immediateRender: false,
        },
        0.175,
      );
    }
    tl.fromTo(
      s2,
      { autoAlpha: 1, y: 0 },
      {
        autoAlpha: 0,
        y: dist.heroExitY,
        duration: 0.05,
        ease: 'power2.in',
        immediateRender: false,
      },
      0.525,
    );
  }

  // --- Stage 3 Finishing Entrance (0.562 -> 0.642) word-by-word, Hold (0.642 -> 0.785), Exit (0.785 -> 0.835) ---
  if (s3) {
    tl.set(s3, { autoAlpha: 1 }, 0.562);
    if (s3Eyebrow) {
      tl.fromTo(
        s3Eyebrow,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.03,
          ease: 'power2.out',
          immediateRender: false,
        },
        0.562,
      );
    }
    if (s3Words.length > 0) {
      const fromVars: gsap.TweenVars = { y: dist.heroWordY, opacity: 0 };
      const toVars: gsap.TweenVars = {
        y: 0,
        opacity: 1,
        duration: 0.038,
        stagger: 0.012,
        ease: 'power3.out',
        immediateRender: false,
      };
      if (useBlurOnFinishing) {
        fromVars.filter = `blur(${dist.heroWordBlur}px)`;
        toVars.filter = 'blur(0px)';
      }
      tl.fromTo(s3Words, fromVars, toVars, 0.566);
    }
    if (s3Desc) {
      tl.fromTo(
        s3Desc,
        { opacity: 0, y: dist.supportingY },
        {
          opacity: 1,
          y: 0,
          duration: 0.036,
          ease: 'power2.out',
          immediateRender: false,
        },
        0.602,
      );
    }
    tl.fromTo(
      s3,
      { autoAlpha: 1, y: 0 },
      {
        autoAlpha: 0,
        y: dist.heroExitY,
        duration: 0.048,
        ease: 'power2.in',
        immediateRender: false,
      },
      0.785,
    );
  }

  // --- Stage 4 Completion Grand Reveal (0.822 -> 0.916), Stable Hold (0.916 -> 1.00) ---
  if (s4) {
    tl.set(s4, { autoAlpha: 1 }, 0.822);
    if (s4Eyebrow) {
      tl.fromTo(
        s4Eyebrow,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.028,
          ease: 'power2.out',
          immediateRender: false,
        },
        0.822,
      );
    }
    if (s4Primary) {
      tl.fromTo(
        s4Primary,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.044,
          ease: 'power4.out',
          immediateRender: false,
        },
        0.826,
      );
    }
    if (s4Accent) {
      tl.fromTo(
        s4Accent,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.056,
          ease: 'power4.out',
          immediateRender: false,
        },
        0.84,
      );
    }
    if (s4Support) {
      tl.fromTo(
        s4Support,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.032,
          ease: 'power2.out',
          immediateRender: false,
        },
        0.868,
      );
    }
    if (s4Desc) {
      tl.fromTo(
        s4Desc,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.032,
          ease: 'power2.out',
          immediateRender: false,
        },
        0.88,
      );
    }
    if (s4Cta) {
      tl.fromTo(
        s4Cta,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.032,
          ease: 'power3.out',
          immediateRender: false,
        },
        0.888,
      );
    }
  }

  // Anchor timeline length at exact 1.00 so progress [0..1] matches hero ScrollTrigger 1:1
  tl.set({}, {}, 1.0);

  const playIntroIfTop = () => {
    if (introPlayed || currentProgress > 0.015 || window.scrollY > 10) {
      return;
    }
    introPlayed = true;

    const headDur = getResponsiveDuration(MOTION_DURATION.largeHeading);
    const lineStag = isDesktop ? MOTION_STAGGER.lines : MOTION_STAGGER.lines * 0.72;
    const descDur = getResponsiveDuration(MOTION_DURATION.supporting);

    introTween = gsap.timeline({
      onComplete: () => {
        introTween = null;
      },
    });

    if (s1Eyebrow) {
      introTween.fromTo(
        s1Eyebrow,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.4, ease: MOTION_EASE.soft, clearProps: 'transform,opacity' },
        0,
      );
    }
    if (s1Lines.length > 0) {
      introTween.fromTo(
        s1Lines,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: headDur,
          stagger: lineStag,
          ease: MOTION_EASE.cinematic,
          clearProps: 'transform,opacity',
        },
        0.04,
      );
    }
    if (s1Desc) {
      introTween.fromTo(
        s1Desc,
        { opacity: 0, y: dist.supportingY },
        {
          opacity: 1,
          y: 0,
          duration: descDur,
          ease: MOTION_EASE.soft,
          clearProps: 'transform,opacity',
        },
        0.34,
      );
    }
  };

  const setProgress = (rawProgress: number) => {
    const p = Math.min(1, Math.max(0, rawProgress));
    currentProgress = p;

    // If user starts scrolling while the fresh-load intro is playing, hand control cleanly to scroll
    if (p > 0.015 && introTween) {
      introTween.kill();
      introTween = null;
      if (s1Eyebrow) gsap.set(s1Eyebrow, { clearProps: 'transform,opacity' });
      if (s1Lines.length > 0) gsap.set(s1Lines, { clearProps: 'transform,opacity' });
      if (s1Desc) gsap.set(s1Desc, { clearProps: 'transform,opacity' });
    }

    tl.progress(p);
  };

  // Sync immediately to 0 before first paint
  tl.progress(0);

  return {
    setProgress,
    playIntroIfTop,
    destroy: () => {
      introTween?.kill();
      introTween = null;
      tl.kill();
      const all = [s1, s2, s3, s4].filter(Boolean) as HTMLElement[];
      if (all.length > 0) {
        gsap.set(all, { clearProps: 'all' });
      }
      const allChildren = container.querySelectorAll<HTMLElement>(
        '[data-hero-line], [data-hero-word], [data-hero-part]',
      );
      if (allChildren.length > 0) {
        gsap.set(allChildren, { clearProps: 'transform,opacity,filter' });
      }
    },
  };
}
