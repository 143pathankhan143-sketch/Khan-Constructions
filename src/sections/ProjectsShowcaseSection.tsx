import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Lightbox from 'yet-another-react-lightbox';
import Captions from 'yet-another-react-lightbox/plugins/captions';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/captions.css';
import 'yet-another-react-lightbox/plugins/counter.css';
import { CircularGallery, type GalleryItem } from '../components/CircularGallery';
import {
  MOTION_DURATION,
  SCROLL_TRIGGERS,
  getResponsiveDistances,
} from '../animations/motionTokens';
import { AnimatedCounter } from '../components/animations/AnimatedCounter';
import { RevealText } from '../components/animations/RevealText';
import { ScrollFillText } from '../components/animations/ScrollFillText';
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

/**
 * Authentic construction portfolio powered directly by the official React Bits
 * WebGL2 Circular Gallery (no enclosing box, no toggle/arrow/zoom buttons) +
 * gesture-driven Yet Another React Lightbox (pinch/scroll zoom, drag/swipe,
 * pull-down/backdrop/Escape to close).
 *
 * SSR/SEO & No-WebGL safe: prerenders all 14 verified photographs as semantic
 * <article> cards and falls back silently only when WebGL2 is unavailable.
 */
export const ProjectsShowcaseSection: React.FC<ProjectsShowcaseSectionProps> = ({
  reducedMotion,
  onRequestPortfolio,
}) => {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('all');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [webglReady, setWebglReady] = useState(false);

  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const { ref: sectionRef, isVisible } = useScrollReveal<HTMLElement>(reducedMotion, 0.06);
  const dist = getResponsiveDistances();

  // Detect WebGL2 client-side only so SSR & initial hydration match deterministically
  useEffect(() => {
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2');
      if (gl) {
        setWebglReady(true);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {
      setWebglReady(false);
    }
  }, []);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'all') return PORTFOLIO_ITEMS;
    return PORTFOLIO_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  // Lightweight WebP thumbnails strictly for the WebGL2 circular gallery textures
  const galleryItems: GalleryItem[] = useMemo(
    () =>
      visibleItems.map((item) => ({
        image: item.thumb,
        text: item.title,
        description: item.caption,
        alt: item.alt,
      })),
    [visibleItems],
  );

  // Original full-resolution JPGs loaded on demand inside the gesture lightbox
  const photoSlides = useMemo(
    () =>
      visibleItems.map((item) => ({
        src: item.src,
        alt: item.alt,
        title: `${item.badgeLabel} — ${item.title}`,
        description: item.caption,
      })),
    [visibleItems],
  );

  const openPhotoLightbox = useCallback((index: number, triggerEl?: HTMLElement | null) => {
    lastFocusedRef.current =
      triggerEl ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setLightboxIndex(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    const toRestore = lastFocusedRef.current;
    lastFocusedRef.current = null;
    if (toRestore) {
      window.setTimeout(() => toRestore.focus(), 0);
    }
  }, []);

  const handleCategoryChange = (category: PortfolioCategory) => {
    setActiveCategory(category);
    setActiveSlideIndex(0);
    setLightboxIndex(null);
  };

  const handleWebGLUnavailable = useCallback(() => {
    setWebglReady(false);
  }, []);

  const activeItem =
    visibleItems[Math.min(activeSlideIndex, Math.max(0, visibleItems.length - 1))] ??
    visibleItems[0];

  const gridColsClass =
    activeCategory === 'completed'
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-heading"
      className="relative scroll-mt-[64px] border-t border-[#303238] bg-[#0D0E12] md:scroll-mt-[76px]"
    >
      <div className="mx-auto max-w-[1440px] px-4 pt-20 sm:px-6 md:pt-24 lg:px-10 lg:pt-28 xl:px-14">
        {/* Header */}
        <div
          className={`flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between kc-reveal ${
            isVisible ? 'kc-reveal--visible' : ''
          }`}
        >
          <div className="max-w-[660px]">
            <RevealText
              as="p"
              reducedMotion={reducedMotion}
              start={SCROLL_TRIGGERS.projectsFillStart}
              y={8}
              duration={MOTION_DURATION.label}
              className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#D5AF79]"
            >
              <span aria-hidden="true" className="h-px w-6 bg-[#B88A55]" />
              <span>Selected Works</span>
            </RevealText>
            <ScrollFillText
              as="h2"
              id="projects-heading"
              reducedMotion={reducedMotion}
              start={SCROLL_TRIGGERS.projectsFillStart}
              end={SCROLL_TRIGGERS.projectsFillEnd}
              className="kc-font-display mt-5 text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F1EB]"
            >
              <span
                data-fill-solid=""
                data-fill-start="#858A94"
                data-fill-end="#F4F1EB"
                className="tabular-nums text-[#F4F1EB]"
              >
                100+
              </span>{' '}
              <span data-fill-segment="" className="kc-fill-segment">
                Completed Projects.
              </span>{' '}
              <span
                data-fill-segment=""
                className="kc-fill-segment kc-fill-segment--gold"
              >
                Decades of Trust.
              </span>
            </ScrollFillText>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <RevealText
              as="p"
              reducedMotion={reducedMotion}
              start={SCROLL_TRIGGERS.projectsFillStart}
              y={dist.supportingY}
              duration={MOTION_DURATION.supporting}
              delay={0.08}
              className="max-w-[420px] text-[14.5px] leading-relaxed text-[#A5A7AD] lg:text-right"
            >
              Authentic site photographs covering completed residences, RCC structure,
              and finishing works.
            </RevealText>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onRequestPortfolio();
              }}
              className="kc-btn-outline inline-flex cursor-pointer items-center gap-2 rounded-[2px] px-5 py-2.5 text-[13.5px] font-medium"
            >
              <span>Discuss a Similar Project</span>
              <ArrowUpRight className="kc-btn-arrow h-4 w-4 text-[#D5AF79]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Verified business metrics strip */}
        <div className="mt-12 grid grid-cols-1 gap-px border border-[#303238] bg-[#303238] sm:grid-cols-3">
          <div className="bg-[#15171C] px-6 py-7">
            <p className="kc-font-display text-[clamp(2rem,3vw,2.6rem)] font-bold leading-none text-[#D5AF79]">
              <AnimatedCounter
                to={30}
                suffix="+ Years"
                mode="roll"
                duration={1.55}
                delay={0.06}
                replayOnHover={false}
                reducedMotion={reducedMotion}
              />
            </p>
            <p className="mt-2.5 text-[13px] uppercase tracking-[0.14em] text-[#A5A7AD]">
              Contracting Experience
            </p>
          </div>
          <div className="bg-[#15171C] px-6 py-7">
            <p className="kc-font-display text-[clamp(2rem,3vw,2.6rem)] font-bold leading-none text-[#F4F1EB]">
              <AnimatedCounter
                to={100}
                suffix="+"
                mode="roll"
                duration={1.75}
                delay={0.14}
                replayOnHover={false}
                reducedMotion={reducedMotion}
              />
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

        {/* Category filter tabs (zero Curved/Grid toggle buttons) */}
        <div
          role="tablist"
          aria-label="Filter construction photographs by category"
          className="mt-12 flex flex-wrap gap-x-6 gap-y-3 border-b border-[#303238]"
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
                <span className="ml-1.5 text-[11px] text-[#B88A55]">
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
      </div>

      {/* Main authentic photo showcase: open full-bleed WebGL2 Circular Gallery with zero box/border */}
      <div
        role="tabpanel"
        aria-label={`${activeCategory} construction photographs`}
        className="pb-20 pt-8 md:pb-24 lg:pb-28"
      >
        {webglReady ? (
          <div className="w-full">
            <div className="relative h-[420px] w-full sm:h-[490px] lg:h-[560px]">
              <CircularGallery
                items={galleryItems}
                bend={3}
                textColor="#F4F1EB"
                font="600 18px Manrope, sans-serif"
                scrollSpeed={2}
                scrollEase={0.05}
                borderRadius={0.02}
                itemSize={1.15}
                itemAspect={0.85}
                gap={0.15}
                wave={0.6}
                fadeEdges={0.12}
                shadow={0.2}
                autoScroll={0}
                grayscale={false}
                snap={true}
                openOnClick={false}
                showTitles={true}
                intro={!reducedMotion}
                paused={lightboxIndex !== null}
                reducedMotion={reducedMotion}
                onWebGLUnavailable={handleWebGLUnavailable}
                onActiveChange={setActiveSlideIndex}
                onItemClick={(_, idx) => openPhotoLightbox(idx)}
                aria-label="Khan Constructions curved photo gallery — drag, swipe, or click any photo"
              />
            </div>

            {/* Borderless, button-free caption for the active slide */}
            {activeItem && (
              <div
                key={activeItem.id}
                className="mx-auto mt-3 max-w-[680px] px-4 text-center sm:px-6"
              >
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#D5AF79]">
                  {activeItem.badgeLabel} ·{' '}
                  {String(activeSlideIndex + 1).padStart(2, '0')} /{' '}
                  {String(visibleItems.length).padStart(2, '0')}
                </p>
                <h3
                  className={`kc-font-display mt-1.5 text-[18px] font-semibold text-[#F4F1EB] ${
                    reducedMotion ? '' : 'kc-caption-title-enter'
                  }`}
                >
                  {activeItem.title}
                </h3>
                <p
                  className={`mt-1 text-[13.5px] leading-relaxed text-[#A5A7AD] ${
                    reducedMotion ? '' : 'kc-caption-desc-enter'
                  }`}
                >
                  {activeItem.caption}
                </p>
              </div>
            )}
          </div>
        ) : (
          /* Silent SSR / No-WebGL2 fallback (ensures SEO & browsers without WebGL2 still see all 14 photos) */
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:px-14">
            <div className={`grid gap-5 ${gridColsClass}`}>
              {visibleItems.map((item, index) => (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden border border-[#303238] bg-[#15171C] transition-colors duration-250 hover:border-[#B88A55]"
                >
                  <button
                    type="button"
                    onClick={(e) => openPhotoLightbox(index, e.currentTarget)}
                    className="group flex flex-1 cursor-pointer flex-col text-left"
                  >
                    <div className="relative w-full overflow-hidden bg-[#0D0E12]">
                      <img
                        src={item.thumb}
                        alt={item.alt}
                        width={760}
                        height={570}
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
                            : item.category === 'rcc'
                              ? 'border-[#F4F1EB]/40 bg-[#0D0E12]/80 text-[#F4F1EB]'
                              : 'border-[#B88A55]/55 bg-[#0D0E12]/80 text-[#F4F1EB]/92'
                        }`}
                      >
                        {item.badgeLabel}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="kc-font-display text-[16px] font-semibold leading-snug text-[#F4F1EB] transition-transform duration-300 ease-out lg:group-hover:-translate-y-[3px]">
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
        )}
      </div>

      {/* Pure gesture-driven fullscreen viewer (no zoom/prev/next/close buttons) */}
      <Lightbox
        open={lightboxIndex !== null}
        index={lightboxIndex ?? 0}
        close={closeLightbox}
        slides={photoSlides}
        plugins={[Zoom, Counter, Captions]}
        render={{
          buttonZoom: () => null,
          buttonPrev: () => null,
          buttonNext: () => null,
          buttonClose: () => null,
        }}
        zoom={{
          maxZoomPixelRatio: 3.5,
          zoomInMultiplier: 2,
          doubleTapDelay: 300,
          doubleClickDelay: 300,
          doubleClickMaxStops: 2,
          keyboardMoveDistance: 50,
          wheelZoomDistanceFactor: 100,
          pinchZoomDistanceFactor: 100,
          scrollToZoom: true,
        }}
        counter={{
          container: { style: { top: 'unset', bottom: 16, left: 20 } },
        }}
        captions={{
          showToggle: false,
          descriptionTextAlign: 'center',
          descriptionMaxLines: 2,
        }}
        controller={{
          closeOnBackdropClick: true,
          closeOnPullDown: true,
          closeOnPullUp: true,
        }}
        animation={{
          fade: reducedMotion ? 0 : 250,
          swipe: reducedMotion ? 0 : 380,
          zoom: reducedMotion ? 0 : 300,
        }}
      />
    </section>
  );
};
