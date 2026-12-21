import React from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { PROCESS_PHASES } from '../data/processPhases';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { formatFramePath } from '../lib/frameMapping';

interface ProcessSectionProps {
  reducedMotion: boolean;
  onReplayHeroStage: (progress: number) => void;
}

export const ProcessSection: React.FC<ProcessSectionProps> = ({
  reducedMotion,
  onReplayHeroStage,
}) => {
  const { ref: sectionRef, isVisible } = useScrollReveal<HTMLElement>(reducedMotion, 0.05);

  return (
    <section
      ref={sectionRef}
      id="our-process"
      aria-labelledby="process-heading"
      className="relative scroll-mt-[64px] border-t border-[#303238] bg-[#15171C] md:scroll-mt-[76px]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 md:py-24 lg:px-10 lg:py-28 xl:px-14">
        {/* Heading */}
        <div
          className={`flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between kc-reveal ${
            isVisible ? 'kc-reveal--visible' : ''
          }`}
        >
          <div className="max-w-[640px]">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#D5AF79]">
              <span aria-hidden="true" className="h-px w-6 bg-[#B88A55]" />
              <span>Our Execution Method</span>
            </p>
            <h2
              id="process-heading"
              className="kc-font-display mt-5 text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F1EB]"
            >
              From Approved Drawing{' '}
              <span className="text-[#D5AF79]">to Final Keys.</span>
            </h2>
          </div>

          <p className="max-w-[420px] text-[14.5px] leading-relaxed text-[#A5A7AD]">
            Four disciplined execution stages mirrored in the interactive build
            sequence above. Visuals shown are illustrative concept frames.
          </p>
        </div>

        {/* Four alternating architectural rows */}
        <div className="mt-14 divide-y divide-[#303238] border-y border-[#303238]">
          {PROCESS_PHASES.map((phase, idx) => {
            const reverseDesktop = idx % 2 === 1;
            return (
              <article
                key={phase.id}
                className="grid gap-8 py-12 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-14"
              >
                {/* Media column */}
                <div
                  className={`lg:col-span-6 ${reverseDesktop ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <div className="relative overflow-hidden border border-[#303238] bg-[#0D0E12]">
                    <img
                      src={formatFramePath(phase.frameIndex)}
                      alt={phase.imageAlt}
                      width={1280}
                      height={720}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/9] w-full object-cover"
                    />
                    <div className="flex items-center justify-between border-t border-[#303238]/80 bg-[#0D0E12]/90 px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-[#A5A7AD]">
                      <span>Illustrative Concept · Stage {phase.number}</span>
                      <span className="text-[#D5AF79]">
                        Frame {String(phase.frameIndex).padStart(4, '0')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Copy column */}
                <div
                  className={`lg:col-span-6 ${reverseDesktop ? 'lg:order-1 lg:pr-6' : 'lg:order-2 lg:pl-6'}`}
                >
                  <span className="kc-font-display text-[13px] font-semibold tracking-[0.2em] text-[#B88A55]">
                    PHASE {phase.number}
                  </span>

                  <h3 className="kc-font-display mt-3 text-[clamp(1.6rem,2.7vw,2.2rem)] font-bold leading-[1.14] tracking-[-0.02em] text-[#F4F1EB]">
                    {phase.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] font-medium text-[#D5AF79]/90">
                    {phase.subtitle}
                  </p>

                  <p className="mt-4 max-w-[520px] text-[15px] leading-[1.68] text-[#A5A7AD]">
                    {phase.description}
                  </p>

                  <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {phase.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[13px] leading-snug text-[#F4F1EB]/86"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D5AF79]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => onReplayHeroStage(phase.heroJumpProgress)}
                      className="inline-flex cursor-pointer items-center gap-2 border-b border-[#B88A55]/70 pb-1 text-[13px] font-medium text-[#D5AF79] transition-colors hover:border-[#F4F1EB] hover:text-[#F4F1EB]"
                    >
                      <span>View Stage in Interactive Hero</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
