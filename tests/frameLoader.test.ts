import { describe, expect, it, vi } from 'vitest';
import { FrameCache } from '../src/lib/frameCache';
import { FrameLoader, stripUtf8Bom } from '../src/lib/frameLoader';

function fakeImage(): HTMLImageElement {
  return { naturalWidth: 1280, naturalHeight: 720 } as unknown as HTMLImageElement;
}

describe('FrameLoader', () => {
  it('strips UTF-8 BOM safely from manifest JSON text', () => {
    const withBom = '\uFEFF{"totalFrames":240}';
    expect(JSON.parse(stripUtf8Bom(withBom))).toEqual({ totalFrames: 240 });
    expect(stripUtf8Bom('{"ok":true}')).toBe('{"ok":true}');
  });

  it('deduplicates concurrent requests for the same frame', async () => {
    const cache = new FrameCache(10);
    const fetcher = vi.fn(async () => {
      await new Promise((r) => setTimeout(r, 15));
      return fakeImage();
    });
    const loader = new FrameLoader({ cache, maxConcurrency: 4, fetcher });

    const [a, b, c] = await Promise.all([
      loader.requestFrame(5, { priority: 'normal' }),
      loader.requestFrame(5, { priority: 'high' }),
      loader.requestFrame(5, { priority: 'critical' }),
    ]);

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(a?.index).toBe(5);
    expect(b?.index).toBe(5);
    expect(c?.index).toBe(5);
    loader.dispose();
  });

  it('respects bounded concurrency limit', async () => {
    const cache = new FrameCache(16);
    let inFlight = 0;
    let maxSeen = 0;
    const fetcher = vi.fn(async () => {
      inFlight += 1;
      maxSeen = Math.max(maxSeen, inFlight);
      await new Promise((r) => setTimeout(r, 20));
      inFlight -= 1;
      return fakeImage();
    });

    const loader = new FrameLoader({ cache, maxConcurrency: 2, fetcher });
    await Promise.all([1, 2, 3, 4, 5, 6].map((i) => loader.requestFrame(i)));

    expect(maxSeen).toBeLessThanOrEqual(2);
    expect(cache.size).toBe(6);
    loader.dispose();
  });

  it('retries transient errors and recovers gracefully', async () => {
    const cache = new FrameCache(6);
    let attempts = 0;
    const fetcher = vi.fn(async () => {
      attempts += 1;
      if (attempts === 1) throw new Error('Transient network hiccup');
      return fakeImage();
    });

    const loader = new FrameLoader({ cache, maxConcurrency: 2, fetcher });
    const frame = await loader.requestFrame(12, { maxRetries: 2 });

    expect(frame?.index).toBe(12);
    expect(attempts).toBe(2);
    loader.dispose();
  });

  it('cleans up pending requests on dispose without throwing', async () => {
    const cache = new FrameCache(6);
    const fetcher = vi.fn(
      (_url: string, signal: AbortSignal) =>
        new Promise<HTMLImageElement>((_resolve, reject) => {
          signal.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          );
        }),
    );

    const loader = new FrameLoader({ cache, maxConcurrency: 2, fetcher });
    const p1 = loader.requestFrame(1);
    const p2 = loader.requestFrame(2);
    loader.dispose();

    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1).toBeNull();
    expect(r2).toBeNull();
  });
});
