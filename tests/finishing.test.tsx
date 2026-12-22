import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContactCTA } from '../src/components/ContactCTA';
import { FloatingWhatsApp } from '../src/components/FloatingWhatsApp';
import { Header } from '../src/components/Header';
import { MobileActionBar } from '../src/components/MobileActionBar';
import { ProjectsShowcaseSection } from '../src/sections/ProjectsShowcaseSection';

afterEach(() => {
  document.body.style.overflow = '';
  vi.restoreAllMocks();
});

describe('Phase 3 Finishing Checks', () => {
  it('MobileActionBar reveals Call and WhatsApp links after scrolling past hero', () => {
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });

    render(<MobileActionBar />);
    const bar = screen.getByLabelText('Quick contact actions');
    expect(bar).toHaveAttribute('aria-hidden', 'true');

    Object.defineProperty(window, 'scrollY', { value: 900, configurable: true });
    fireEvent.scroll(window);

    expect(bar).toHaveAttribute('aria-hidden', 'false');
    expect(screen.getByRole('link', { name: /Call Now/i })).toHaveAttribute(
      'href',
      'tel:+919730785397',
    );
    expect(screen.getByRole('link', { name: /WhatsApp/i }).getAttribute('href')).toContain(
      'https://wa.me/919730785397',
    );
  });

  it('Header mobile menu locks body scroll and provides quick Call/WhatsApp links', () => {
    render(
      <Header
        activeNavId="home"
        onNavigate={vi.fn()}
        onDiscussProject={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByRole('link', { name: /^Call$/i })).toHaveAttribute(
      'href',
      'tel:+919730785397',
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.body.style.overflow).toBe('');
  });

  it('hides removed Build Progression block and opens button-free gesture lightbox closed via Escape', async () => {
    render(
      <ProjectsShowcaseSection reducedMotion={true} onRequestPortfolio={vi.fn()} />,
    );

    expect(screen.queryByText(/Build Progression/i)).toBeNull();
    expect(screen.queryByText(/Brickwork to Finish/i)).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: /Interior & Finishing/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Exterior Plaster & Perforated Blockwork/i }),
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeVisible();
    expect(screen.queryByLabelText('Zoom in')).toBeNull();
    expect(screen.queryByLabelText('Close')).toBeNull();

    const container = document.querySelector('.yarl__container') as Element;
    fireEvent.keyDown(container, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  it('ContactCTA announces clipboard copy via aria-live status', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<ContactCTA onNavigate={vi.fn()} onBackToHero={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /Copy Draft/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('status')).toHaveTextContent(
        /Draft message copied to clipboard/i,
      );
    });
  });

  it('FloatingWhatsApp renders official WhatsApp link pointing to verified number', () => {
    render(<FloatingWhatsApp />);
    const link = screen.getByRole('link', { name: /Chat on WhatsApp/i });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('href')).toContain('https://wa.me/919730785397');
    expect(link.querySelector('svg')).not.toBeNull();
  });
});
