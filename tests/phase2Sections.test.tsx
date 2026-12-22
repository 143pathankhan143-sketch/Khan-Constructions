import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PORTFOLIO_ITEMS } from '../src/data/portfolio';
import { SERVICES } from '../src/data/services';
import { AboutSection } from '../src/sections/AboutSection';
import { ProjectsShowcaseSection } from '../src/sections/ProjectsShowcaseSection';
import { ServicesSection } from '../src/sections/ServicesSection';

describe('ServicesSection', () => {
  it('renders 6 initial flip cards, expands to all 26 unique capabilities, filters categories, flips, opens HD lightbox, and wires inquiry/WhatsApp', async () => {
    const onInquire = vi.fn();
    const onLightboxChange = vi.fn();
    render(
      <ServicesSection
        reducedMotion={true}
        onInquireService={onInquire}
        onLightboxChange={onLightboxChange}
      />,
    );

    expect(SERVICES).toHaveLength(26);
    expect(new Set(SERVICES.map((s) => s.image)).size).toBe(26);
    expect(new Set(SERVICES.map((s) => s.lightboxImage)).size).toBe(26);
    expect(SERVICES.filter((s) => s.imageSource === 'owner-archive')).toHaveLength(4);
    expect(SERVICES.filter((s) => s.isIllustrative)).toHaveLength(22);

    const panel = screen.getByRole('tabpanel');
    // Initial collapsed All Services shows 6 visible cards
    expect(within(panel).getAllByRole('article')).toHaveLength(6);

    // Expand to reveal all 26 capabilities
    const expandBtn = screen.getByRole('button', {
      name: /Explore All 26 Capabilities/i,
    });
    fireEvent.click(expandBtn);
    expect(within(panel).getAllByRole('article')).toHaveLength(26);
    expect(
      screen.getByRole('button', { name: /Show Fewer Capabilities/i }),
    ).toBeVisible();

    // Verify all 26 rendered card images have unique non-empty src and descriptive alt
    const imgs = within(panel).getAllByRole('img');
    expect(imgs).toHaveLength(26);
    const srcs = imgs.map((img) => img.getAttribute('src') ?? '');
    expect(new Set(srcs).size).toBe(26);
    for (const img of imgs) {
      expect(img.getAttribute('src')).toMatch(/images\/services\/.*\.webp$/);
      expect((img.getAttribute('alt') ?? '').length).toBeGreaterThan(15);
    }

    // Flip first card & close with Escape
    const firstFlipBtn = within(panel).getByRole('button', {
      name: /View details for Complete Residential Construction/i,
    });
    expect(firstFlipBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(firstFlipBtn);
    expect(firstFlipBtn).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(firstFlipBtn).toHaveAttribute('aria-expanded', 'false');

    // Open Request Inquiry + verify WhatsApp link encoding
    const requestLinks = within(panel).getAllByRole('link', {
      name: /Request Inquiry/i,
    });
    fireEvent.click(requestLinks[0]);
    expect(onInquire).toHaveBeenCalledWith('Complete Residential Construction');

    const waLinks = within(panel).getAllByRole('link', {
      name: /WhatsApp inquiry for Complete Residential Construction/i,
    });
    expect(waLinks[0].getAttribute('href')).toContain('wa.me/919730785397');

    // Open HD YARL lightbox with prev/next/zoom/close controls & verify Lenis pause/resume callback
    const viewPhotoBtn = within(panel).getByRole('button', {
      name: /Open full photo of Complete Residential Construction/i,
    });
    fireEvent.click(viewPhotoBtn);
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(screen.getByLabelText('Close')).toBeVisible();
    expect(screen.getByLabelText('Next')).toBeVisible();
    expect(screen.getByLabelText('Previous')).toBeVisible();
    expect(screen.getByLabelText('Zoom in')).toBeVisible();
    expect(onLightboxChange).toHaveBeenLastCalledWith(true);

    const container = document.querySelector('.yarl__container') as Element;
    fireEvent.keyDown(container, { key: 'Escape' });
    await waitFor(() => {
      expect(onLightboxChange).toHaveBeenLastCalledWith(false);
    });

    // Filter across all 4 discipline categories
    fireEvent.click(screen.getByRole('tab', { name: /Structural & Building/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(7);

    fireEvent.click(screen.getByRole('tab', { name: /Finishing & Interiors/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(7);

    fireEvent.click(screen.getByRole('tab', { name: /Planning & Estimation/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(5);

    fireEvent.click(screen.getByRole('tab', { name: /Site & Quality Control/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(7);

    // Honest provenance disclosure present
    expect(
      screen.getByText(/Selected capability cards display illustrative imagery/i),
    ).toBeVisible();
  });
});

describe('ProjectsShowcaseSection', () => {
  it('renders 14 genuine construction photos without Curved/Grid/Ongoing/Zoom buttons and opens gesture lightbox', async () => {
    render(
      <ProjectsShowcaseSection reducedMotion={true} onRequestPortfolio={vi.fn()} />,
    );

    expect(PORTFOLIO_ITEMS).toHaveLength(14);
    expect(screen.getByText('30+ Years')).toBeVisible();
    expect(screen.getAllByText('300+').length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByRole('tab', { name: /Ongoing Construction/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Curved$/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Grid$/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Zoom$/i })).toBeNull();
    expect(screen.queryByText(/Visualization Concepts/i)).toBeNull();

    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getAllByRole('article')).toHaveLength(14);

    fireEvent.click(screen.getByRole('tab', { name: /Completed Buildings/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(2);

    fireEvent.click(screen.getByRole('tab', { name: /RCC & Structural Work/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(5);

    fireEvent.click(screen.getByRole('tab', { name: /Interior & Finishing/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(7);

    // Real construction photo opens button-free gesture lightbox
    fireEvent.click(
      screen.getByRole('button', { name: /Stepped Fluted Plaster Pilaster/i }),
    );
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(screen.queryByLabelText('Zoom in')).toBeNull();
    expect(screen.queryByLabelText('Zoom out')).toBeNull();
    expect(screen.queryByLabelText('Previous')).toBeNull();
    expect(screen.queryByLabelText('Next')).toBeNull();
    expect(screen.queryByLabelText('Close')).toBeNull();

    const container = document.querySelector('.yarl__container') as Element;
    fireEvent.keyDown(container, { key: 'Escape' });
  });
});

describe('AboutSection', () => {
  it('displays Ismail Khan real portrait photo and verified business details', () => {
    render(<AboutSection reducedMotion={true} />);

    expect(screen.getByRole('heading', { name: /Built on Experience/i })).toBeVisible();
    const portrait = screen.getByRole('img', { name: /Ismail Khan/i });
    expect(portrait).toHaveAttribute('src', '/assets/founder/ismail-khan.jpg');
    expect(
      screen.getAllByText(/Teli Galli, Latur, Maharashtra, India/i).length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /\+91 9730785397/i })).toHaveAttribute(
      'href',
      'tel:+919730785397',
    );
  });
});
