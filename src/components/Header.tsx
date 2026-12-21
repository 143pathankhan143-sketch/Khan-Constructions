import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import {
  BUSINESS_INFO,
  NAV_ITEMS,
  getWhatsAppHref,
  type NavItem,
} from '../data/businessInfo';
import { BrandMark } from './BrandMark';
import { WhatsAppIcon } from './WhatsAppIcon';

interface HeaderProps {
  activeNavId: NavItem['id'];
  onNavigate: (item: NavItem) => void;
  onDiscussProject: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeNavId,
  onNavigate,
  onDiscussProject,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const handleItemClick = (event: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    event.preventDefault();
    setMobileOpen(false);
    onNavigate(item);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'kc-header-surface kc-header-surface--scrolled'
          : 'kc-header-surface'
      }`}
    >
      <div className="mx-auto flex h-[64px] md:h-[76px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10 xl:px-14">
        <a
          href="#hero"
          aria-label="Khan Constructions Home"
          onClick={(e) => handleItemClick(e, NAV_ITEMS[0])}
          className="inline-flex items-center rounded-[2px] py-1"
        >
          <span className="hidden sm:inline-flex">
            <BrandMark />
          </span>
          <span className="inline-flex sm:hidden">
            <BrandMark compact />
          </span>
        </a>

        {/* Desktop navigation — real crawlable anchor elements */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 xl:gap-9"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleItemClick(e, item)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative cursor-pointer py-2 text-[14px] font-medium tracking-[0.015em] transition-colors duration-200 ${
                  isActive
                    ? 'text-[#F4F1EB]'
                    : 'text-[#F4F1EB]/82 hover:text-[#D5AF79]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#D5AF79] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Desktop CTA + Mobile menu button */}
        <div className="flex items-center gap-3">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              onDiscussProject();
            }}
            className="kc-btn-outline hidden lg:inline-flex cursor-pointer items-center gap-2 rounded-[2px] px-5 py-2.5 text-[14px] font-medium tracking-[0.01em]"
          >
            <span>Discuss Your Project</span>
            <ArrowUpRight className="h-4 w-4 text-[#D5AF79]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden h-10 w-10 cursor-pointer items-center justify-center rounded-[2px] border border-[#303238] bg-[#15171C]/70 text-[#F4F1EB] transition-colors hover:border-[#B88A55]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile Navigation"
          className="border-t border-[#303238] bg-[#0D0E12]/98 px-4 pb-6 pt-3 backdrop-blur-xl lg:hidden"
        >
          <ul className="flex flex-col divide-y divide-[#303238]/60">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNavId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleItemClick(e, item)}
                    className={`flex w-full cursor-pointer items-center justify-between py-3.5 text-left text-[15px] font-medium transition-colors ${
                      isActive ? 'text-[#D5AF79]' : 'text-[#F4F1EB]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 space-y-2.5">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                onDiscussProject();
              }}
              className="kc-btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] px-5 py-3 text-[14px] font-semibold"
            >
              <span>Discuss Your Project</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={BUSINESS_INFO.phoneHref}
                onClick={() => setMobileOpen(false)}
                className="kc-btn-outline inline-flex items-center justify-center gap-2 rounded-[2px] px-3 py-2.5 text-[13px] font-medium"
              >
                <Phone className="h-3.5 w-3.5 text-[#D5AF79]" aria-hidden="true" />
                <span>Call</span>
              </a>
              <a
                href={getWhatsAppHref()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="kc-btn-outline inline-flex items-center justify-center gap-2 rounded-[2px] px-3 py-2.5 text-[13px] font-medium"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};
