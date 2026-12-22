import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ContactCTA } from '../src/components/ContactCTA';
import { ConstructionProgress } from '../src/components/ConstructionProgress';
import { Header } from '../src/components/Header';
import { HeroStory } from '../src/components/HeroStory';

describe('Header', () => {
  it('routes all primary navigation anchor links and project CTA cleanly', () => {
    const onNavigate = vi.fn();
    const onDiscuss = vi.fn();

    render(
      <Header
        activeNavId="home"
        onNavigate={onNavigate}
        onDiscussProject={onDiscuss}
      />,
    );

    const servicesLink = screen.getByRole('link', { name: 'Services' });
    expect(servicesLink).toHaveAttribute('href', '#services');
    fireEvent.click(servicesLink);
    expect(onNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'services', available: true }),
    );

    const projectsLink = screen.getByRole('link', { name: 'Projects' });
    expect(projectsLink).toHaveAttribute('href', '#projects');
    fireEvent.click(projectsLink);
    expect(onNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'projects', available: true }),
    );

    const aboutLink = screen.getByRole('link', { name: 'About' });
    expect(aboutLink).toHaveAttribute('href', '#about');
    fireEvent.click(aboutLink);
    expect(onNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'about', available: true }),
    );

    const discussLink = screen.getByRole('link', { name: /Discuss Your Project/i });
    expect(discussLink).toHaveAttribute('href', '#contact');
    fireEvent.click(discussLink);
    expect(onDiscuss).toHaveBeenCalledTimes(1);
  });

  it('opens and closes mobile drawer menu', () => {
    render(
      <Header activeNavId="home" onNavigate={vi.fn()} onDiscussProject={vi.fn()} />,
    );
    const toggle = screen.getByRole('button', { name: /Open navigation menu/i });
    fireEvent.click(toggle);
    expect(screen.getByRole('navigation', { name: /Mobile Navigation/i })).toBeVisible();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: /Mobile Navigation/i })).toBeNull();
  });
});

describe('HeroStory', () => {
  it('renders exact approved copy for Stage 1 and Stage 4 with a single h1', () => {
    const { rerender } = render(
      <HeroStory activeStageIndex={0} onStartProject={vi.fn()} layout="desktop" />,
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Every Legacy Begins.*Strong Foundation/i,
    );

    rerender(
      <HeroStory activeStageIndex={3} onStartProject={vi.fn()} layout="desktop" />,
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Built to Last.*Generations/i,
    );
    expect(
      screen.getByText(/30\+ years of experience\. 100\+ projects completed\./i),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: /Start Your Project/i })).toHaveAttribute(
      'href',
      '#contact',
    );
  });
});

describe('ConstructionProgress', () => {
  it('updates scroll hint text at completion and triggers stage jumps', () => {
    const onSelect = vi.fn();
    const ref = { current: null };
    const { rerender } = render(
      <ConstructionProgress
        activeStageIndex={1}
        isCompleted={false}
        progressTrackRef={ref}
        onSelectStage={onSelect}
        onScrollHintClick={vi.fn()}
      />,
    );
    expect(screen.getByText(/^Scroll$/)).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: /Jump to Finishing stage/i }));
    expect(onSelect).toHaveBeenCalledWith(2);

    rerender(
      <ConstructionProgress
        activeStageIndex={3}
        isCompleted={true}
        progressTrackRef={ref}
        onSelectStage={onSelect}
        onScrollHintClick={vi.fn()}
      />,
    );
    expect(screen.getByText(/Continue Exploring/i)).toBeVisible();
  });
});

describe('ContactCTA', () => {
  it('displays verified details and composes a live WhatsApp draft without fake backend submit', () => {
    render(
      <ContactCTA
        selectedService="POP and False Ceiling Work"
        onNavigate={vi.fn()}
        onBackToHero={vi.fn()}
      />,
    );

    expect(screen.getByText(/Let's Build/i)).toBeVisible();
    expect(
      screen.getAllByText(/Teli Galli, Latur, Maharashtra, India/i).length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/open a ready message on WhatsApp/i),
    ).toBeVisible();

    const telLinks = screen.getAllByRole('link', { name: /\+91 9730785397/i });
    expect(telLinks.length).toBeGreaterThanOrEqual(1);
    telLinks.forEach((link) => {
      expect(link).toHaveAttribute('href', 'tel:+919730785397');
    });

    fireEvent.change(screen.getByLabelText(/Your Name/i), {
      target: { value: 'Imran' },
    });

    const openWa = screen.getByRole('link', { name: /Open in WhatsApp/i });
    const href = openWa.getAttribute('href') ?? '';
    expect(href).toContain('https://wa.me/919730785397?text=');
    expect(decodeURIComponent(href)).toContain('Imran');
    expect(decodeURIComponent(href)).toContain('POP and False Ceiling Work');
  });
});
