import React from 'react';
import { ArrowDown } from 'lucide-react';
import { CONSTRUCTION_STAGES } from '../data/constructionStages';

interface ConstructionProgressProps {
  activeStageIndex: number;
  isCompleted: boolean;
  progressTrackRef: React.RefObject<HTMLDivElement | null>;
  onSelectStage: (stageIndex: number) => void;
  onScrollHintClick: () => void;
}

/**
 * Thin horizontal bronze construction progress indicator aligned to hero-reference.png.
 * The progress bar fill updates directly via CSS variable `--kc-progress` on the ref element
 * so React does not re-render on every scroll tick.
 */
export const ConstructionProgress: React.FC<ConstructionProgressProps> = ({
  activeStageIndex,
  isCompleted,
  progressTrackRef,
  onSelectStage,
  onScrollHintClick,
}) => {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 pb-5 pt-2 sm:px-6 md:pb-6 lg:flex-row lg:items-center lg:gap-10 lg:px-10 lg:pb-7 xl:px-14">
      {/* Discreet scroll hint matching reference */}
      <button
        type="button"
        onClick={onScrollHintClick}
        className="group inline-flex w-fit shrink-0 cursor-pointer items-center gap-2.5 text-[12px] font-medium tracking-[0.04em] text-[#F4F1EB]/82 transition-colors hover:text-[#D5AF79]"
      >
        <span
          aria-hidden="true"
          className="relative flex h-6 w-4 items-start justify-center rounded-full border border-[#F4F1EB]/70 pt-1.5 group-hover:border-[#D5AF79]"
        >
          <span className="kc-scroll-dot h-1.5 w-0.5 rounded-full bg-[#F4F1EB] group-hover:bg-[#D5AF79]" />
        </span>
        <span>{isCompleted ? 'Continue Exploring' : 'Scroll'}</span>
        <ArrowDown
          className="h-3.5 w-3.5 text-[#F4F1EB]/75 transition-transform duration-300 group-hover:translate-y-0.5 group-hover:text-[#D5AF79]"
          aria-hidden="true"
        />
      </button>

      {/* Horizontal milestone track */}
      <div
        ref={progressTrackRef}
        className="relative flex-1 pt-2 lg:ml-10 lg:max-w-[980px]"
        style={{ '--kc-progress': 0 } as React.CSSProperties}
      >
        {/* Connecting line positioned dead-center across 12px marker dots (8px pt + 2px py + 6px radius - 1px half height = 15px) */}
        <div
          aria-hidden="true"
          className="kc-progress-track absolute left-[12.5%] right-[12.5%] top-[15px] h-[2px]"
        >
          <div className="kc-progress-fill h-full w-full" />
        </div>

        <ol
          aria-label="Construction progress stages"
          className="relative grid grid-cols-4"
        >
          {CONSTRUCTION_STAGES.map((stage) => {
            const isCurrent = stage.index === activeStageIndex;
            const isReached = stage.index <= activeStageIndex;

            return (
              <li key={stage.id} className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => onSelectStage(stage.index)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Jump to ${stage.label} stage`}
                  className="group flex cursor-pointer flex-col items-center gap-2 rounded-[2px] px-1 py-0.5 focus-visible:outline-offset-4"
                >
                  <span
                    aria-hidden="true"
                    className={`h-3 w-3 rounded-full border transition-all duration-300 ${
                      isCurrent
                        ? 'scale-110 border-[#D5AF79] bg-[#D5AF79]'
                        : isReached
                          ? 'border-[#B88A55] bg-[#B88A55]'
                          : 'border-[#B88A55]/90 bg-[#0D0E12] group-hover:border-[#D5AF79]'
                    }`}
                  />
                  <span
                    className={`text-[11px] font-medium tracking-[0.02em] transition-colors duration-200 sm:text-[13px] ${
                      isCurrent
                        ? 'text-[#F4F1EB]'
                        : isReached
                          ? 'text-[#F4F1EB]/82'
                          : 'text-[#A5A7AD] group-hover:text-[#F4F1EB]'
                    }`}
                  >
                    {stage.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};
