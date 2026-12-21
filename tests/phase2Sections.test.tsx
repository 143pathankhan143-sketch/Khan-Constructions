import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SERVICES } from '../src/data/services';
import { AboutSection } from '../src/sections/AboutSection';
import { ProcessSection } from '../src/sections/ProcessSection';
import { ProjectsShowcaseSection } from '../src/sections/ProjectsShowcaseSection';
import { ServicesSection } from '../src/sections/ServicesSection';

describe('ServicesSection', () => {
  it('renders all 20 verified services and filters accurately by category', () => {
    const onInquire = vi.fn();
    render(<ServicesSection reducedMotion={true} onInquireService={onInquire} />);

    expect(SERVICES).toHaveLength(20);
    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getAllByRole('article')).toHaveLength(20);

    fireEvent.click(screen.getByRole('tab', { name: /Construction & Finishing/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(8);

    fireEvent.click(screen.getByRole('tab', { name: /Planning & Estimation/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(5);

    fireEvent.click(screen.getByRole('tab', { name: /Site & Quality Control/i }));
    expect(within(panel).getAllByRole('article')).toHaveLength(7);

    const requestBtns = within(panel).getAllByRole('button', { name: /Request Inquiry/i });
    fireEvent.click(requestBtns[0]);
    expect(onInquire).toHaveBeenCalledTimes(1);
  });
});

describe('ProcessSection', () => {
  it('shows 4 execution phases and triggers hero replay jump for each stage', () => {
    const onReplay = vi.fn();
    render(<ProcessSection reducedMotion={true} onReplayHeroStage={onReplay} />);

    const buttons = screen.getAllByRole('button', {
      name: /View Stage in Interactive Hero/i,
    });
    expect(buttons).toHaveLength(4);
    fireEvent.click(buttons[1]);
    expect(onReplay).toHaveBeenCalledWith(0.36);
  });
});

describe('ProjectsShowcaseSection', () => {
  it('clearly discloses illustrative concept frames and supports keyboard lightbox navigation', () => {
    render(
      <ProjectsShowcaseSection reducedMotion={true} onRequestPortfolio={vi.fn()} />,
    );

    expect(
      screen.getByText(/Illustrative Concept · Not a Client Project/i),
    ).toBeVisible();
    expect(screen.getByText('30+ Years')).toBeVisible();
    expect(screen.getByText('500+')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: /Excavation & RCC Foundation/i }));
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(screen.getByText('1 / 6')).toBeVisible();

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText('2 / 6')).toBeVisible();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('AboutSection', () => {
  it('displays verified Khan Constructions and Ismail Khan details cleanly', () => {
    render(<AboutSection reducedMotion={true} />);

    expect(screen.getByRole('heading', { name: /Built on Experience/i })).toBeVisible();
    expect(screen.getByText('Ismail Khan', { selector: 'p' })).toBeVisible();
    expect(
      screen.getAllByText(/Teli Galli, Latur, Maharashtra, India/i).length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /\+91 9730785397/i })).toHaveAttribute(
      'href',
      'tel:+919730785397',
    );
  });
});
