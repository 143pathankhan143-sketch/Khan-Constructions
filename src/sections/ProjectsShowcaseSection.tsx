import React, { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { BUSINESS_INFO } from '../data/businessInfo';
import { CONCEPT_GALLERY_FRAMES } from '../data/processPhases';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { formatFramePath } from '../lib/frameMapping';

interface ProjectsShowcaseSectionProps {
  reducedMotion: boolean;
  onRequestPortfolio: () => void;
}

/**
 * Honest Projects & Visual Concept section.
 * Intentionally avoids fabricated client project case studies or unverified claims.
 * Presents verified record counts alongside an interactive lightbox of the supplied
 * illustrative construction concept sequence.
 */
export const ProjectsShowcaseSection: React.FC<ProjectsShowcaseSectionProps> = ({
  reducedMotion,
  onRequestPortfolio,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { ref: sectionRef, isVisible } = useScrollReveal<HTMLElement>(reducedMotion, 0.06);

  const closeModal = useCallback(() => setSelectedIndex(null), []);
  const showPrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + CONCEPT_GALLERY_FRAMES.length) % CONCEPT_GALLERY_FRAMES.length,
    );
  }, []);
  const showNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % CONCEPT_GALLERY_FRAMES.length,
    );
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeModal, selectedIndex, showNext, showPrev]);

  const activeFrame =
    selectedIndex !== null ? CONCEPT_GALLERY_FRAMES[selectedIndex] : null;

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-heading"
      className="relative scroll-mt-[64px] border-t border-[#303238] bg-[#0D0E12] md:scroll-mt-[76px]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 md:py-24 lg:px-10 lg:py-28 xl:px-14">
        {/* Header */}
        <div
          className={`flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between kc-reveal ${
            isVisible ? 'kc-reveal--visible' : ''
          }`}
        >
          <div className="max-w-[660px]">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#D5AF79]">
              <span aria-hidden="true" className="h-px w-6 bg-[#B88A55]" />
              <span>Track Record &amp; Concept Gallery</span>
            </p>
            <h2
              id="projects-heading"
              className="kc-font-display mt-5 text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F1EB]"
            >
              500+ Completed Projects.{' '}
              <span className="text-[#D5AF79]">Decades of Trust.</span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <p className="max-w-[410px] text-[14px] leading-relaxed text-[#A5A7AD] lg:text-right">
              Verified client site photographs and project references can be
              requested directly during consultation. The gallery below showcases
              the illustrative construction concept sequence.
            </p>
            <button
              type="button"
              onClick={onRequestPortfolio}
              className="kc-btn-outline inline-flex cursor-pointer items-center gap-2 rounded-[2px] px-5 py-2.5 text-[13.5px] font-medium"
            >
              <span>Request Site References</span>
              <ArrowUpRight className="h-4 w-4 text-[#D5AF79]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Verified business metrics strip */}
        <div className="mt-12 grid grid-cols-1 gap-px border border-[#303238] bg-[#303238] sm:grid-cols-3">
          <div className="bg-[#15171C] px-6 py-7">
            <p className="kc-font-display text-[clamp(2rem,3vw,2.6rem)] font-bold leading-none text-[#D5AF79]">
              {BUSINESS_INFO.experience}
            </p>
            <p className="mt-2.5 text-[13px] uppercase tracking-[0.14em] text-[#A5A7AD]">
              Contracting Experience
            </p>
          </div>
          <div className="bg-[#15171C] px-6 py-7">
            <p className="kc-font-display text-[clamp(2rem,3vw,2.6rem)] font-bold leading-none text-[#F4F1EB]">
              {BUSINESS_INFO.completedProjects}
            </p>
            <p className="mt-2.5 text-[13px] uppercase tracking-[0.14em] text-[#A5A7AD]">
              Completed Projects
            </p>
          </div>
          <div className="bg-[#15171C] px-6 py-7">
            <p className="kc-font-display text-[clamp(1.6rem,2.4vw,2.1rem)] font-bold leading-tight text-[#F4F1EB]">
              Latur, Maharashtra
            </p>
            <p className="mt-2.5 text-[13px] uppercase tracking-[0.14em] text-[#A5A7AD]">
              Teli Galli · India
            </p>
          </div>
        </div>

        {/* Honest illustrative concept gallery */}
        <div className="mt-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-[#A5A7AD]">
              Illustrative Construction Concept Sequence — Click any frame to inspect
            </p>
            <span className="rounded-[2px] border border-[#B88A55]/50 bg-[#15171C] px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#D5AF79]">
              Illustrative Concept · Not a Client Project
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CONCEPT_GALLERY_FRAMES.map((frame, index) => (
              <button
                key={frame.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className="group flex cursor-pointer flex-col overflow-hidden border border-[#303238] bg-[#15171C] text-left transition-colors duration-250 hover:border-[#B88A55]"
              >
                <div className="relative overflow-hidden bg-[#0D0E12]">
                  <img
                    src={formatFramePath(frame.frameIndex)}
                    alt={`${frame.title} — illustrative construction concept`}
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/9] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F4F1EB]/25 bg-[#0D0E12]/72 text-[#F4F1EB] opacity-85 transition-colors group-hover:border-[#D5AF79] group-hover:text-[#D5AF79]"
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#B88A55]">
                    {frame.phaseLabel}
                  </span>
                  <h3 className="kc-font-display mt-2 text-[17px] font-semibold text-[#F4F1EB]">
                    {frame.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#A5A7AD]">
                    {frame.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Accessible Lightbox Modal */}
      {activeFrame && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0D0E12]/94 p-4 backdrop-blur-md sm:p-6"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-[1060px] border border-[#303238] bg-[#15171C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#303238] px-4 py-3 sm:px-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#D5AF79]">
                  {activeFrame.phaseLabel} · Illustrative Concept
                </p>
                <h3
                  id="lightbox-title"
                  className="kc-font-display text-[17px] font-semibold text-[#F4F1EB] sm:text-[19px]"
                >
                  {activeFrame.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close image preview"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-[#303238] text-[#F4F1EB] transition-colors hover:border-[#D5AF79] hover:text-[#D5AF79]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative bg-[#0D0E12]">
              <img
                src={formatFramePath(activeFrame.frameIndex)}
                alt={`${activeFrame.title} full view`}
                width={1280}
                height={720}
                className="aspect-[16/9] w-full object-contain"
              />
            </div>

            <div className="flex flex-col gap-3 border-t border-[#303238] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-[13.5px] leading-relaxed text-[#A5A7AD]">
                {activeFrame.caption}
              </p>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous concept frame"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-[#303238] text-[#F4F1EB] transition-colors hover:border-[#D5AF79] hover:text-[#D5AF79]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="px-2 text-[12px] text-[#A5A7AD]">
                  {(selectedIndex ?? 0) + 1} / {CONCEPT_GALLERY_FRAMES.length}
                </span>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next concept frame"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-[#303238] text-[#F4F1EB] transition-colors hover:border-[#D5AF79] hover:text-[#D5AF79]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
