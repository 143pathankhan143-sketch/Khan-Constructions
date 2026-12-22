import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Expand,
  RotateCw,
} from 'lucide-react';
import Lightbox from 'yet-another-react-lightbox';
import Captions from 'yet-another-react-lightbox/plugins/captions';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/captions.css';
import 'yet-another-react-lightbox/plugins/counter.css';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  SCROLL_TRIGGERS,
  getResponsiveDistances,
} from '../animations/motionTokens';
import { createStaggerBatch } from '../animations/staggerReveal';
import { AnimatedCounter } from '../components/animations/AnimatedCounter';
import { RevealHeading } from '../components/animations/RevealHeading';
import { RevealText } from '../components/animations/RevealText';
import { getWhatsAppHref } from '../data/businessInfo';
import {
  SERVICES,
  SERVICE_CATEGORIES,
  SERVICE_CATEGORY_LABELS,
  type ServiceCategory,
} from '../data/services';

gsap.registerPlugin(ScrollTrigger);

const INITIAL_ALL_COUNT = 6;

interface ServicesSectionProps {
  reducedMotion: boolean;
  onInquireService: (serviceTitle: string) => void;
  onLightboxChange?: (open: boolean) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  reducedMotion,
  onInquireService,
  onLightboxChange,
}) => {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [showAll, setShowAll] = useState(false);
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [forceFrontId, setForceFrontId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });

  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const tabListRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<ServiceCategory, HTMLButtonElement | null>>>({});
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const hasMountedRef = useRef(false);

  const activeServices = useMemo(() => {
    if (activeCategory === 'all') return SERVICES;
    return SERVICES.filter((service) => service.category === activeCategory);
  }, [activeCategory]);

  const lightboxSlides = useMemo(
    () =>
      activeServices.map((service) => ({
        src: service.lightboxImage,
        alt: service.imageAlt,
        title: `${service.number} · ${service.title}`,
        description: `${SERVICE_CATEGORY_LABELS[service.category]} — ${
          service.isIllustrative
            ? 'Illustrative visual (not a completed Khan Constructions project).'
            : 'Authentic Khan Constructions site photograph.'
        }`,
      })),
    [activeServices],
  );

  const isCollapsedAll = activeCategory === 'all' && !showAll;
  const hiddenCount = Math.max(0, SERVICES.length - INITIAL_ALL_COUNT);

  // Smooth sliding bronze underline indicator for the active category tab
  const updateIndicator = useCallback(() => {
    const activeBtn = tabRefs.current[activeCategory];
    const container = tabListRef.current;
    if (!activeBtn || !container) return;
    const containerRect = container.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    setIndicatorStyle({
      left: btnRect.left - containerRect.left,
      width: btnRect.width,
    });
  }, [activeCategory]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  useEffect(() => {
    const container = tabListRef.current;
    if (!container) return;

    window.addEventListener('resize', updateIndicator);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateIndicator);
      ro.observe(container);
    }
    return () => {
      window.removeEventListener('resize', updateIndicator);
      ro?.disconnect();
    };
  }, [updateIndicator]);

  // GSAP ScrollTrigger batched card reveal + crisp tab list opacity fade (animates ONLY cards entering viewport)
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const dist = getResponsiveDistances();
    let cleanupBatch: (() => void) | undefined;

    const ctx = gsap.context(() => {
      if (tabListRef.current) {
        gsap.fromTo(
          tabListRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.4,
            delay: 0.16,
            ease: MOTION_EASE.soft,
            clearProps: 'opacity',
            scrollTrigger: {
              trigger: tabListRef.current,
              start: 'top 90%',
              once: true,
            },
          },
        );
      }

      const initialCards = Array.from(
        gridRef.current?.querySelectorAll<HTMLElement>(
          '[data-service-card]:not([hidden])',
        ) ?? [],
      );
      if (initialCards.length > 0) {
        cleanupBatch = createStaggerBatch(initialCards, {
          start: SCROLL_TRIGGERS.cardsBatchStart,
          y: dist.cardY,
          duration: MOTION_DURATION.cardEntrance,
          stagger: MOTION_STAGGER.cards,
          ease: MOTION_EASE.primary,
          batchMax: 6,
        });
      }
    }, sectionRef);

    return () => {
      cleanupBatch?.();
      ctx.revert();
    };
  }, [reducedMotion]);

  // Crisp ~250ms transition on category filter switch or expand/collapse (no long stagger)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (reducedMotion || !gridRef.current) {
      ScrollTrigger.refresh();
      return;
    }

    const cards = Array.from(
      gridRef.current.querySelectorAll<HTMLElement>('[data-service-card]:not([hidden])'),
    );
    if (cards.length === 0) return;

    // Prioritize items currently inside/near viewport with a short 250ms transition
    const dist = getResponsiveDistances();
    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: Math.min(12, dist.cardTitleY) },
      {
        opacity: 1,
        y: 0,
        duration: MOTION_DURATION.filterTransition,
        stagger: { amount: Math.min(0.14, cards.length * 0.025), from: 'start' },
        ease: MOTION_EASE.primary,
        clearProps: 'transform,opacity',
      },
    );

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => {
      tween.kill();
      window.clearTimeout(refreshId);
    };
  }, [activeCategory, showAll, reducedMotion]);

  // Escape flips back an open card when lightbox is closed
  useEffect(() => {
    if (!flippedId || lightboxIndex !== null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFlippedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flippedId, lightboxIndex]);

  // Notify parent so Lenis smooth scrolling pauses while the lightbox is open
  useEffect(() => {
    const isOpen = lightboxIndex !== null;
    onLightboxChange?.(isOpen);
    return () => {
      if (isOpen) {
        onLightboxChange?.(false);
      }
    };
  }, [lightboxIndex, onLightboxChange]);

  const handleCategoryChange = (category: ServiceCategory) => {
    setActiveCategory(category);
    setFlippedId(null);
    setForceFrontId(null);
    setLightboxIndex(null);
  };

  const handleToggleExpand = () => {
    setShowAll((prev) => !prev);
    setFlippedId(null);
    setForceFrontId(null);
  };

  const handleFlipToBack = (id: string) => {
    setForceFrontId((prev) => (prev === id ? null : prev));
    setFlippedId((prev) => (prev === id ? null : id));
  };

  const handleFlipToFront = (id: string) => {
    setFlippedId(null);
    setForceFrontId(id);
  };

  const openLightbox = useCallback((serviceId: string, triggerEl?: HTMLElement | null) => {
    const index = activeServices.findIndex((item) => item.id === serviceId);
    if (index === -1) return;
    lastFocusedRef.current =
      triggerEl ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setLightboxIndex(index);
  }, [activeServices]);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
    const toRestore = lastFocusedRef.current;
    lastFocusedRef.current = null;
    if (toRestore) {
      window.setTimeout(() => toRestore.focus(), 0);
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      className="relative scroll-mt-[64px] border-t border-white/[0.08] bg-[#0D0E12] md:scroll-mt-[76px]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 md:py-24 lg:px-10 lg:py-28 xl:px-14">
        {/* Section header (exact owner copy preserved) */}
        <div
          ref={headerRef}
          className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-[640px]">
            <RevealText
              as="p"
              reducedMotion={reducedMotion}
              start={SCROLL_TRIGGERS.servicesStart}
              y={8}
              duration={MOTION_DURATION.label}
              className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A66B]"
            >
              <span aria-hidden="true" className="h-px w-6 bg-[#C9A66B]/80" />
              <span>
                Our Services ·{' '}
                <AnimatedCounter
                  to={SERVICES.length}
                  mode="count"
                  duration={1.4}
                  reducedMotion={reducedMotion}
                />{' '}
                Capabilities
              </span>
            </RevealText>
            <RevealHeading
              as="h2"
              id="services-heading"
              reducedMotion={reducedMotion}
              start={SCROLL_TRIGGERS.servicesStart}
              duration={MOTION_DURATION.sectionHeading}
              stagger={MOTION_STAGGER.sectionLines}
              ease={MOTION_EASE.cinematic}
              className="kc-font-display mt-5 text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F5F5F5]"
            >
              Complete Construction{' '}
              <span className="text-[#C9A66B]">Capabilities.</span>
            </RevealHeading>
          </div>

          <RevealText
            as="div"
            reducedMotion={reducedMotion}
            start={SCROLL_TRIGGERS.servicesStart}
            y={12}
            duration={MOTION_DURATION.supporting}
            delay={0.14}
            className="max-w-[420px]"
          >
            <p className="text-[15px] leading-relaxed text-[#B0B3BA]">
              From cost estimates and approved drawings to RCC structure, masonry,
              finishing, and final handover.
            </p>
            <p className="mt-2 text-[12px] tracking-[0.02em] text-[#B0B3BA]/70">
              Hover or tap any card to view full scope, inquiry options, and photo view.
            </p>
          </RevealText>
        </div>

        {/* Category tabs with animated sliding gold indicator */}
        <div
          ref={tabListRef}
          role="tablist"
          aria-label="Filter services by discipline"
          className="relative mt-12 flex flex-wrap gap-x-7 gap-y-3 border-b border-white/[0.08]"
        >
          {SERVICE_CATEGORIES.map((category) => {
            const selected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                ref={(el) => {
                  tabRefs.current[category.id] = el;
                }}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => handleCategoryChange(category.id)}
                className={`relative cursor-pointer pb-3.5 text-[13.5px] font-medium tracking-[0.01em] transition-colors duration-200 ${
                  selected
                    ? 'text-[#F5F5F5]'
                    : 'text-[#B0B3BA] hover:text-[#E4C58F]'
                }`}
              >
                <span>{category.label}</span>
                <span className="ml-2 text-[11px] font-medium text-[#C9A66B]">
                  {String(category.count).padStart(2, '0')}
                </span>
              </button>
            );
          })}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[-1px] h-[2px] bg-[#C9A66B] transition-all duration-300 ease-out"
            style={{
              left: `${indicatorStyle.left}px`,
              width: `${indicatorStyle.width}px`,
              opacity: indicatorStyle.width > 0 ? 1 : 0,
            }}
          />
        </div>

        {/* 3D Flip-Card Showcase Grid (3-col desktop / 2-col tablet / 1-col mobile) */}
        <div
          ref={gridRef}
          role="tabpanel"
          aria-label={`${activeCategory} services`}
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7"
        >
          {activeServices.map((service, index) => {
            const Icon = service.icon;
            const isHidden = isCollapsedAll && index >= INITIAL_ALL_COUNT;
            const isFlipped = flippedId === service.id;
            const isForceFront = forceFrontId === service.id;
            const waHref = getWhatsAppHref(
              `Hello Ismail Khan, I would like to inquire about "${service.title}" with Khan Constructions.`,
            );

            return (
              <article
                key={service.id}
                data-service-card={service.id}
                hidden={isHidden}
                onMouseLeave={() => {
                  if (forceFrontId === service.id) setForceFrontId(null);
                }}
                className="kc-flip-scene group min-h-[296px] aspect-[4/3] w-full sm:min-h-[280px]"
                data-force-front={isForceFront ? 'true' : 'false'}
              >
                <div
                  className={`kc-flip-card ${
                    isFlipped ? 'kc-flip-card--flipped' : ''
                  }`}
                >
                  {/* FRONT FACE — Edge-to-edge photograph + service number & title */}
                  <div className="kc-flip-face overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#141519] shadow-[0_18px_40px_-24px_rgba(0,0,0,0.8)] transition-colors duration-300 group-hover:border-[#C9A66B]/60">
                    <button
                      type="button"
                      onClick={() => handleFlipToBack(service.id)}
                      aria-expanded={isFlipped}
                      aria-label={`View details for ${service.title}`}
                      className="relative block h-full w-full cursor-pointer touch-manipulation text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E4C58F]"
                    >
                      <img
                        src={service.image}
                        alt={service.imageAlt}
                        width={960}
                        height={540}
                        loading={index < 3 ? 'eager' : 'lazy'}
                        decoding="async"
                        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      />

                      {/* Subtle top scrim for numeral/icon clarity */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0D0E12]/70 to-transparent"
                      />

                      {/* Deep bottom obsidian scrim for high-contrast typography */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#0D0E12]/96 via-[#0D0E12]/62 to-transparent"
                      />

                      {/* Top bar: service number + icon */}
                      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
                        <span className="kc-font-display inline-flex items-center rounded-[3px] border border-[#C9A66B]/45 bg-[#0D0E12]/72 px-2.5 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#E4C58F] backdrop-blur-sm">
                          {service.number}
                        </span>
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] bg-[#0D0E12]/68 text-[#E4C58F] backdrop-blur-sm">
                          <Icon className="h-4 w-4" strokeWidth={1.65} aria-hidden="true" />
                        </span>
                      </div>

                      {/* Bottom bar: service title + subtle flip cue */}
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                        <div className="min-w-0">
                          <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#C9A66B]">
                            {SERVICE_CATEGORY_LABELS[service.category]}
                          </p>
                          <h3 className="kc-service-front-title kc-font-display mt-1 text-[17.5px] font-bold leading-[1.24] tracking-[-0.015em] text-[#F5F5F5] sm:text-[18.5px]">
                            {service.title}
                          </h3>
                        </div>
                        <span
                          aria-hidden="true"
                          className="inline-flex shrink-0 items-center gap-1 rounded-[3px] border border-white/[0.14] bg-[#0D0E12]/72 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#E4C58F] backdrop-blur-sm"
                        >
                          <RotateCw className="h-3 w-3" />
                          <span className="hidden sm:inline">Details</span>
                        </span>
                      </div>
                    </button>
                  </div>

                  {/* BACK FACE — Complete service details, source disclosure & actions */}
                  <div className="kc-flip-face kc-flip-face--back flex flex-col justify-between overflow-hidden rounded-[6px] border border-[#C9A66B]/45 bg-[#141519] p-5 shadow-[0_20px_44px_-22px_rgba(0,0,0,0.88)] sm:p-6">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="kc-font-display text-[12px] font-semibold tracking-[0.16em] text-[#C9A66B]">
                            {service.number}
                          </span>
                          <span aria-hidden="true" className="h-3 w-px bg-white/[0.14]" />
                          <span
                            className={`rounded-[2px] border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                              service.isIllustrative
                                ? 'border-white/[0.12] bg-[#191B20] text-[#B0B3BA]'
                                : 'border-[#C9A66B]/55 bg-[#C9A66B]/12 text-[#E4C58F]'
                            }`}
                          >
                            {service.isIllustrative ? 'Illustrative' : 'Site Photo'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleFlipToFront(service.id)}
                          aria-label={`Show photo for ${service.title}`}
                          className="inline-flex cursor-pointer touch-manipulation items-center gap-1 rounded-[3px] border border-white/[0.1] bg-[#191B20] px-2 py-1 text-[10.5px] font-medium text-[#B0B3BA] transition-colors hover:border-[#C9A66B]/60 hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4C58F]"
                        >
                          <RotateCw className="h-3 w-3" aria-hidden="true" />
                          <span>Photo</span>
                        </button>
                      </div>

                      <p className="mt-4 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#C9A66B]">
                        {SERVICE_CATEGORY_LABELS[service.category]}
                      </p>
                      <h4 className="kc-font-display mt-1 text-[17.5px] font-bold leading-[1.26] tracking-[-0.015em] text-[#F5F5F5]">
                        {service.title}
                      </h4>
                      <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#B0B3BA]">
                        {service.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
                      <a
                        href="#contact"
                        onClick={(e) => {
                          e.preventDefault();
                          onInquireService(service.title);
                        }}
                        className="kc-link-underline inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-semibold text-[#E4C58F] transition-colors hover:text-[#F5F5F5] focus-visible:outline-none"
                      >
                        <span>Request Inquiry</span>
                        <ArrowUpRight className="kc-btn-arrow h-3.5 w-3.5" aria-hidden="true" />
                      </a>

                      <div className="flex items-center gap-3">
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`WhatsApp inquiry for ${service.title}`}
                          className="kc-link-underline inline-flex items-center gap-1 text-[12px] font-medium text-[#B0B3BA] transition-colors hover:text-[#F5F5F5] focus-visible:outline-none"
                        >
                          <span>WhatsApp</span>
                          <ArrowUpRight className="kc-btn-arrow h-3.5 w-3.5 text-[#C9A66B]" aria-hidden="true" />
                        </a>

                        <button
                          type="button"
                          onClick={(e) => openLightbox(service.id, e.currentTarget)}
                          aria-label={`Open full photo of ${service.title}`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[3px] border border-white/[0.12] bg-[#191B20] text-[#E4C58F] transition-colors hover:border-[#C9A66B] hover:bg-[#C9A66B]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4C58F]"
                        >
                          <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Expand / Collapse button when viewing All Services */}
        {activeCategory === 'all' && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={handleToggleExpand}
              aria-expanded={showAll}
              className="kc-btn-outline inline-flex cursor-pointer items-center gap-2.5 rounded-[3px] px-7 py-3.5 text-[13.5px] font-medium tracking-[0.02em]"
            >
              <span>
                {showAll
                  ? 'Show Fewer Capabilities'
                  : `Explore All ${SERVICES.length} Capabilities`}
              </span>
              {!showAll && (
                <span className="text-[11px] font-semibold tracking-[0.12em] text-[#C9A66B]">
                  +{hiddenCount}
                </span>
              )}
              {showAll ? (
                <ChevronUp className="h-4 w-4 text-[#C9A66B]" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#C9A66B]" aria-hidden="true" />
              )}
            </button>
          </div>
        )}

        {/* Transparent imagery provenance disclosure */}
        <p className="mx-auto mt-8 max-w-[760px] text-center text-[12px] leading-relaxed text-[#B0B3BA]/72">
          Selected capability cards display illustrative imagery to visualize service scope and
          are not represented as completed Khan Constructions projects. Authentic site photographs
          appear on cards marked <span className="text-[#C9A66B]">Site Photo</span> and inside the{' '}
          <a
            href="#projects"
            className="text-[#E4C58F] underline decoration-[#C9A66B]/40 underline-offset-4 transition-colors hover:text-[#F5F5F5]"
          >
            Selected Works
          </a>{' '}
          gallery below.
        </p>
      </div>

      {/* Fullscreen uncropped HD lightbox with prev/next, swipe, zoom, Escape & Lenis lock */}
      <Lightbox
        open={lightboxIndex !== null}
        index={lightboxIndex ?? 0}
        close={closeLightbox}
        slides={lightboxSlides}
        plugins={[Zoom, Counter, Captions]}
        zoom={{
          maxZoomPixelRatio: 3,
          zoomInMultiplier: 1.8,
          doubleTapDelay: 300,
          doubleClickDelay: 300,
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
        }}
        animation={{
          fade: reducedMotion ? 0 : 240,
          swipe: reducedMotion ? 0 : 340,
          zoom: reducedMotion ? 0 : 280,
        }}
      />
    </section>
  );
};
