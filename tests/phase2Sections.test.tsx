import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PORTFOLIO_ITEMS } from '../src/data/portfolio';
import { SERVICES } from '../src/data/services';
import { AboutSection } from '../src/sections/AboutSection';
import { ProjectsShowcaseSection } from '../src/sections/ProjectsShowcaseSection';
import { ServicesSection } from '../src/sections/ServicesSection';

describe('ServicesSection', () => {
  it('renders all 26 owner-provided capabilities and filters accurately by category', () => {
    const onInquire = vi.fn();
    render(<ServicesSection reducedMotion={true} onInquireService={onInquire} />);

    expect(SERVICES).toHaveLength(26);
    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getAllByRole('article')).toHaveLength(26);

    fireEvent.click(screen.getByRole('tab', { name: /Structural & Building/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(7);

    fireEvent.click(screen.getByRole('tab', { name: /Finishing & Interiors/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(7);

    fireEvent.click(screen.getByRole('tab', { name: /Planning & Estimation/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(5);

    fireEvent.click(screen.getByRole('tab', { name: /Site & Quality Control/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(7);

    const requestLinks = within(panel).getAllByRole('link', { name: /Request Inquiry/i });
    fireEvent.click(requestLinks[0]);
    expect(onInquire).toHaveBeenCalledTimes(1);
  });
});

describe('ProjectsShowcaseSection', () => {
  it('renders curated portfolio items, filters categories accurately, and supports lightbox navigation', () => {
    render(
      <ProjectsShowcaseSection reducedMotion={true} onRequestPortfolio={vi.fn()} />,
    );

    expect(PORTFOLIO_ITEMS).toHaveLength(12);
    expect(screen.getByText('30+ Years')).toBeVisible();
    expect(screen.getByText('500+')).toBeVisible();

    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getAllByRole('article')).toHaveLength(12);

    fireEvent.click(screen.getByRole('tab', { name: /Completed Buildings/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(2);

    fireEvent.click(screen.getByRole('tab', { name: /On-Site Execution/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(7);

    fireEvent.click(screen.getByRole('tab', { name: /3D Elevation Designs/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(3);

    fireEvent.click(
      screen.getByRole('button', { name: /Modern Villa with Pergola Terrace/i }),
    );
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(screen.getByText('1 / 3')).toBeVisible();

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText('2 / 3')).toBeVisible();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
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
