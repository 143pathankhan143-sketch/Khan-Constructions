import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { BUSINESS_INFO } from '../data/businessInfo';
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_ITEMS,
  type PortfolioCategory,
} from '../data/portfolio';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface ProjectsShowcaseSectionProps {
  reducedMotion: boolean;
  onRequestPortfolio: () => void;
}

const BUILD_PROGRESSION = [
  {
    step: '01',
    label: 'Brickwork & Scaffolding',
    itemId: 'site-brickwork-scaffolding',
  },
  {
    step: '02',
    label: 'Exterior Plaster & Jaali',
    itemId: 'site-plastered-residence',
  },
  {
    step: '03',
    label: 'Louver & Textured Finish',
    itemId: 'site-louver-plaster-finish',
  },
] as const;

/**
 * Curated real project portfolio built from the owner's supplied photographs
 * and 3D architectural elevation designs. Clearly distinguishes completed
 * buildings, on-site execution stages, and 3D elevation concepts.
 */
export const ProjectsShowcaseSection: React.FC<ProjectsShowcaseSectionProps> = ({
  reducedMotion,
  onRequestPortfolio,
}) => {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const { ref: sectionRef, isVisible } = useScrollReveal<HTMLElement>(reducedMotion, 0.06);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'all') return PORTFOLIO_ITEMS;
    return PORTFOLIO_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const progressionItems = useMemo(
    () =>
      BUILD_PROGRESSION.map((entry) => {
        const item = PORTFOLIO_ITEMS.find((p) => p.id === entry.itemId);
        return item ? { ...entry, item } : null;
      }).filter((x): x is NonNullable<typeof x> => x !== null),
    [],
  );

  const openLightbox = useCallback((index: number, triggerEl?: HTMLElement | null) => {
    lastFocusedRef.current =
      triggerEl ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setSelectedIndex(index);
  }, []);

  const openById = useCallback(
    (itemId: string, triggerEl?: HTMLElement | null) => {
      const idxInVisible = visibleItems.findIndex((p) => p.id === itemId);
      if (idxInVisible >= 0) {
        openLightbox(idxInVisible, triggerEl);
        return;
      }
      setActiveCategory('all');
      const idxInAll = PORTFOLIO_ITEMS.findIndex((p) => p.id === itemId);
      if (idxInAll >= 0) {
        openLightbox(idxInAll, triggerEl);
      }
    },
    [openLightbox, visibleItems],
  );

  const closeModal = useCallback(() => {
    setSelectedIndex(null);
    const toRestore = lastFocusedRef.current;
    lastFocusedRef.current = null;
    if (toRestore) {
      window.setTimeout(() => toRestore.focus(), 0);
    }
  }, []);

  const showPrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length,
    );
  }, [visibleItems.length]);
  const showNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % visibleItems.length,
    );
  }, [visibleItems.length]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeModal, selectedIndex, showNext, showPrev]);

  const handleCategoryChange = (category: PortfolioCategory) => {
    setActiveCategory(category);
    setSelectedIndex(null);
  };

  const activeItem =
    selectedIndex !== null ? visibleItems[selectedIndex] ?? null : null;

  const gridColsClass =
    activeCategory === 'completed'
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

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
              <span>Selected Works</span>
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
            <p className="max-w-[400px] text-[14.5px] leading-relaxed text-[#A5A7AD] lg:text-right">
              Completed residences, active site works, and architectural 3D elevations.
            </p>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onRequestPortfolio();
              }}
              className="kc-btn-outline inline-flex cursor-pointer items-center gap-2 rounded-[2px] px-5 py-2.5 text-[13.5px] font-medium"
            >
              <span>Discuss a Similar Project</span>
              <ArrowUpRight className="h-4 w-4 text-[#D5AF79]" aria-hidden="true" />
            </a>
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

        {/* Real 3-stage site progression highlight */}
        {progressionItems.length === 3 && (
          <div className="mt-10 border border-[#303238] bg-[#15171C]/65 p-5 sm:p-6">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#D5AF79]">
                Build Progression
              </p>
              <h3 className="kc-font-display mt-1.5 text-[19px] font-bold text-[#F4F1EB] sm:text-[21px]">
                Brickwork to Finish
              </h3>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {progressionItems.map(({ step, label, item }, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => openById(item.id, e.currentTarget)}
                  className="group relative flex cursor-pointer items-center gap-4 border border-[#303238] bg-[#0D0E12] p-2.5 text-left transition-colors hover:border-[#B88A55]"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={160}
                    height={120}
                    loading="lazy"
                    decoding="async"
                    className={`h-[72px] w-[92px] shrink-0 object-cover ${
                      item.objectPosition ?? 'object-center'
                    }`}
                  />
                  <div className="min-w-0 flex-1 pr-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B88A55]">
                      Stage {step}
                    </p>
                    <p className="mt-0.5 text-[13.5px] font-medium leading-snug text-[#F4F1EB] group-hover:text-[#D5AF79]">
                      {label}
                    </p>
                  </div>
                  {idx < progressionItems.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="hidden h-4 w-4 shrink-0 text-[#B88A55]/75 md:block"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Underline category filter tabs */}
        <div
          role="tablist"
          aria-label="Filter portfolio by category"
          className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-b border-[#303238]"
        >
          {PORTFOLIO_CATEGORIES.map((category) => {
            const selected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => handleCategoryChange(category.id)}
                className={`relative cursor-pointer pb-3.5 text-[13.5px] font-medium tracking-[0.01em] transition-colors ${
                  selected
                    ? 'text-[#F4F1EB]'
                    : 'text-[#A5A7AD] hover:text-[#D5AF79]'
                }`}
              >
                <span>{category.label}</span>
                <span className="ml-2 text-[11px] text-[#B88A55]">
                  {String(category.count).padStart(2, '0')}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#D5AF79] transition-opacity duration-200 ${
                    selected ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Curated portfolio grid */}
        <div
          role="tabpanel"
          aria-label={`${activeCategory} portfolio items`}
          className={`mt-10 grid gap-5 ${gridColsClass}`}
        >
          {visibleItems.map((item, index) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden border border-[#303238] bg-[#15171C] transition-colors duration-250 hover:border-[#B88A55]"
            >
              <button
                type="button"
                onClick={(e) => openLightbox(index, e.currentTarget)}
                className="group flex flex-1 cursor-pointer flex-col text-left"
              >
                <div className="relative w-full overflow-hidden bg-[#0D0E12]">
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={1280}
                    height={960}
                    loading="lazy"
                    decoding="async"
                    className={`aspect-[4/3] w-full object-cover ${
                      item.objectPosition ?? 'object-center'
                    } transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-[2px] border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] backdrop-blur-sm ${
                      item.category === 'completed'
                        ? 'border-[#D5AF79]/75 bg-[#0D0E12]/80 text-[#D5AF79]'
                        : item.category === 'elevations'
                          ? 'border-[#F4F1EB]/35 bg-[#0D0E12]/80 text-[#F4F1EB]'
                          : 'border-[#B88A55]/55 bg-[#0D0E12]/80 text-[#F4F1EB]/92'
                    }`}
                  >
                    {item.badgeLabel}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F4F1EB]/25 bg-[#0D0E12]/72 text-[#F4F1EB] opacity-85 transition-colors group-hover:border-[#D5AF79] group-hover:text-[#D5AF79]"
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="kc-font-display text-[17px] font-semibold leading-snug text-[#F4F1EB]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#A5A7AD]">
                    {item.caption}
                  </p>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* Accessible Lightbox Modal showing uncropped full image */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0D0E12]/94 p-4 backdrop-blur-md sm:p-6"
          onClick={closeModal}
        >
          <div
            className="relative flex max-h-[92svh] w-full max-w-[1060px] flex-col border border-[#303238] bg-[#15171C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#303238] px-4 py-3 sm:px-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#D5AF79]">
                  {activeItem.badgeLabel}
                </p>
                <h3
                  id="lightbox-title"
                  className="kc-font-display text-[17px] font-semibold text-[#F4F1EB] sm:text-[19px]"
                >
                  {activeItem.title}
                </h3>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeModal}
                aria-label="Close image preview"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-[#303238] text-[#F4F1EB] transition-colors hover:border-[#D5AF79] hover:text-[#D5AF79]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#0D0E12] p-2 sm:p-4">
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                className="max-h-[68svh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="flex flex-col gap-3 border-t border-[#303238] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-[13.5px] leading-relaxed text-[#A5A7AD]">
                {activeItem.caption}
              </p>

              <div className="flex shrink-0 items-center gap-2">
                <span className="mr-2 hidden text-[11px] uppercase tracking-[0.12em] text-[#A5A7AD]/75 lg:inline">
                  ← / → · Esc
                </span>
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous portfolio photo"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-[#303238] text-[#F4F1EB] transition-colors hover:border-[#D5AF79] hover:text-[#D5AF79]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="px-2 text-[12px] text-[#A5A7AD]">
                  {(selectedIndex ?? 0) + 1} / {visibleItems.length}
                </span>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next portfolio photo"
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
