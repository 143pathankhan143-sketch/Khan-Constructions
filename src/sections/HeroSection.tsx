import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { createHeroTimeline, type HeroTimelineHandle } from '../animations/heroTimeline';
import {
  createHeroTextTimeline,
  type HeroTextTimelineHandle,
} from '../animations/heroTextTimeline';
import { ConstructionCanvas } from '../components/ConstructionCanvas';
import { ConstructionProgress } from '../components/ConstructionProgress';
import { HeroStory } from '../components/HeroStory';
import { CONSTRUCTION_STAGES } from '../data/constructionStages';
import { useImageSequence } from '../hooks/useImageSequence';
import {
  getStageForProgress,
  mapProgressToFrame,
} from '../lib/frameMapping';

interface HeroSectionProps {
  reducedMotion: boolean;
  onStartProject: () => void;
  onScrollToY: (y: number) => void;
  onStageProgressChange: (stageIndex: number, progress: number) => void;
  timelineRef: React.MutableRefObject<HeroTimelineHandle | null>;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  reducedMotion,
  onStartProject,
  onScrollToY,
  onStageProgressChange,
  timelineRef,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const heroStoryRef = useRef<HTMLDivElement | null>(null);
  const heroTextRef = useRef<HeroTextTimelineHandle | null>(null);
  const progressTrackRef = useRef<HTMLDivElement | null>(null);
  const activeStageRef = useRef<number>(0);
  const completedRef = useRef<boolean>(false);

  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [staticPosterFrame, setStaticPosterFrame] = useState<number>(1);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktopViewport(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  // Sync stage when reduced-motion preference toggles dynamically on client
  useEffect(() => {
    if (reducedMotion) {
      activeStageRef.current = 3;
      completedRef.current = true;
      setActiveStageIndex(3);
      setIsCompleted(true);
      setStaticPosterFrame(240);
      if (progressTrackRef.current) {
        progressTrackRef.current.style.setProperty('--kc-progress', '1');
      }
    } else {
      activeStageRef.current = 0;
      completedRef.current = false;
      setActiveStageIndex(0);
      setIsCompleted(false);
      setStaticPosterFrame(1);
    }
  }, [reducedMotion]);

  const {
    canvasRef,
    totalFrames,
    isFirstFrameReady,
    isCanvasSupported,
    requestFrame,
  } = useImageSequence({
    enabled: !reducedMotion,
    initialFrame: 1,
  });

  // Track totalFrames ref for the ScrollTrigger callback without re-creating the pin
  const totalFramesRef = useRef(totalFrames);
  useEffect(() => {
    totalFramesRef.current = totalFrames;
  }, [totalFrames]);

  const handleProgress = useCallback(
    (progress: number, direction: -1 | 0 | 1) => {
      const targetFrame = mapProgressToFrame(progress, totalFramesRef.current);
      requestFrame(targetFrame, direction);

      // Drive unified reversible hero text timeline on the same ScrollTrigger tick
      heroTextRef.current?.setProgress(progress);

      // Update horizontal bronze line directly without triggering React re-renders
      if (progressTrackRef.current) {
        progressTrackRef.current.style.setProperty(
          '--kc-progress',
          progress.toFixed(4),
        );
      }

      const stage = getStageForProgress(progress);
      if (stage.index !== activeStageRef.current) {
        activeStageRef.current = stage.index;
        setActiveStageIndex(stage.index);
      }

      const done = progress >= 0.92;
      if (done !== completedRef.current) {
        completedRef.current = done;
        setIsCompleted(done);
      }

      onStageProgressChange(stage.index, progress);
    },
    [onStageProgressChange, requestFrame],
  );

  // Mount single unified hero typography timeline before attaching ScrollTrigger
  useEffect(() => {
    if (reducedMotion || !isDesktopViewport || !heroStoryRef.current) {
      heroTextRef.current = null;
      return;
    }

    const textHandle = createHeroTextTimeline(heroStoryRef.current, {
      isDesktop: true,
      reducedMotion: false,
    });
    heroTextRef.current = textHandle;

    // Immediately sync to current ScrollTrigger progress on refresh/restore, or play intro once at top
    const existingSt = timelineRef.current?.scrollTrigger;
    const currentP = existingSt ? Math.min(1, Math.max(0, existingSt.progress)) : 0;
    if (currentP > 0.015) {
      textHandle.setProgress(currentP);
    } else {
      textHandle.playIntroIfTop();
    }

    return () => {
      textHandle.destroy();
      if (heroTextRef.current === textHandle) {
        heroTextRef.current = null;
      }
    };
  }, [isDesktopViewport, reducedMotion, timelineRef]);

  // Mount pinned GSAP ScrollTrigger timeline when motion is allowed
  useEffect(() => {
    if (reducedMotion || !heroRef.current) {
      timelineRef.current = null;
      return;
    }

    const handle = createHeroTimeline({
      trigger: heroRef.current,
      scrollMultiplier: 4,
      scrub: 0.12,
      onProgress: handleProgress,
    });
    timelineRef.current = handle;

    return () => {
      handle.destroy();
      if (timelineRef.current === handle) {
        timelineRef.current = null;
      }
    };
  }, [handleProgress, reducedMotion, timelineRef]);

  const handleSelectStage = useCallback(
    (stageIndex: number) => {
      const stage = CONSTRUCTION_STAGES[stageIndex];
      if (!stage) return;

      if (reducedMotion) {
        activeStageRef.current = stage.index;
        completedRef.current = stage.index === 3;
        setActiveStageIndex(stage.index);
        setIsCompleted(stage.index === 3);
        setStaticPosterFrame(stage.anchorFrame);
        if (progressTrackRef.current) {
          progressTrackRef.current.style.setProperty(
            '--kc-progress',
            String(stage.index / (CONSTRUCTION_STAGES.length - 1)),
          );
        }
        onStageProgressChange(stage.index, stage.jumpProgress);
        return;
      }

      const handle = timelineRef.current;
      if (!handle) return;
      const y = handle.getScrollYForProgress(stage.jumpProgress);
      onScrollToY(y);
    },
    [onScrollToY, onStageProgressChange, reducedMotion, timelineRef],
  );

  const handleScrollHintClick = useCallback(() => {
    if (isCompleted || reducedMotion) {
      onStartProject();
      return;
    }
    const nextStage = Math.min(activeStageIndex + 1, CONSTRUCTION_STAGES.length - 1);
    handleSelectStage(nextStage);
  }, [activeStageIndex, handleSelectStage, isCompleted, onStartProject, reducedMotion]);

  const activeStage = CONSTRUCTION_STAGES[activeStageIndex] ?? CONSTRUCTION_STAGES[0];

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Khan Constructions scroll-controlled building journey"
      className="kc-hero-viewport relative flex w-full flex-col justify-between overflow-hidden bg-[#0D0E12] lg:justify-start"
    >
      {/* Single stable ConstructionCanvas node across all breakpoints */}
      <div className="order-2 relative w-full shrink-0 aspect-[16/9] max-h-[48svh] lg:order-none lg:absolute lg:inset-0 lg:z-0 lg:aspect-auto lg:max-h-none lg:h-full">
        <ConstructionCanvas
          canvasRef={canvasRef}
          isFirstFrameReady={isFirstFrameReady}
          isCanvasSupported={isCanvasSupported}
          posterFrame={staticPosterFrame}
          interactive={!reducedMotion}
          className="h-full w-full"
        />
        {/* Subtle vertical edge feather strictly on compact layouts, keeping center razor sharp */}
        <div
          aria-hidden="true"
          className="kc-canvas-stage-blend pointer-events-none absolute inset-0 lg:hidden"
        />
      </div>

      {/* Desktop restrained left readability gradient keeping right-side building vivid */}
      <div
        aria-hidden="true"
        className="kc-hero-scrim-desktop pointer-events-none absolute inset-0 z-10 hidden lg:block"
      />

      {/* Mobile / Portrait Tablet top headline (visual mirror; single semantic h1 lives in HeroStory) */}
      <div
        key={`mob-top-${activeStage.id}`}
        className={`order-1 relative z-20 px-4 pb-2.5 pt-[calc(var(--kc-header-h)+12px)] sm:px-6 lg:hidden ${
          !reducedMotion && !isDesktopViewport ? 'kc-mobile-stage-enter' : ''
        }`}
      >
        <p className="mb-1.5 inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#D5AF79]">
          <span aria-hidden="true" className="h-px w-4 bg-[#B88A55]" />
          <span>
            {activeStage.index === 0
              ? 'Khan Constructions'
              : `0${activeStage.index + 1} · ${activeStage.label}`}
          </span>
        </p>
        <p
          aria-hidden="true"
          className="kc-font-display kc-hero-text-shadow text-[clamp(1.65rem,6.5vw,2.6rem)] font-bold leading-[1.06] tracking-[-0.025em]"
        >
          <span className="block text-[#F4F1EB]">{activeStage.headlinePrimary}</span>
          <span className="block text-[#D5AF79]">{activeStage.headlineAccent}</span>
        </p>
      </div>

      {/* Desktop left typography overlay + Mobile supporting text & CTA (grounded cleanly beneath image) */}
      <div className="order-3 relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-start px-4 pb-2 pt-3.5 sm:px-6 sm:pt-5 lg:order-none lg:justify-center lg:px-10 lg:pb-0 lg:pt-[var(--kc-header-h)] xl:px-14">
        {/* Desktop full storytelling stack (owns single semantic h1 deterministically for SSR & hydration) */}
        <div ref={heroStoryRef} className="hidden lg:block lg:max-w-[600px]">
          <HeroStory
            activeStageIndex={activeStageIndex}
            onStartProject={onStartProject}
            layout="desktop"
            useSemanticHeading={true}
            scrubControlled={!reducedMotion && isDesktopViewport}
          />
        </div>

        {/* Compact lower body block tightly attached below image */}
        <div
          key={`mob-body-${activeStage.id}`}
          className={`flex flex-col items-start lg:hidden ${
            !reducedMotion && !isDesktopViewport ? 'kc-mobile-stage-enter' : ''
          }`}
        >
          {activeStage.supporting && (
            <p className="text-[14px] font-semibold leading-snug text-[#F4F1EB] sm:text-[15.5px]">
              {activeStage.supporting}
            </p>
          )}
          <p className="max-w-[460px] text-[13.5px] leading-relaxed text-[#F4F1EB]/82 sm:text-[14.5px]">
            {activeStage.description}
          </p>

          <p className="mt-2.5 text-[12px] font-medium tracking-[0.06em] text-[#D5AF79]/90">
            30+ Years · 100+ Projects · Latur, Maharashtra
          </p>

          <div className="mt-4">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onStartProject();
              }}
              className="kc-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-[2px] px-5 py-2.5 text-[13.5px] font-semibold"
            >
              <span>{activeStage.ctaLabel ?? 'Discuss Your Project'}</span>
              <ArrowUpRight className="kc-btn-arrow h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom progress indicator aligned with hero-reference.png */}
      <div className="order-4 relative z-20 w-full shrink-0 lg:order-none">
        <ConstructionProgress
          activeStageIndex={activeStageIndex}
          isCompleted={isCompleted}
          progressTrackRef={progressTrackRef}
          onSelectStage={handleSelectStage}
          onScrollHintClick={handleScrollHintClick}
        />
      </div>
    </section>
  );
};
