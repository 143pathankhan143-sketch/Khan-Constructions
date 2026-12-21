import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  NAV_ITEMS,
  getWhatsAppHref,
  type NavItem,
} from '../data/businessInfo';
import { SERVICES } from '../data/services';
import { BrandMark } from './BrandMark';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ContactCTAProps {
  selectedService?: string;
  onNavigate: (item: NavItem) => void;
  onBackToHero: () => void;
}

/**
 * Phase 2 Contact & Inquiry Composer section.
 * Intentionally zero fake backend submission: composes a real WhatsApp inquiry
 * link or copies the message to clipboard so nothing pretends to save server-side.
 */
export const ContactCTA: React.FC<ContactCTAProps> = ({
  selectedService,
  onNavigate,
  onBackToHero,
}) => {
  const [name, setName] = useState('');
  const [service, setService] = useState<string>(
    selectedService || 'Turnkey / Lock and Key Construction',
  );
  const [location, setLocation] = useState('Latur, Maharashtra');
  const [notes, setNotes] = useState('');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  useEffect(() => {
    if (selectedService) {
      setService(selectedService);
    }
  }, [selectedService]);

  const draftedMessage = useMemo(() => {
    const parts = [
      `Hello ${BUSINESS_INFO.owner},`,
      `I would like to discuss a construction inquiry with ${BUSINESS_INFO.company}.`,
    ];
    if (name.trim()) parts.push(`Name: ${name.trim()}`);
    if (service.trim()) parts.push(`Service Required: ${service.trim()}`);
    if (location.trim()) parts.push(`Project Location: ${location.trim()}`);
    if (notes.trim()) parts.push(`Project Details: ${notes.trim()}`);
    return parts.join('\n');
  }, [location, name, notes, service]);

  const whatsappHref = useMemo(
    () => getWhatsAppHref(draftedMessage),
    [draftedMessage],
  );

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(draftedMessage);
      } else {
        const temp = document.createElement('textarea');
        temp.value = draftedMessage;
        temp.setAttribute('readonly', 'true');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(temp);
        if (!ok) throw new Error('execCommand copy returned false');
      }
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2600);
    } catch {
      setCopyStatus('error');
      window.setTimeout(() => setCopyStatus('idle'), 3000);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative scroll-mt-[64px] border-t border-[#303238] bg-[#0D0E12] md:scroll-mt-[76px]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 md:py-24 lg:px-10 lg:py-28 xl:px-14">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Primary editorial statement + verified contact details */}
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#D5AF79]">
              <span aria-hidden="true" className="h-px w-6 bg-[#B88A55]" />
              <span>Get in Touch</span>
            </p>

            <h2
              id="contact-heading"
              className="kc-font-display mt-5 text-[clamp(2.2rem,4.4vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F1EB]"
            >
              Let&apos;s Build{' '}
              <span className="text-[#D5AF79]">Your Future.</span>
            </h2>

            <p className="mt-5 max-w-[480px] text-[15px] leading-relaxed text-[#A5A7AD]">
              Speak directly with {BUSINESS_INFO.owner} to review approved
              drawings, discuss timelines, estimate costs, or arrange a site
              visit in Latur and surrounding areas.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] text-[#A5A7AD]">
              <span className="font-medium text-[#F4F1EB]">
                {BUSINESS_INFO.experience} Experience
              </span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#B88A55]" />
              <span className="font-medium text-[#F4F1EB]">
                {BUSINESS_INFO.completedProjects} Completed Projects
              </span>
            </div>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="kc-btn-primary inline-flex items-center justify-center gap-2.5 rounded-[2px] px-6 py-3.5 text-[14.5px] font-semibold"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call {BUSINESS_INFO.phoneDisplay}</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="kc-btn-outline inline-flex items-center justify-center gap-2.5 rounded-[2px] px-6 py-3.5 text-[14.5px] font-medium"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
                <span>WhatsApp Inquiry</span>
                <ArrowUpRight className="h-4 w-4 text-[#D5AF79]" aria-hidden="true" />
              </a>
            </div>

            <address className="mt-10 grid gap-6 border-t border-[#303238] pt-8 not-italic sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B88A55]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#A5A7AD]">
                    Direct Phone
                  </p>
                  <p className="mt-1">
                    <a
                      href={BUSINESS_INFO.phoneHref}
                      className="font-medium text-[#F4F1EB] transition-colors hover:text-[#D5AF79]"
                    >
                      {BUSINESS_INFO.phoneDisplay}
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B88A55]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#A5A7AD]">
                    Office Address
                  </p>
                  <p className="mt-1 leading-relaxed text-[#F4F1EB]/90">
                    {BUSINESS_INFO.address}
                  </p>
                </div>
              </div>
            </address>
          </div>

          {/* Client-side WhatsApp Inquiry Draft Composer */}
          <div className="border border-[#303238] bg-[#15171C] p-6 sm:p-8 lg:col-span-6">
            <div className="border-b border-[#303238] pb-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#D5AF79]">
                Project Inquiry Composer
              </p>
              <h3 className="kc-font-display mt-2 text-[22px] font-bold text-[#F4F1EB]">
                Draft a Direct WhatsApp Inquiry
              </h3>
              <p className="mt-1.5 text-[13px] text-[#A5A7AD]">
                Fill in your project details to open a ready message on WhatsApp.
              </p>
            </div>

            <div className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#A5A7AD]"
                  >
                    Your Name
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rajesh Deshmukh"
                    className="mt-2 w-full rounded-[2px] border border-[#303238] bg-[#0D0E12] px-3.5 py-2.5 text-[14px] text-[#F4F1EB] placeholder:text-[#A5A7AD]/50 focus:border-[#D5AF79] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-location"
                    className="block text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#A5A7AD]"
                  >
                    Site Location
                  </label>
                  <input
                    id="inquiry-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Area / City"
                    className="mt-2 w-full rounded-[2px] border border-[#303238] bg-[#0D0E12] px-3.5 py-2.5 text-[14px] text-[#F4F1EB] placeholder:text-[#A5A7AD]/50 focus:border-[#D5AF79] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="inquiry-service"
                  className="block text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#A5A7AD]"
                >
                  Service Needed
                </label>
                <div className="relative mt-2">
                  <select
                    id="inquiry-service"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full appearance-none rounded-[2px] border border-[#303238] bg-[#0D0E12] py-2.5 pl-3.5 pr-10 text-[14px] text-[#F4F1EB] focus:border-[#D5AF79] focus:outline-none"
                  >
                    {SERVICES.map((item) => (
                      <option key={item.id} value={item.title} className="bg-[#0D0E12]">
                        {item.number} · {item.title}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D5AF79]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="inquiry-notes"
                  className="block text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#A5A7AD]"
                >
                  Brief Project Scope (Optional)
                </label>
                <textarea
                  id="inquiry-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Plot size, floors, approved drawing status, or preferred call time..."
                  className="mt-2 w-full resize-y rounded-[2px] border border-[#303238] bg-[#0D0E12] px-3.5 py-2.5 text-[14px] leading-relaxed text-[#F4F1EB] placeholder:text-[#A5A7AD]/50 focus:border-[#D5AF79] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kc-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-[2px] px-5 py-3 text-[14px] font-semibold"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>Open in WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="kc-btn-outline inline-flex cursor-pointer items-center justify-center gap-2 rounded-[2px] px-5 py-3 text-[13.5px] font-medium"
                >
                  {copyStatus === 'copied' ? (
                    <>
                      <Check className="h-4 w-4 text-[#D5AF79]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#D5AF79]" aria-hidden="true" />
                      <span>{copyStatus === 'error' ? 'Copy Failed' : 'Copy Draft'}</span>
                    </>
                  )}
                </button>
              </div>
              <p
                role="status"
                aria-live="polite"
                className="min-h-[1rem] text-[12px] text-[#A5A7AD]"
              >
                {copyStatus === 'copied'
                  ? 'Draft message copied to clipboard.'
                  : copyStatus === 'error'
                    ? 'Could not copy automatically. Use Open in WhatsApp instead.'
                    : ''}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full architectural footer */}
      <footer className="border-t border-[#303238]/80 bg-[#15171C]/70">
        <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-10 sm:px-6 md:pb-10 lg:px-10 xl:px-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-3">
              <BrandMark compact />
              <p className="max-w-[620px] text-[12px] leading-relaxed text-[#A5A7AD]">
                {BUSINESS_INFO.illustrativeNote}
              </p>
            </div>

            <nav
              aria-label="Footer Navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-2"
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item);
                  }}
                  className="cursor-pointer text-[13px] text-[#A5A7AD] transition-colors hover:text-[#D5AF79]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-[#303238]/70 pt-6 text-[12px] text-[#A5A7AD] sm:flex-row sm:items-center sm:justify-between">
            <p>
              © 2026 {BUSINESS_INFO.company} · {BUSINESS_INFO.owner} ·{' '}
              {BUSINESS_INFO.address}
            </p>
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                onBackToHero();
              }}
              className="w-fit cursor-pointer text-[12px] font-medium uppercase tracking-[0.14em] text-[#D5AF79] transition-colors hover:text-[#F4F1EB]"
            >
              Back to Top ↑
            </a>
          </div>
        </div>
      </footer>
    </section>
  );
};
