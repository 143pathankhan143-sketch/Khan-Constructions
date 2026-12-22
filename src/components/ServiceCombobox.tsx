import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import type { ServiceItem } from '../data/services';

interface ServiceComboboxProps {
  id: string;
  label: string;
  services: readonly ServiceItem[];
  value: string;
  onChange: (serviceTitle: string) => void;
}

const CLOSE_ANIMATION_MS = 200;

/**
 * Accessible custom React Combobox replacing the native <select> so Android
 * and mobile browsers never display a system picker popup.
 *
 * Includes instant search filtering, 200ms open/close animation, keyboard
 * navigation, outside-click/touch dismissal, dark bronze selected highlight
 * with gold checkmark, and Lenis scroll isolation (`data-lenis-prevent`).
 */
export const ServiceCombobox: React.FC<ServiceComboboxProps> = ({
  id,
  label,
  services,
  value,
  onChange,
}) => {
  const generatedId = useId();
  const labelId = `${id}-label`;
  const listboxId = `${id}-listbox-${generatedId}`;

  const [isOpen, setIsOpen] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [isShown, setIsShown] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const closeTimerRef = useRef<number | null>(null);

  const selectedService = useMemo(
    () => services.find((item) => item.title === value) ?? services[0],
    [services, value],
  );

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.number.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [query, services]);

  const openDropdown = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const currentSelectedIdx = services.findIndex((item) => item.title === value);
    setQuery('');
    setActiveIndex(currentSelectedIdx >= 0 ? currentSelectedIdx : 0);
    setIsRendered(true);
    setIsOpen(true);

    window.requestAnimationFrame(() => {
      setIsShown(true);
      searchRef.current?.focus({ preventScroll: true });
    });
  };

  const closeDropdown = (restoreFocus = false) => {
    setIsOpen(false);
    setIsShown(false);
    if (restoreFocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setIsRendered(false);
      setQuery('');
      closeTimerRef.current = null;
    }, CLOSE_ANIMATION_MS);
  };

  const selectService = (serviceTitle: string) => {
    onChange(serviceTitle);
    closeDropdown(true);
  };

  // Cleanup pending unmount timers
  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    },
    [],
  );

  // Outside click / touch dismissal
  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        closeDropdown(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  // Keep highlighted option inside the scrollable list viewport during keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const node = optionRefs.current[activeIndex];
    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen]);

  // Scroll selected item into view cleanly right after opening
  useEffect(() => {
    if (!isOpen || query) return;
    const idx = filteredServices.findIndex((item) => item.title === value);
    if (idx >= 0) {
      const node = optionRefs.current[idx];
      if (node && typeof node.scrollIntoView === 'function') {
        node.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [filteredServices, isOpen, query, value]);

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      if (isOpen) {
        closeDropdown(false);
      } else {
        openDropdown();
      }
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      closeDropdown(true);
    }
  };

  const handleListKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const count = filteredServices.length;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (count > 0) {
          setActiveIndex((prev) => (prev + 1) % count);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (count > 0) {
          setActiveIndex((prev) => (prev - 1 + count) % count);
        }
        break;
      case 'Home':
        event.preventDefault();
        if (count > 0) setActiveIndex(0);
        break;
      case 'End':
        event.preventDefault();
        if (count > 0) setActiveIndex(count - 1);
        break;
      case 'Enter': {
        event.preventDefault();
        const picked = filteredServices[activeIndex];
        if (picked) {
          selectService(picked.title);
        }
        break;
      }
      case 'Escape':
        event.preventDefault();
        closeDropdown(true);
        break;
      case 'Tab':
        closeDropdown(false);
        break;
      default:
        break;
    }
  };

  const activeOptionId =
    isOpen && filteredServices[activeIndex]
      ? `${id}-option-${filteredServices[activeIndex].id}`
      : undefined;

  return (
    <div ref={rootRef} className="relative">
      <label
        id={labelId}
        htmlFor={id}
        className="block text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#A5A7AD]"
      >
        {label}
      </label>

      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-labelledby={`${labelId} ${id}`}
        onClick={() => (isOpen ? closeDropdown(false) : openDropdown())}
        onKeyDown={handleTriggerKeyDown}
        className={`mt-2 flex w-full cursor-pointer items-center justify-between gap-3 rounded-[4px] border bg-[#0D0E12] py-2.5 pl-3.5 pr-3 text-left text-[14px] text-[#FFFFFF] transition-colors duration-200 focus:border-[#C9A66B] focus:outline-none ${
          isOpen
            ? 'border-[#C9A66B]'
            : 'border-[#303238] hover:border-[#C9A66B]/70'
        }`}
      >
        <span className="truncate">
          {selectedService
            ? `${selectedService.number} · ${selectedService.title}`
            : 'Select a service'}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[#C9A66B] transition-transform duration-200 ease-out ${
            isOpen ? 'rotate-180' : 'rotate-0'
          }`}
        />
      </button>

      {isRendered && (
        <div
          data-lenis-prevent=""
          data-lenis-prevent-wheel=""
          data-lenis-prevent-touch=""
          onKeyDown={handleListKeyDown}
          onWheel={(e) => e.stopPropagation()}
          className={`absolute left-0 right-0 top-full z-50 mt-2 origin-top overflow-hidden rounded-[6px] border border-[#C9A66B] bg-[#191B20] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)] transition-all duration-200 ease-out motion-reduce:transition-none ${
            isShown
              ? 'translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none -translate-y-1.5 scale-[0.98] opacity-0'
          }`}
        >
          {/* Sticky search field inside the dropdown */}
          <div className="border-b border-[#C9A66B]/25 p-2.5">
            <div className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 h-4 w-4 text-[#C9A66B]"
              />
              <input
                ref={searchRef}
                type="text"
                role="searchbox"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                aria-label="Search services"
                aria-controls={listboxId}
                aria-activedescendant={activeOptionId}
                placeholder="Search services..."
                className="w-full rounded-[4px] border border-[#303238] bg-[#111317] py-2 pl-9 pr-9 text-[13.5px] text-[#FFFFFF] placeholder:text-[#A5A7AD]/60 focus:border-[#C9A66B] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                    searchRef.current?.focus({ preventScroll: true });
                  }}
                  aria-label="Clear service search"
                  className="absolute right-2 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[3px] text-[#A5A7AD] transition-colors hover:text-[#FFFFFF]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Internally scrollable list of Khan Constructions services */}
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label="Khan Constructions services"
            data-lenis-prevent=""
            data-lenis-prevent-wheel=""
            data-lenis-prevent-touch=""
            onWheel={(e) => e.stopPropagation()}
            className="kc-combobox-scroll max-h-[260px] touch-pan-y overflow-y-auto overscroll-contain py-1.5"
          >
            {filteredServices.length === 0 ? (
              <li className="px-4 py-6 text-center text-[13px] text-[#A5A7AD]">
                No services match &ldquo;{query}&rdquo;.
              </li>
            ) : (
              filteredServices.map((item, idx) => {
                const isSelected = item.title === value;
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={item.id}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    id={`${id}-option-${item.id}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectService(item.title)}
                    className={`mx-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-[4px] border-l-2 px-3 py-2.5 text-[13.5px] transition-colors duration-150 ${
                      isSelected
                        ? 'border-[#C9A66B] bg-[#3A2E1E] text-[#FFFFFF]'
                        : isActive
                          ? 'border-[#C9A66B]/60 bg-[#252830] text-[#FFFFFF]'
                          : 'border-transparent text-[#FFFFFF]/90 hover:bg-[#252830]'
                    }`}
                  >
                    <span className="min-w-0 truncate">
                      <span className="mr-2 font-mono text-[11.5px] text-[#C9A66B]">
                        {item.number}
                      </span>
                      <span className={isSelected ? 'font-semibold' : 'font-normal'}>
                        {item.title}
                      </span>
                    </span>
                    {isSelected && (
                      <Check
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-[#C9A66B]"
                      />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
