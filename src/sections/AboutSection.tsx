import React from 'react';
import { Check, MapPin, Phone } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { BUSINESS_INFO } from '../data/businessInfo';
import { useScrollReveal } from '../hooks/useScrollReveal';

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
          {/* Architectural typographic founder panel (no invented portrait photo) */}
          <div className="lg:col-span-5">
            <div className="relative border border-[#B88A55]/45 bg-[#0D0E12] p-8 sm:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -top-2 h-8 w-8 border-r border-t border-[#D5AF79]/70"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -left-2 h-8 w-8 border-b border-l border-[#D5AF79]/70"
              />

              <BrandMark />

              <div className="mt-10 border-t border-[#303238] pt-8">
                <p className="kc-font-display text-[clamp(3.6rem,7vw,5rem)] font-extrabold leading-none tracking-[-0.04em] text-[#D5AF79]">
                  30+
                </p>
                <p className="mt-2 text-[12px] font-medium uppercase tracking-[0.22em] text-[#A5A7AD]">
                  Years of Construction Experience
                </p>
              </div>

              <div className="mt-8 border-t border-[#303238] pt-6">
                <p className="kc-font-display text-[22px] font-bold text-[#F4F1EB]">
                  {BUSINESS_INFO.owner}
                </p>
                <p className="mt-1 text-[13.5px] text-[#D5AF79]">
                  {BUSINESS_INFO.role} · {BUSINESS_INFO.company}
                </p>

                <div className="mt-5 space-y-2.5 text-[13.5px] text-[#A5A7AD]">
                  <p className="flex items-center gap-2.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B88A55]" aria-hidden="true" />
                    <span>{BUSINESS_INFO.address}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-[#B88A55]" aria-hidden="true" />
                    <a
                      href={BUSINESS_INFO.phoneHref}
                      className="text-[#F4F1EB] hover:text-[#D5AF79]"
                    >
                      {BUSINESS_INFO.phoneDisplay}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Grounded founder narrative using verified facts only */}
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#D5AF79]">
              <span aria-hidden="true" className="h-px w-6 bg-[#B88A55]" />
              <span>About {BUSINESS_INFO.company}</span>
            </p>

            <h2
              id="about-heading"
              className="kc-font-display mt-5 text-[clamp(2rem,4vw,3.3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F1EB]"
            >
              Built on Experience.{' '}
              <span className="text-[#D5AF79]">Led with Accountability.</span>
            </h2>

            <p className="mt-6 max-w-[620px] text-[15.5px] leading-[1.72] text-[#A5A7AD]">
              Headquartered at {BUSINESS_INFO.address}, {BUSINESS_INFO.company} is led
              by construction contractor <span className="text-[#F4F1EB] font-medium">{BUSINESS_INFO.owner}</span>.
              Over more than three decades and {BUSINESS_INFO.completedProjects} completed
              projects, the firm has delivered residential and structural works across
              every stage—from cost estimation and RCC foundations to brickwork,
              plastering, POP ceilings, and lock-and-key handover.
            </p>

            <p className="mt-4 max-w-[620px] text-[15px] leading-[1.72] text-[#A5A7AD]">
              Every project is executed directly against approved drawings, with
              focused on-site supervision, coordinated labour and subcontractor
              management, quality control, and practical site safety standards.
            </p>

            <div className="mt-10 grid gap-x-8 gap-y-6 border-t border-[#303238] pt-8 sm:grid-cols-2">
              {EXECUTION_PILLARS.map((pillar) => (
                <div key={pillar.title} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border border-[#B88A55]/60 text-[#D5AF79]">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="kc-font-display text-[15px] font-semibold text-[#F4F1EB]">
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
