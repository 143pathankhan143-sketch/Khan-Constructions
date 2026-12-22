import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContactCTA } from '../src/components/ContactCTA';
import { ServiceCombobox } from '../src/components/ServiceCombobox';
import { SERVICES } from '../src/data/services';

afterEach(() => {
  vi.useRealTimers();
});

describe('ServiceCombobox', () => {
  it('renders custom combobox instead of native select, shows all 26 services, and isolates Lenis scroll', () => {
    const onChange = vi.fn();
    const { container } = render(
      <ServiceCombobox
        id="inquiry-service"
        label="Service Needed"
        services={SERVICES}
        value={SERVICES[0].title}
        onChange={onChange}
      />,
    );

    expect(container.querySelector('select')).toBeNull();
    const trigger = screen.getByRole('combobox', { name: /Service Needed/i });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const listbox = screen.getByRole('listbox');
    expect(listbox).toHaveAttribute('data-lenis-prevent');
    expect(within(listbox).getAllByRole('option')).toHaveLength(26);

    const selected = within(listbox).getByRole('option', {
      name: /Complete Residential Construction/i,
    });
    expect(selected).toHaveAttribute('aria-selected', 'true');
  });

  it('filters instantly while typing, supports empty state & clear, and selects via click', () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    render(
      <ServiceCombobox
        id="inquiry-service"
        label="Service Needed"
        services={SERVICES}
        value={SERVICES[0].title}
        onChange={onChange}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: /Service Needed/i });
    fireEvent.click(trigger);

    const search = screen.getByRole('searchbox', { name: /Search services/i });
    fireEvent.change(search, { target: { value: 'Waterproofing' } });

    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent(/Waterproofing/i);

    fireEvent.change(search, { target: { value: 'zzzz-no-match' } });
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByText(/No services match/i)).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: /Clear service search/i }));
    expect(screen.getAllByRole('option')).toHaveLength(26);

    fireEvent.change(search, { target: { value: 'Plastering' } });
    fireEvent.click(screen.getAllByRole('option')[0]);
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/Plastering/i));

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports keyboard navigation (ArrowDown, ArrowUp, Enter, Escape) and outside click close', () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    render(
      <div>
        <ServiceCombobox
          id="inquiry-service"
          label="Service Needed"
          services={SERVICES}
          value={SERVICES[0].title}
          onChange={onChange}
        />
        <button type="button">Outside</button>
      </div>,
    );

    const trigger = screen.getByRole('combobox', { name: /Service Needed/i });
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    const search = screen.getByRole('searchbox', { name: /Search services/i });

    fireEvent.keyDown(search, { key: 'ArrowDown' });
    fireEvent.keyDown(search, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith(SERVICES[1].title);

    act(() => {
      vi.advanceTimersByTime(250);
    });

    // Escape closes dropdown
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole('searchbox', { name: /Search services/i }), {
      key: 'Escape',
    });
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.queryByRole('listbox')).toBeNull();

    // Outside pointerdown closes dropdown
    fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeVisible();
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }));
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('preserves WhatsApp Inquiry link and Copy Draft inside ContactCTA', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const { container } = render(
      <ContactCTA onNavigate={vi.fn()} onBackToHero={vi.fn()} />,
    );
    expect(container.querySelector('select')).toBeNull();

    fireEvent.click(screen.getByRole('combobox', { name: /Service Needed/i }));
    fireEvent.change(screen.getByRole('searchbox', { name: /Search services/i }), {
      target: { value: 'Flooring' },
    });
    fireEvent.click(screen.getByRole('option', { name: /Flooring and Tiling/i }));

    const waHref =
      screen.getByRole('link', { name: /Open in WhatsApp/i }).getAttribute('href') ?? '';
    expect(decodeURIComponent(waHref)).toContain('Flooring and Tiling');

    fireEvent.click(screen.getByRole('button', { name: /Copy Draft/i }));
    await screen.findByText(/Draft message copied to clipboard/i);
    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining('Flooring and Tiling'),
    );
  });
});
