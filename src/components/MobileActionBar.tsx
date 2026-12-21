import React, { useEffect, useState } from 'react';
import { Phone } from 'lucide-react';
import { BUSINESS_INFO, getWhatsAppHref } from '../data/businessInfo';
import { WhatsAppIcon } from './WhatsAppIcon';

/**
 * Sticky mobile-only quick-action bar (Call + WhatsApp).
 * Appears only after scrolling past the hero and hides cleanly when
 * the #contact section is already on screen to avoid redundant CTAs.
 */
export const MobileActionBar: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let contactVisible = false;

    const updateVisibility = () => {
      const pastHero = window.scrollY > Math.max(window.innerHeight * 0.72, 420);
      setVisible(pastHero && !contactVisible);
    };

    let observer: IntersectionObserver | null = null;
    const contactEl = document.getElementById('contact');
    if (contactEl && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          contactVisible = entries.some((e) => e.isIntersecting);
          updateVisibility();
        },
        { threshold: 0.12 },
      );
      observer.observe(contactEl);
    }

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      aria-label="Quick contact actions"
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#303238] bg-[#0D0E12]/95 px-4 pt-2.5 backdrop-blur-xl transition-transform duration-300 md:hidden ${
        visible
          ? 'translate-y-0 pointer-events-auto'
          : 'translate-y-full pointer-events-none'
      }`}
      style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto grid max-w-[480px] grid-cols-2 gap-2.5">
        <a
          href={BUSINESS_INFO.phoneHref}
          tabIndex={visible ? 0 : -1}
          className="kc-btn-primary inline-flex items-center justify-center gap-2 rounded-[2px] px-4 py-2.5 text-[13.5px] font-semibold"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          <span>Call Now</span>
        </a>
        <a
          href={getWhatsAppHref()}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={visible ? 0 : -1}
          className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#25D366] px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#20bd5a]"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );
};
