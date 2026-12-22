import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, MapPin, Phone } from 'lucide-react';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  SCROLL_TRIGGERS,
  getResponsiveDistances,
  getResponsiveDuration,
} from '../animations/motionTokens';
import { AnimatedCounter } from '../components/animations/AnimatedCounter';
import { RevealHeading } from '../components/animations/RevealHeading';
import { RevealText } from '../components/animations/RevealText';
import { BUSINESS_INFO } from '../data/businessInfo';
import { useScrollReveal } from '../hooks/useScrollReveal';

gsap.registerPlugin(ScrollTrigger);

interface AboutSectionProps {
  reducedMotion: boolean;
}

const EXECUTION_PILLARS = [
  {
    title: 'Approved Drawings First',
    description:
      'Every footing, column, slab, and wall follows approved architectural and structural drawings.',
  },
  {
    title: 'Transparent Planning',
    description:
      'Practical cost and material quantity estimation before site mobilization and procurement.',
  },
  {
    title: 'Hands-On Supervision',
    description:
      'Daily coordination of labour, subcontractors, quality checks, and work-area safety.',
  },
  {
    title: 'Complete Handover',
    description:
      'Structured scheduling from excavation through plastering, POP, finishing, and final keys.',
  },
] as const;

export const AboutSection: React.FC<AboutSectionProps> = ({ reducedMotion }) => {
  const { ref: sectionRef, isVisible } = useScrollReveal<HTMLElement>(reducedMotion, 0.08);
  const founderNameRef = useRef<HTMLSpanElement | null>(null);
  const founderRoleRef = useRef<HTMLParagraphElement | null>(null);
  const pillarsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const dist = getResponsiveDistances();
    const ctx = gsap.context(() => {
      if (founderNameRef.current) {
        gsap.fromTo(
          founderNameRef.current,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: getResponsiveDuration(MOTION_DURATION.founderName),
            delay: 0.16,
            ease: MOTION_EASE.cinematic,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: founderNameRef.current,
              start: SCROLL_TRIGGERS.aboutStart,
              once: true,
            },
          },
        );
      }

      if (founderRoleRef.current) {
        gsap.fromTo(
          founderRoleRef.current,
          { opacity: 0 },
          {
            opacity: 1,
            duration: getResponsiveDuration(MOTION_DURATION.label),
            delay: 0.42,
            ease: MOTION_EASE.soft,
            clearProps: 'opacity',
            scrollTrigger: {
              trigger: founderRoleRef.current,
              start: SCROLL_TRIGGERS.aboutStart,
              once: true,
            },
          },
        );
      }

      const pillarTitles = pillarsRef.current?.querySelectorAll<HTMLElement>(
        '[data-pillar-title]',
      );
      if (pillarTitles && pillarTitles.length > 0) {
        gsap.fromTo(
          pillarTitles,
          { opacity: 0, y: dist.pillarY },
          {
            opacity: 1,
            y: 0,
            duration: getResponsiveDuration(MOTION_DURATION.pillar),
            stagger: MOTION_STAGGER.pillars,
            ease: MOTION_EASE.primary,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: pillarsRef.current,
              start: 'top 86%',
              once: true,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, sectionRef]);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative scroll-mt-[64px] border-t border-[#303238] bg-[#15171C] md:scroll-mt-[76px]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 md:py-24 lg:px-10 lg:py-28 xl:px-14">
        <div
          className={`grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16 kc-reveal ${
            isVisible ? 'kc-reveal--visible' : ''
          }`}
        >
          {/* Real studio portrait of Ismail Khan framed with bronze corner details */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-[440px] border border-[#B88A55]/45 bg-[#0D0E12] p-3 sm:p-4 lg:mx-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -top-2 h-8 w-8 border-r border-t border-[#D5AF79]/75"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -left-2 h-8 w-8 border-b border-l border-[#D5AF79]/75"
              />

              <div className="relative overflow-hidden bg-[#15171C]">
                <img
                  src={BUSINESS_INFO.founderPhoto}
                  alt={`${BUSINESS_INFO.owner}, ${BUSINESS_INFO.role} at ${BUSINESS_INFO.company}`}
                  width={1000}
                  height={1250}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0D0E12] via-[#0D0E12]/65 to-transparent"
                />

                {/* Restrained caption strip inside frame */}
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="kc-split-line-mask kc-font-display text-[22px] font-bold leading-tight text-[#F4F1EB]">
                        <span ref={founderNameRef} className="inline-block">
                          {BUSINESS_INFO.owner}
                        </span>
                      </p>
                      <span
                        aria-hidden="true"
                        className={`kc-founder-underline mt-1.5 block h-[1.5px] w-16 bg-[#D5AF79] ${
                          isVisible || reducedMotion ? 'kc-founder-underline--visible' : ''
                        }`}
                      />
                      <p
                        ref={founderRoleRef}
                        className="mt-1.5 text-[12.5px] font-medium uppercase tracking-[0.14em] text-[#D5AF79]"
                      >
                        {BUSINESS_INFO.role}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="kc-font-display text-[26px] font-extrabold leading-none text-[#D5AF79]">
                        <AnimatedCounter
                          to={30}
                          suffix="+"
                          mode="roll"
                          duration={1.55}
                          delay={0.12}
                          replayOnHover={false}
                          reducedMotion={reducedMotion}
                        />
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-[#F4F1EB]/75">
                        Years
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <address className="flex flex-col gap-2 border-t border-[#303238] px-2 pb-1 pt-4 text-[13px] not-italic text-[#A5A7AD] sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B88A55]" aria-hidden="true" />
                  <span>Latur, Maharashtra</span>
                </p>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="flex items-center gap-2 font-medium text-[#F4F1EB] transition-colors hover:text-[#D5AF79]"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#B88A55]" aria-hidden="true" />
                  <span>{BUSINESS_INFO.phoneDisplay}</span>
                </a>
              </address>
            </div>
          </div>

          {/* Grounded founder narrative using verified facts only */}
          <div className="lg:col-span-7">
            <RevealText
              as="p"
              reducedMotion={reducedMotion}
              start={SCROLL_TRIGGERS.aboutStart}
              y={8}
              duration={MOTION_DURATION.label}
              className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#D5AF79]"
            >
              <span aria-hidden="true" className="h-px w-6 bg-[#B88A55]" />
              <span>About {BUSINESS_INFO.company}</span>
            </RevealText>

            <RevealHeading
              as="h2"
              id="about-heading"
              reducedMotion={reducedMotion}
              start={SCROLL_TRIGGERS.aboutStart}
              duration={MOTION_DURATION.sectionHeading}
              stagger={MOTION_STAGGER.aboutLines}
              ease={MOTION_EASE.cinematic}
              className="kc-font-display mt-5 text-[clamp(2rem,4vw,3.3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F1EB]"
            >
              Built on Experience.{' '}
              <span className="text-[#D5AF79]">Led with Accountability.</span>
            </RevealHeading>

            <RevealText
              as="p"
              reducedMotion={reducedMotion}
              start={SCROLL_TRIGGERS.aboutStart}
              y={12}
              duration={MOTION_DURATION.supporting}
              delay={0.18}
              className="mt-6 max-w-[620px] text-[15.5px] leading-[1.72] text-[#A5A7AD]"
            >
              Headquartered at {BUSINESS_INFO.address}, {BUSINESS_INFO.company} is led
              by construction contractor{' '}
              <span className="font-medium text-[#F4F1EB]">{BUSINESS_INFO.owner}</span>.
              With {BUSINESS_INFO.experience} of field experience and{' '}
              {BUSINESS_INFO.completedProjects} completed projects, the firm executes
              residential, commercial, RCC structural, and turnkey works from excavation
              and foundation through final handover.
            </RevealText>

            <RevealText
              as="p"
              reducedMotion={reducedMotion}
              start={SCROLL_TRIGGERS.aboutStart}
              y={12}
              duration={MOTION_DURATION.supporting}
              delay={0.3}
              className="mt-4 max-w-[620px] text-[15px] leading-[1.72] text-[#A5A7AD]"
            >
              {BUSINESS_INFO.company} works closely with property owners, clients,
              architects, and structural engineers—executing strictly to approved
              drawings with disciplined site supervision, coordinated labour and
              subcontractor management, quality checks, and practical safety standards.
            </RevealText>

            <div
              ref={pillarsRef}
              className="mt-10 grid gap-x-8 gap-y-6 border-t border-[#303238] pt-8 sm:grid-cols-2"
            >
              {EXECUTION_PILLARS.map((pillar) => (
                <div key={pillar.title} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border border-[#B88A55]/60 text-[#D5AF79]">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <div>
                    <h3
                      data-pillar-title=""
                      className="kc-font-display text-[15px] font-semibold text-[#F4F1EB]"
                    >
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[#A5A7AD]">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
