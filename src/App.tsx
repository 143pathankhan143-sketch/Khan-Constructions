import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { HeroTimelineHandle } from './animations/heroTimeline';
import { ContactCTA } from './components/ContactCTA';
import { Header } from './components/Header';
import type { NavItem } from './data/businessInfo';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { AboutSection } from './sections/AboutSection';
import { HeroSection } from './sections/HeroSection';
import { ProcessSection } from './sections/ProcessSection';
import { ProjectsShowcaseSection } from './sections/ProjectsShowcaseSection';
import { ServicesSection } from './sections/ServicesSection';

const SECTION_NAV_MAP: Record<string, NavItem['id']> = {
  services: 'services',
  'our-process': 'process',
  projects: 'projects',
  about: 'about',
  contact: 'contact',
};

export const App: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const { scrollToElement, scrollToY } = useSmoothScroll(reducedMotion);
  const timelineRef = useRef<HeroTimelineHandle | null>(null);
  const [activeNavId, setActiveNavId] = useState<NavItem['id']>('home');
  const [selectedService, setSelectedService] = useState<string | undefined>(undefined);
  const activeBelowHeroRef = useRef<boolean>(false);

  // Track active navigation link across all Phase 2 sections
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const sectionIds = Object.keys(SECTION_NAV_MAP);
    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        }

        let bestId: string | null = null;
        let bestRatio = 0;
        for (const [id, ratio] of visibleRatios.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId && SECTION_NAV_MAP[bestId]) {
          activeBelowHeroRef.current = true;
          setActiveNavId(SECTION_NAV_MAP[bestId]);
        } else {
          activeBelowHeroRef.current = false;
        }
      },
      {
        rootMargin: '-20% 0px -35% 0px',
        threshold: [0.05, 0.2, 0.4, 0.65],
      },
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handleStageProgressChange = useCallback(
    (_stageIndex: number, progress: number) => {
      if (activeBelowHeroRef.current) return;
      if (progress >= 0.14 && progress < 0.92) {
        setActiveNavId((prev) => (prev === 'process' ? prev : 'process'));
      } else {
        setActiveNavId((prev) => (prev === 'home' ? prev : 'home'));
      }
    },
    [],
  );

  const handleDiscussProject = useCallback(() => {
    setActiveNavId('contact');
    scrollToElement('#contact', 0);
  }, [scrollToElement]);

  const handleInquireService = useCallback(
    (serviceTitle: string) => {
      setSelectedService(serviceTitle);
      setActiveNavId('contact');
      scrollToElement('#contact', 0);
    },
    [scrollToElement],
  );

  const handleBackToHero = useCallback(() => {
    activeBelowHeroRef.current = false;
    setActiveNavId('home');
    scrollToY(0);
  }, [scrollToY]);

  const handleReplayHeroStage = useCallback(
    (progress: number) => {
      activeBelowHeroRef.current = false;
      setActiveNavId(progress >= 0.14 && progress < 0.92 ? 'process' : 'home');
      if (timelineRef.current && !reducedMotion) {
        const y = timelineRef.current.getScrollYForProgress(progress);
        scrollToY(y);
      } else {
        scrollToY(0);
      }
    },
    [reducedMotion, scrollToY],
  );

  const handleNavigate = useCallback(
    (item: NavItem) => {
      if (item.id === 'home') {
        handleBackToHero();
        return;
      }

      const targetMap: Record<Exclude<NavItem['id'], 'home'>, string> = {
        services: '#services',
        projects: '#projects',
        process: '#our-process',
        about: '#about',
        contact: '#contact',
      };

      activeBelowHeroRef.current = true;
      setActiveNavId(item.id);
      scrollToElement(targetMap[item.id], 0);
    },
    [handleBackToHero, scrollToElement],
  );

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F4F1EB]">
      {/* Accessible skip link */}
      <a
        href="#services"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[2px] focus:bg-[#D5AF79] focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-[#0D0E12]"
      >
        Skip to services
      </a>

      <Header
        activeNavId={activeNavId}
        onNavigate={handleNavigate}
        onDiscussProject={handleDiscussProject}
      />

      <main>
        <HeroSection
          reducedMotion={reducedMotion}
          onStartProject={handleDiscussProject}
          onScrollToY={scrollToY}
          onStageProgressChange={handleStageProgressChange}
          timelineRef={timelineRef}
        />

        <ServicesSection
          reducedMotion={reducedMotion}
          onInquireService={handleInquireService}
        />

        <ProcessSection
          reducedMotion={reducedMotion}
          onReplayHeroStage={handleReplayHeroStage}
        />

        <ProjectsShowcaseSection
          reducedMotion={reducedMotion}
          onRequestPortfolio={handleDiscussProject}
        />

        <AboutSection reducedMotion={reducedMotion} />

        <ContactCTA
          selectedService={selectedService}
          onNavigate={handleNavigate}
          onBackToHero={handleBackToHero}
        />
      </main>
    </div>
  );
};

export default App;
