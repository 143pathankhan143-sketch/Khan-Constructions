import { describe, expect, it } from 'vitest';
import { FrameCache } from '../src/lib/frameCache';

function fakeImage(id: number): HTMLImageElement {
  return { id, naturalWidth: 1280, naturalHeight: 720 } as unknown as HTMLImageElement;
}

describe('FrameCache', () => {
  it('enforces bounded capacity and protects active frames during eviction', () => {
    const cache = new FrameCache(4);
    cache.set(1, fakeImage(1), 1280, 720, { targetFrame: 1, direction: 1, pinned: true });
    cache.set(10, fakeImage(10), 1280, 720, { targetFrame: 10, direction: 1 });
    cache.set(50, fakeImage(50), 1280, 720, { targetFrame: 50, direction: 1 });
    cache.set(51, fakeImage(51), 1280, 720, { targetFrame: 51, direction: 1 });
    expect(cache.size).toBe(4);

    // Adding frame 52 when scrolling forward at 52 should evict the oldest/furthest behind (frame 10)
    cache.set(52, fakeImage(52), 1280, 720, {
      targetFrame: 52,
      direction: 1,
      protectedFrames: [52, 51],
    });
    expect(cache.size).toBe(4);
    expect(cache.has(52)).toBe(true);
    expect(cache.has(51)).toBe(true);
    expect(cache.getStats().evictions).toBe(1);
  });

  it('finds the nearest cached frame when an exact frame is unavailable', () => {
    const cache = new FrameCache(6);
    cache.set(1, fakeImage(1), 1280, 720);
    cache.set(22, fakeImage(22), 1280, 720);
    cache.set(133, fakeImage(133), 1280, 720);

    expect(cache.getNearest(25)?.index).toBe(22);
    expect(cache.getNearest(100)?.index).toBe(133);
    expect(cache.getNearest(25, 2)).toBeUndefined();
  });

  it('clears all cached entries cleanly', () => {
    const cache = new FrameCache(4);
    cache.set(1, fakeImage(1), 1280, 720);
    cache.set(2, fakeImage(2), 1280, 720);
    cache.clear();
    expect(cache.size).toBe(0);
  });
});
