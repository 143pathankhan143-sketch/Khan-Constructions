import React, { useEffect, useState } from 'react';
import { getWhatsAppHref } from '../data/businessInfo';
import { WhatsAppIcon } from './WhatsAppIcon';

/**
 * Floating official WhatsApp action button.
 * Always visible on desktop (bottom-right). On mobile it stays visible on the
 * hero and contact area (above the mobile progress bar) and steps aside while
 * the sticky Call + WhatsApp MobileActionBar is displayed in mid-page sections.
 */
export const FloatingWhatsApp: React.FC = () => {
  const [hideOnMobile, setHideOnMobile] = useState(false);

  useEffect(() => {
    let contactVisible = false;

    const update = () => {
      const pastHero = window.scrollY > Math.max(window.innerHeight * 0.72, 420);
      setHideOnMobile(pastHero && !contactVisible);
    };

    let observer: IntersectionObserver | null = null;
    const contactEl = document.getElementById('contact');
    if (contactEl && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          contactVisible = entries.some((e) => e.isIntersecting);
          update();
        },
        { threshold: 0.12 },
      );
      observer.observe(contactEl);
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      observer?.disconnect();
    };
  }, []);

  return (
    <a
      href={getWhatsAppHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={`group fixed bottom-[92px] right-4 z-40 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.38)] ring-1 ring-white/15 transition-all duration-250 hover:scale-105 hover:bg-[#20bd5a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D5AF79] md:bottom-6 md:right-6 md:inline-flex md:h-14 md:w-14 h-[52px] w-[52px] ${
        hideOnMobile ? 'hidden' : 'inline-flex'
      }`}
    >
      <WhatsAppIcon className="h-7 w-7" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-[68px] hidden whitespace-nowrap rounded-[2px] border border-[#303238] bg-[#15171C]/95 px-3 py-1.5 text-[12px] font-medium text-[#F4F1EB] opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 md:block"
      >
        Chat on WhatsApp
      </span>
    </a>
  );
};
