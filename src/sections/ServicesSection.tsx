import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getWhatsAppHref } from '../data/businessInfo';
import {
  SERVICES,
  SERVICE_CATEGORIES,
  type ServiceCategory,
} from '../data/services';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface ServicesSectionProps {
  reducedMotion: boolean;
  onInquireService: (serviceTitle: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  reducedMotion,
  onInquireService,
}) => {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const { ref: sectionRef, isVisible } = useScrollReveal<HTMLElement>(reducedMotion, 0.06);

  const visibleServices = useMemo(() => {
    if (activeCategory === 'all') return SERVICES;
    return SERVICES.filter((service) => service.category === activeCategory);
  }, [activeCategory]);

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-heading"
      className="relative scroll-mt-[64px] border-t border-[#303238] bg-[#0D0E12] md:scroll-mt-[76px]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 md:py-24 lg:px-10 lg:py-28 xl:px-14">
        {/* Section header */}
        <div
          className={`flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between kc-reveal ${
            isVisible ? 'kc-reveal--visible' : ''
          }`}
        >
          <div className="max-w-[640px]">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#D5AF79]">
              <span aria-hidden="true" className="h-px w-6 bg-[#B88A55]" />
              <span>Our Services</span>
            </p>
            <h2
              id="services-heading"
              className="kc-font-display mt-5 text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F1EB]"
            >
              Complete Construction{' '}
              <span className="text-[#D5AF79]">Capabilities.</span>
            </h2>
          </div>

          <p className="max-w-[400px] text-[15px] leading-relaxed text-[#A5A7AD]">
            From cost estimates and approved drawings to RCC structure, masonry,
            finishing, and final handover.
          </p>
        </div>

        {/* Architectural underline category tabs */}
        <div
          role="tablist"
          aria-label="Filter services by discipline"
          className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-b border-[#303238]"
        >
          {SERVICE_CATEGORIES.map((category) => {
            const selected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveCategory(category.id)}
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

        {/* Hairline architectural services grid */}
        <div
          role="tabpanel"
          aria-label={`${activeCategory} services`}
          className="mt-10 grid grid-cols-1 gap-px bg-[#303238] border border-[#303238] sm:grid-cols-2 lg:grid-cols-4"
        >
          {visibleServices.map((service) => {
            const Icon = service.icon;
            const waHref = getWhatsAppHref(
              `Hello Ismail Khan, I would like to inquire about "${service.title}" with Khan Constructions.`,
            );

            return (
              <article
                key={service.id}
                className="group flex flex-col justify-between bg-[#0D0E12] p-6 transition-colors duration-250 hover:bg-[#15171C]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="kc-font-display text-[12px] font-semibold tracking-[0.14em] text-[#B88A55]">
                      {service.number}
                    </span>
                    <Icon
                      className="h-4.5 w-4.5 text-[#D5AF79]/80 transition-colors group-hover:text-[#D5AF79]"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="kc-font-display mt-5 text-[17px] font-semibold leading-[1.3] tracking-[-0.01em] text-[#F4F1EB]">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-[13.5px] leading-[1.6] text-[#A5A7AD]">
                    {service.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#303238]/70 pt-4">
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onInquireService(service.title);
                    }}
                    className="cursor-pointer text-[12px] font-medium text-[#D5AF79] transition-colors hover:text-[#F4F1EB]"
                  >
                    Request Inquiry
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp inquiry for ${service.title}`}
                    className="inline-flex items-center gap-1 text-[12px] text-[#A5A7AD] transition-colors hover:text-[#F4F1EB]"
                  >
                    <span>WhatsApp</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
