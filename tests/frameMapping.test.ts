import { describe, expect, it } from 'vitest';
import { CONSTRUCTION_STAGES } from '../src/data/constructionStages';
import {
  buildPrefetchWindow,
  computeCanvasDrawRect,
  formatFrameFilename,
  formatFramePath,
  getStageForProgress,
  mapFrameToProgress,
  mapProgressToFrame,
} from '../src/lib/frameMapping';

describe('frameMapping', () => {
  it('formats frame filenames and paths accurately with 4-digit zero padding', () => {
    expect(formatFrameFilename(1)).toBe('frame_0001.webp');
    expect(formatFrameFilename(42)).toBe('frame_0042.webp');
    expect(formatFrameFilename(240)).toBe('frame_0240.webp');
    expect(formatFramePath(12)).toBe('/assets/construction/frames/frame_0012.webp');
  });

  it('maps normalized scroll progress monotonically from frame 1 to frame 240', () => {
    expect(mapProgressToFrame(-0.5, 240)).toBe(1);
    expect(mapProgressToFrame(0, 240)).toBe(1);
    expect(mapProgressToFrame(0.15, 240)).toBe(22);
    expect(mapProgressToFrame(0.57, 240)).toBe(133);
    expect(mapProgressToFrame(0.83, 240)).toBe(198);
    expect(mapProgressToFrame(1, 240)).toBe(240);
    expect(mapProgressToFrame(1.4, 240)).toBe(240);

    let prev = 0;
    for (let step = 0; step <= 100; step++) {
      const f = mapProgressToFrame(step / 100, 240);
      expect(f).toBeGreaterThanOrEqual(prev);
      expect(f).toBeGreaterThanOrEqual(1);
      expect(f).toBeLessThanOrEqual(240);
      prev = f;
    }
  });

  it('reverses frame mapping cleanly back to progress', () => {
    expect(mapFrameToProgress(1, 240)).toBe(0);
    expect(mapFrameToProgress(22, 240)).toBeCloseTo(0.15, 3);
    expect(mapFrameToProgress(133, 240)).toBeCloseTo(0.57, 3);
    expect(mapFrameToProgress(198, 240)).toBeCloseTo(0.83, 3);
    expect(mapFrameToProgress(240, 240)).toBe(1);
  });

  it('returns the approved stage for every scroll boundary', () => {
    expect(getStageForProgress(0).id).toBe('foundation');
    expect(getStageForProgress(0.149).id).toBe('foundation');
    expect(getStageForProgress(0.15).id).toBe('structure');
    expect(getStageForProgress(0.569).id).toBe('structure');
    expect(getStageForProgress(0.57).id).toBe('finishing');
    expect(getStageForProgress(0.829).id).toBe('finishing');
    expect(getStageForProgress(0.83).id).toBe('completion');
    expect(getStageForProgress(1).id).toBe('completion');
    expect(CONSTRUCTION_STAGES).toHaveLength(4);
  });

  it('preserves aspect ratio on both desktop cover and portrait mobile contain', () => {
    const desktop = computeCanvasDrawRect(1440, 900, 1280, 720, { focalX: 0.74 });
    expect(desktop.mode).toBe('cover');
    expect(desktop.width / desktop.height).toBeCloseTo(1280 / 720, 4);
    expect(desktop.width).toBeGreaterThanOrEqual(1440);
    expect(desktop.height).toBeGreaterThanOrEqual(900);
    // Horizontal crop leans right to keep building unobstructed
    expect(desktop.x).toBeLessThan(0);

    const mobile = computeCanvasDrawRect(390, 844, 1280, 720);
    expect(mobile.mode).toBe('contain');
    expect(mobile.width).toBeLessThanOrEqual(390);
    expect(mobile.width / mobile.height).toBeCloseTo(1280 / 720, 4);
    expect(mobile.x).toBeCloseTo(0, 4);
  });

  it('builds direction-aware prefetch windows within valid frame bounds', () => {
    const forward = buildPrefetchWindow(50, 1, 240, 4, 2);
    expect(forward).toEqual([51, 52, 53, 54, 49, 48]);

    const backward = buildPrefetchWindow(50, -1, 240, 4, 2);
    expect(backward).toEqual([49, 48, 47, 46, 51, 52]);

    const atStart = buildPrefetchWindow(1, -1, 240, 3, 2);
    expect(atStart).toEqual([2, 3]);
    expect(atStart.every((n) => n >= 1 && n <= 240)).toBe(true);
  });
});
