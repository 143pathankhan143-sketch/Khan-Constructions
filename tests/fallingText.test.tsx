import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ContactCTA } from '../src/components/ContactCTA';

describe('Footer Falling Physics', () => {
  it('tags the exact footer disclaimer, nav links, and copyright text with zero extra box or rebuild button', () => {
    const { container } = render(
      <ContactCTA onNavigate={() => {}} onBackToHero={() => {}} reducedMotion={true} />,
    );

    const footer = container.querySelector('footer');
    expect(footer).not.toBeNull();

    const pieces = [...(footer?.querySelectorAll('[data-fall-piece]') ?? [])].map((el) =>
      el.textContent?.trim(),
    );

    // Disclaimer words
    expect(pieces).toContain('Hero');
    expect(pieces).toContain('concepts.');

    // All 5 footer nav links tagged directly as real links
    for (const label of ['Home', 'Services', 'Projects', 'About', 'Contact']) {
      const link = screen.getByRole('link', { name: label });
      expect(link).toHaveAttribute('data-fall-piece');
    }

    // Copyright tokens
    expect(pieces).toContain('©');
    expect(pieces).toContain('2026');
    expect(pieces).toContain('Khan');
    expect(pieces).toContain('Constructions');
    expect(pieces).toContain('Ismail');
    expect(pieces).toContain('India');

    // No separate box, no Rebuild/Drop button
    expect(screen.queryByRole('button', { name: /Rebuild/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Drop$/i })).toBeNull();
    expect(screen.getByRole('link', { name: /Back to Top/i })).toHaveAttribute('href', '#hero');

    // Trigger is strictly on the disclaimer line (never auto-fall on scroll)
    const trigger = footer?.querySelector('[data-fall-trigger]');
    expect(trigger).not.toBeNull();
    expect(trigger?.textContent).toContain('Hero visuals are architectural concepts.');
  });
});
