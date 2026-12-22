import { describe, expect, it } from 'vitest';
import { render } from '../src/entry-server';

describe('SSR Prerender & Semantic SEO Integrity', () => {
  it('generates rich semantic HTML without JavaScript execution', () => {
    const html = render();

    // Exact semantic landmarks
    expect(html).toContain('<header');
    expect(html).toContain('<nav');
    expect(html).toContain('<main');
    expect(html).toContain('<footer');
    expect(html).toContain('<address');
    expect(html).toContain('<article');

    // Exactly one page-level h1 containing company name and tagline
    const h1Matches = html.match(/<h1\b[\s\S]*?<\/h1>/gi) ?? [];
    expect(h1Matches).toHaveLength(1);
    expect(h1Matches[0]).toContain('Khan Constructions');
    expect(h1Matches[0]).toContain('Built to Last Generations');

    // Crawlable anchor navigation links (not JS-only buttons)
    expect(html).toContain('href="#services"');
    expect(html).toContain('href="#projects"');
    expect(html).toContain('href="#about"');
    expect(html).toContain('href="#contact"');
    expect(html).toContain('href="tel:+919730785397"');
    expect(html).toContain('https://wa.me/919730785397');

    // Real business facts and new capabilities visible immediately in SSR HTML
    expect(html).toContain('Ismail Khan');
    expect(html).toContain('30+ Years');
    expect(html).toContain('100+');
    expect(html).toContain('Teli Galli, Latur, Maharashtra, India');
    expect(html).toContain('Commercial Construction');
    expect(html).toContain('Excavation and Foundation');
    expect(html).toContain('Reinforcement and Shuttering');
    expect(html).toContain('Flooring and Tiling');
    expect(html).toContain('Waterproofing');
    expect(html).toContain('Plumbing and Electrical Coordination');
    expect(html).toContain('Painting and Finishing');
    expect(html).toContain('Interior Finishing');
  });
});
