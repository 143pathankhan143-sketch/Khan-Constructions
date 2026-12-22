import React, { Fragment } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CONSTRUCTION_STAGES, type ConstructionStage } from '../data/constructionStages';

interface HeroStoryProps {
  activeStageIndex: number;
  onStartProject: () => void;
  layout: 'desktop' | 'compact';
  useSemanticHeading?: boolean;
  /** True when the unified GSAP heroTextTimeline owns visibility/transforms via ScrollTrigger. */
  scrubControlled?: boolean;
}

const renderWords = (text: string) =>
  text.split(/\s+/).filter(Boolean).map((word, idx) => (
    <Fragment key={`${word}-${idx}`}>
      {idx > 0 && ' '}
      <span data-hero-word="" className="inline-block">
        {word}
      </span>
    </Fragment>
  ));

/**
 * Renders the visual headline lines tailored to each construction stage's motion style:
 * - Stage 1 (Foundation): masked line-by-line architectural rise
 * - Stage 2 (Structure):  controlled vertical rise synchronized with structural columns
 * - Stage 3 (Finishing):  reading-order word-by-word reveal
 * - Stage 4 (Completion): grand two-phrase masked reveal ("Built to Last" / "Generations.")
 */
const renderStageLines = (stage: ConstructionStage) => {
  if (stage.id === 'foundation') {
    return (
      <>
        <span className="kc-hero-line-mask">
          <span data-hero-line="" className="block text-[#F4F1EB]">
            {stage.headlinePrimary}
          </span>
        </span>
        <span className="kc-hero-line-mask">
          <span data-hero-line="" className="block text-[#D5AF79]">
            {stage.headlineAccent}
          </span>
        </span>
      </>
    );
  }

  if (stage.id === 'structure') {
    return (
      <>
        <span className="kc-hero-line-mask">
          <span data-hero-line="" className="block text-[#F4F1EB]">
            {stage.headlinePrimary}
          </span>
        </span>
        <span className="kc-hero-line-mask">
          <span data-hero-line="" className="block text-[#D5AF79]">
            {stage.headlineAccent}
          </span>
        </span>
      </>
    );
  }

  if (stage.id === 'finishing') {
    return (
      <>
        <span className="block text-[#F4F1EB]">{renderWords(stage.headlinePrimary)}</span>
        <span className="block text-[#D5AF79]">{renderWords(stage.headlineAccent)}</span>
      </>
    );
  }

  // Stage 4 — Completion grand masked reveal
  return (
    <>
      <span className="kc-hero-line-mask">
        <span data-hero-part="line-primary" className="block text-[#F4F1EB]">
          {stage.headlinePrimary}
        </span>
      </span>
      <span className="kc-hero-line-mask">
        <span data-hero-part="line-accent" className="block text-[#D5AF79]">
          {stage.headlineAccent}
        </span>
      </span>
    </>
  );
};

/**
 * Four synchronized storytelling stages positioned cleanly without obstructing
 * the building architecture. Maintains exactly ONE semantic <h1> on the page
 * with clear brand + tagline context for visitors, screen readers, and crawlers.
 */
export const HeroStory: React.FC<HeroStoryProps> = ({
  activeStageIndex,
  onStartProject,
  layout,
  useSemanticHeading = true,
  scrubControlled = false,
}) => {
  const isDesktop = layout === 'desktop';

  return (
    <div
      className={
        isDesktop
          ? 'relative min-h-[290px] w-full max-w-[600px]'
          : 'relative min-h-[160px] w-full'
      }
    >
      {CONSTRUCTION_STAGES.map((stage) => {
        const isActive = stage.index === activeStageIndex;
        const state =
          stage.index === activeStageIndex
            ? 'active'
            : stage.index < activeStageIndex
              ? 'before'
              : 'after';

        const displayLinesClasses = isDesktop
          ? 'kc-font-display kc-hero-text-shadow text-[clamp(2.65rem,4.7vw,4.6rem)] font-bold leading-[1.03] tracking-[-0.03em]'
          : 'kc-font-display kc-hero-text-shadow text-[clamp(1.75rem,6.8vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.025em]';

        // Stack all stages cleanly when GSAP owns bidirectional scrub progress
        const positionClass = scrubControlled
          ? stage.index === 0
            ? 'relative'
            : 'absolute inset-x-0 top-0'
          : isActive
            ? 'relative'
            : 'pointer-events-none absolute inset-x-0 top-0';

        const stateClass = scrubControlled ? 'kc-stage-item--scrub' : 'kc-stage-item';

        // Keep the single semantic <h1> permanently anchored on Stage 0 when GSAP owns scrub
        // so animated line/word DOM nodes never unmount or lose GSAP refs mid-scroll.
        const isSemanticHeading = scrubControlled
          ? stage.index === 0 && useSemanticHeading
          : isActive && useSemanticHeading;

        return (
          <article
            key={stage.id}
            data-stage-id={stage.id}
            data-hero-stage={stage.id}
            data-state={state}
            aria-hidden={!isActive}
            className={`${stateClass} ${positionClass} ${
              !isActive ? 'pointer-events-none' : ''
            }`}
          >
            {isSemanticHeading ? (
              <h1>
                <span
                  data-hero-part="eyebrow"
                  className="mb-3 inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#D5AF79]/95"
                >
                  <span aria-hidden="true" className="h-px w-5 bg-[#B88A55]" />
                  <span>
                    {stage.index === 0
                      ? 'Khan Constructions — Built to Last Generations'
                      : `Khan Constructions · 0${stage.index + 1} ${stage.label}`}
                  </span>
                </span>
                <span className={`block ${displayLinesClasses}`}>
                  {renderStageLines(stage)}
                </span>
              </h1>
            ) : (
              <>
                <p
                  data-hero-part="eyebrow"
                  className="mb-3 inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#D5AF79]/90"
                >
                  <span aria-hidden="true" className="h-px w-5 bg-[#B88A55]" />
                  <span>
                    0{stage.index + 1} · {stage.label}
                  </span>
                </p>
                <p className={displayLinesClasses}>{renderStageLines(stage)}</p>
              </>
            )}

            {stage.supporting && (
              <p
                data-hero-part="support"
                className={`mt-4 font-semibold text-[#F4F1EB] ${
                  isDesktop ? 'text-[17px] leading-[1.45]' : 'text-[14px] leading-[1.45]'
                }`}
              >
                {stage.supporting}
              </p>
            )}

            <p
              data-hero-part="desc"
              className={`max-w-[440px] text-[#F4F1EB]/82 ${
                stage.supporting ? 'mt-3' : 'mt-4'
              } ${
                isDesktop ? 'text-[16px] leading-[1.58]' : 'text-[13.5px] leading-[1.55]'
              }`}
            >
              {stage.description}
            </p>

            {stage.ctaLabel && (
              <div data-hero-part="cta" className={isDesktop ? 'mt-7' : 'mt-5'}>
                <a
                  href="#contact"
                  tabIndex={isActive ? 0 : -1}
                  onClick={(e) => {
                    e.preventDefault();
                    onStartProject();
                  }}
                  className="kc-btn-primary inline-flex cursor-pointer items-center gap-2.5 rounded-[2px] px-6 py-3 text-[14.5px] font-semibold tracking-[0.01em] sm:px-7 sm:py-3.5"
                >
                  <span>{stage.ctaLabel}</span>
                  <ArrowUpRight className="kc-btn-arrow h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
};
