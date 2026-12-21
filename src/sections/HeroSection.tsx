import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { createHeroTimeline, type HeroTimelineHandle } from '../animations/heroTimeline';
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
  const progressTrackRef = useRef<HTMLDivElement | null>(null);
  const activeStageRef = useRef<number>(reducedMotion ? 3 : 0);
  const completedRef = useRef<boolean>(reducedMotion);

  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    setIsDesktop(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const [activeStageIndex, setActiveStageIndex] = useState<number>(
    reducedMotion ? 3 : 0,
  );
  const [isCompleted, setIsCompleted] = useState<boolean>(reducedMotion);
  const [staticPosterFrame, setStaticPosterFrame] = useState<number>(
    reducedMotion ? 240 : 1,
  );

  // Sync stage when reduced-motion preference toggles dynamically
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

  // Track the totalFrames ref for the ScrollTrigger callback without re-creating the pin
  const totalFramesRef = useRef(totalFrames);
  useEffect(() => {
    totalFramesRef.current = totalFrames;
  }, [totalFrames]);

  const handleProgress = useCallback(
    (progress: number, direction: -1 | 0 | 1) => {
      const targetFrame = mapProgressToFrame(progress, totalFramesRef.current);
      requestFrame(targetFrame, direction);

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

  // Mount pinned GSAP ScrollTrigger timeline when motion is allowed
  useEffect(() => {
    if (reducedMotion || !heroRef.current) {
      timelineRef.current = null;
      return;
    }

    const handle = createHeroTimeline({
      trigger: heroRef.current,
      scrollMultiplier: 4,
      scrub: 0.45,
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
      className="kc-hero-viewport relative flex w-full flex-col overflow-hidden bg-[#0D0E12]"
    >
      {/* Single stable ConstructionCanvas node across all breakpoints */}
      <div className="order-2 relative w-full shrink-0 aspect-[16/9] max-h-[44svh] lg:order-none lg:absolute lg:inset-0 lg:z-0 lg:aspect-auto lg:max-h-none lg:h-full">
        <ConstructionCanvas
          canvasRef={canvasRef}
          isFirstFrameReady={isFirstFrameReady}
          isCanvasSupported={isCanvasSupported}
          posterFrame={staticPosterFrame}
          interactive={!reducedMotion}
          className="h-full w-full"
        />
        {/* Soft twilight edge blend strictly on compact/portrait layouts */}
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

      {/* Mobile / Portrait Tablet top headline (unobstructed above building canvas) */}
      <div className="order-1 relative z-20 px-4 pb-2 pt-[calc(var(--kc-header-h)+14px)] sm:px-6 lg:hidden">
        <p className="mb-2 inline-flex items-center gap-2 text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#D5AF79]">
          <span aria-hidden="true" className="h-px w-5 bg-[#B88A55]" />
          <span>
            0{activeStage.index + 1} · {activeStage.label}
          </span>
        </p>
        {!isDesktop ? (
          <h1 className="kc-font-display kc-hero-text-shadow text-[clamp(1.7rem,6.6vw,2.65rem)] font-bold leading-[1.06] tracking-[-0.025em]">
            <span className="block text-[#F4F1EB]">{activeStage.headlinePrimary}</span>
            <span className="block text-[#D5AF79]">{activeStage.headlineAccent}</span>
          </h1>
        ) : (
          <p
            aria-hidden="true"
            className="kc-font-display kc-hero-text-shadow text-[clamp(1.7rem,6.6vw,2.65rem)] font-bold leading-[1.06] tracking-[-0.025em]"
          >
            <span className="block text-[#F4F1EB]">{activeStage.headlinePrimary}</span>
            <span className="block text-[#D5AF79]">{activeStage.headlineAccent}</span>
          </p>
        )}
      </div>

      {/* Desktop left typography overlay + Mobile / Portrait Tablet supporting text & CTA */}
      <div className="order-3 relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 pt-3 sm:px-6 lg:order-none lg:px-10 lg:pt-[var(--kc-header-h)] xl:px-14">
        {/* Desktop full storytelling stack (owns single semantic h1 on lg+) */}
        <div className="hidden lg:block lg:max-w-[600px]">
          <HeroStory
            activeStageIndex={activeStageIndex}
            onStartProject={onStartProject}
            layout="desktop"
            useSemanticHeading={isDesktop}
          />
        </div>

        {/* Compact lower body block */}
        <div className="flex flex-col items-start lg:hidden">
          {activeStage.supporting && (
            <p className="text-[14px] font-semibold leading-snug text-[#F4F1EB] sm:text-[15.5px]">
              {activeStage.supporting}
            </p>
          )}
          <p className="mt-1.5 max-w-[440px] text-[13.5px] leading-relaxed text-[#F4F1EB]/80 sm:text-[14.5px]">
            {activeStage.description}
          </p>

          <div className="mt-4">
            <button
              type="button"
              onClick={onStartProject}
              className="kc-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-[2px] px-5 py-2.5 text-[13.5px] font-semibold"
            >
              <span>{activeStage.ctaLabel ?? 'Discuss Your Project'}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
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
