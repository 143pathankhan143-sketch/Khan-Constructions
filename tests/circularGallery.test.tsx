import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CircularGallery } from '../src/components/CircularGallery';
import { PORTFOLIO_CATEGORIES, PORTFOLIO_ITEMS } from '../src/data/portfolio';

describe('CircularGallery & Authentic Portfolio Data', () => {
  it('contains 14 unique genuine photographs across 3 non-empty categories with zero duplicates or ongoing entries', () => {
    expect(PORTFOLIO_ITEMS).toHaveLength(14);

    const ids = new Set(PORTFOLIO_ITEMS.map((i) => i.id));
    const srcs = new Set(PORTFOLIO_ITEMS.map((i) => i.src));
    const thumbs = new Set(PORTFOLIO_ITEMS.map((i) => i.thumb));
    expect(ids.size).toBe(14);
    expect(srcs.size).toBe(14);
    expect(thumbs.size).toBe(14);

    for (const item of PORTFOLIO_ITEMS) {
      expect(item.src).toMatch(/^\/assets\/portfolio\/.*\.jpg$/);
      expect(item.thumb).toMatch(/^\/assets\/portfolio\/thumbs\/.*\.webp$/);
      expect(item.src).not.toMatch(/picsum|unsplash/i);
      expect(item.alt.length).toBeGreaterThan(15);
    }

    expect(PORTFOLIO_CATEGORIES.map((c) => c.id)).toEqual([
      'all',
      'completed',
      'rcc',
      'finishing',
    ]);

    for (const cat of PORTFOLIO_CATEGORIES) {
      expect(cat.count).toBeGreaterThan(0);
      if (cat.id !== 'all') {
        expect(PORTFOLIO_ITEMS.filter((i) => i.category === cat.id)).toHaveLength(cat.count);
      }
    }
  });

  it('invokes onWebGLUnavailable gracefully when WebGL2 is unavailable', () => {
    const onUnavailable = vi.fn();
    render(
      <CircularGallery
        items={PORTFOLIO_ITEMS.slice(0, 2).map((i) => ({
          image: i.thumb,
          text: i.title,
          alt: i.alt,
        }))}
        openOnClick={false}
        onWebGLUnavailable={onUnavailable}
      />,
    );
    expect(onUnavailable).toHaveBeenCalledTimes(1);
  });
});
