import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CONSTRUCTION_STAGES } from '../data/constructionStages';

interface HeroStoryProps {
  activeStageIndex: number;
  onStartProject: () => void;
  layout: 'desktop' | 'compact';
  useSemanticHeading?: boolean;
}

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

        return (
          <article
            key={stage.id}
            data-stage-id={stage.id}
            data-state={state}
            aria-hidden={!isActive}
            className={`kc-stage-item ${
              isActive ? 'relative' : 'pointer-events-none absolute inset-x-0 top-0'
            }`}
          >
            {isActive && useSemanticHeading ? (
              <h1>
                <span className="mb-3 inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#D5AF79]/95">
                  <span aria-hidden="true" className="h-px w-5 bg-[#B88A55]" />
                  <span>
                    {stage.index === 0
                      ? 'Khan Constructions — Built to Last Generations'
                      : `Khan Constructions · 0${stage.index + 1} ${stage.label}`}
                  </span>
                </span>
                <span className={`block ${displayLinesClasses}`}>
                  <span className="block text-[#F4F1EB]">{stage.headlinePrimary}</span>
                  <span className="block text-[#D5AF79]">{stage.headlineAccent}</span>
                </span>
              </h1>
            ) : (
              <>
                <p className="mb-3 inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#D5AF79]/90">
                  <span aria-hidden="true" className="h-px w-5 bg-[#B88A55]" />
                  <span>
                    0{stage.index + 1} · {stage.label}
                  </span>
                </p>
                <p className={displayLinesClasses}>
                  <span className="block text-[#F4F1EB]">{stage.headlinePrimary}</span>
                  <span className="block text-[#D5AF79]">{stage.headlineAccent}</span>
                </p>
              </>
            )}

            {stage.supporting && (
              <p
                className={`mt-4 font-semibold text-[#F4F1EB] ${
                  isDesktop ? 'text-[17px] leading-[1.45]' : 'text-[14px] leading-[1.45]'
                }`}
              >
                {stage.supporting}
              </p>
            )}

            <p
              className={`max-w-[440px] text-[#F4F1EB]/82 ${
                stage.supporting ? 'mt-3' : 'mt-4'
              } ${
                isDesktop ? 'text-[16px] leading-[1.58]' : 'text-[13.5px] leading-[1.55]'
              }`}
            >
              {stage.description}
            </p>

            {stage.ctaLabel && (
              <div className={isDesktop ? 'mt-7' : 'mt-5'}>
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
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
};
