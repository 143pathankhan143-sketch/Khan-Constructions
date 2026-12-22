import {
  DEFAULT_FRAME_HEIGHT,
  DEFAULT_FRAME_WIDTH,
  DEFAULT_TOTAL_FRAMES,
} from '../data/constructionStages';
import { assetUrl } from './assetUrl';
import { FrameCache, type CachedFrame, type DecodedFrameSource } from './frameCache';
import { formatFramePath } from './frameMapping';

export interface SequenceManifest {
  totalFrames: number;
  originalWidth: number;
  originalHeight: number;
  basePath: string;
}

export const DEFAULT_MANIFEST: SequenceManifest = {
  totalFrames: DEFAULT_TOTAL_FRAMES,
  originalWidth: DEFAULT_FRAME_WIDTH,
  originalHeight: DEFAULT_FRAME_HEIGHT,
  basePath: assetUrl('assets/construction/frames'),
};

export interface LoadRequestOptions {
  priority?: 'critical' | 'high' | 'normal' | 'low';
  maxRetries?: number;
}

export interface FrameLoaderOptions {
  cache: FrameCache;
  totalFrames?: number;
  basePath?: string;
  maxConcurrency?: number;
  /** Optional compressed WebP Blob cache budget (bytes avg ~115 KB/frame). */
  maxBlobCache?: number;
  fetcher?: (url: string, signal: AbortSignal) => Promise<DecodedFrameSource>;
}

const PRIORITY_RANK = {
  critical: 0,
  high: 1,
  normal: 2,
  low: 3,
} as const;

interface QueuedTask {
  frameIndex: number;
  priority: number;
  sequenceOrder: number;
  maxRetries: number;
  resolve: (frame: CachedFrame | null) => void;
}

export function stripUtf8Bom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

export async function fetchSequenceManifest(
  manifestUrl = assetUrl('assets/construction/manifest.json'),
): Promise<SequenceManifest> {
  try {
    const response = await fetch(manifestUrl, { cache: 'force-cache' });
    if (!response.ok) return DEFAULT_MANIFEST;
    const rawText = await response.text();
    const parsed = JSON.parse(stripUtf8Bom(rawText)) as Partial<{
      totalFrames: number;
      originalWidth: number;
      originalHeight: number;
    }>;

    const totalFrames =
      typeof parsed.totalFrames === 'number' && parsed.totalFrames > 0
        ? Math.round(parsed.totalFrames)
        : DEFAULT_TOTAL_FRAMES;
    const originalWidth =
      typeof parsed.originalWidth === 'number' && parsed.originalWidth > 0
        ? Math.round(parsed.originalWidth)
        : DEFAULT_FRAME_WIDTH;
    const originalHeight =
      typeof parsed.originalHeight === 'number' && parsed.originalHeight > 0
        ? Math.round(parsed.originalHeight)
        : DEFAULT_FRAME_HEIGHT;

    return {
      totalFrames,
      originalWidth,
      originalHeight,
      basePath: DEFAULT_MANIFEST.basePath,
    };
  } catch {
    return DEFAULT_MANIFEST;
  }
}

async function defaultDecodeFrame(
  url: string,
  signal: AbortSignal,
): Promise<DecodedFrameSource> {
  const canUseBitmap = typeof createImageBitmap === 'function';

  if (canUseBitmap) {
    const response = await fetch(url, {
      signal,
      cache: 'force-cache',
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch frame (${response.status}): ${url}`);
    }
    const blob = await response.blob();
    if (signal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    return createImageBitmap(blob);
  }

  // Graceful fallback for environments without createImageBitmap
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    const onAbort = () => {
      img.src = '';
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });

    img.onload = async () => {
      signal.removeEventListener('abort', onAbort);
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // onload already guarantees usable image data
      }
      resolve(img);
    };
    img.onerror = () => {
      signal.removeEventListener('abort', onAbort);
      reject(new Error(`Failed to load image: ${url}`));
    };
    img.src = url;
  });
}

function getSourceDimensions(source: DecodedFrameSource): { width: number; height: number } {
  if (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) {
    return { width: source.width, height: source.height };
  }
  const img = source as HTMLImageElement;
  return {
    width: img.naturalWidth || img.width || DEFAULT_FRAME_WIDTH,
    height: img.naturalHeight || img.height || DEFAULT_FRAME_HEIGHT,
  };
}

/**
 * Progressive frame loader with request deduplication, bounded concurrency,
 * priority scheduling, retry recovery, and clean abort/disposal.
 */
export class FrameLoader {
  private readonly cache: FrameCache;
  private readonly basePath: string;
  private readonly maxConcurrency: number;
  private readonly maxBlobCache: number;
  private readonly hasCustomFetcher: boolean;
  private readonly fetcher: (url: string, signal: AbortSignal) => Promise<DecodedFrameSource>;

  private totalFrames: number;
  private activeCount = 0;
  private sequenceCounter = 0;
  private targetFrame = 1;
  private direction: -1 | 0 | 1 = 1;
  private protectedFrames = new Set<number>([1]);
  private disposed = false;

  /** Tier-1 compressed WebP Blob cache: keeps evicted frames decodable in ~2–5ms with zero network stall. */
  private readonly blobCache = new Map<number, Blob>();
  private readonly blobInFlight = new Map<number, Promise<Blob | null>>();
  private readonly inFlight = new Map<number, Promise<CachedFrame | null>>();
  private readonly queue: QueuedTask[] = [];
  private readonly abortControllers = new Map<number, AbortController>();
  private readonly failedCooldown = new Map<number, number>();
  private loadedCount = 0;
  private failedCount = 0;

  constructor(options: FrameLoaderOptions) {
    this.cache = options.cache;
    this.totalFrames = options.totalFrames ?? DEFAULT_TOTAL_FRAMES;
    this.basePath = options.basePath ?? DEFAULT_MANIFEST.basePath;
    this.maxConcurrency = Math.max(1, options.maxConcurrency ?? 4);
    this.maxBlobCache = Math.max(0, options.maxBlobCache ?? 0);
    this.hasCustomFetcher = Boolean(options.fetcher);
    this.fetcher = options.fetcher ?? defaultDecodeFrame;
  }

  private storeBlob(frameIndex: number, blob: Blob): void {
    if (this.maxBlobCache <= 0) return;
    if (this.blobCache.has(frameIndex)) {
      this.blobCache.delete(frameIndex);
    } else if (this.blobCache.size >= this.maxBlobCache) {
      // Evict the blob farthest from the current scroll target (never evict frame 1)
      let evictKey: number | null = null;
      let maxDist = -1;
      for (const key of this.blobCache.keys()) {
        if (key === 1 || key === this.targetFrame) continue;
        const dist = Math.abs(key - this.targetFrame);
        if (dist > maxDist) {
          maxDist = dist;
          evictKey = key;
        }
      }
      if (evictKey !== null) {
        this.blobCache.delete(evictKey);
      }
    }
    this.blobCache.set(frameIndex, blob);
  }

  private async fetchAndDecodeWithBlobCache(
    frameIndex: number,
    url: string,
    signal: AbortSignal,
  ): Promise<DecodedFrameSource> {
    if (this.hasCustomFetcher || this.maxBlobCache <= 0 || typeof createImageBitmap !== 'function') {
      return this.fetcher(url, signal);
    }

    let blob = this.blobCache.get(frameIndex) ?? null;
    if (!blob) {
      const pending = this.blobInFlight.get(frameIndex);
      if (pending) {
        blob = await pending;
      } else {
        const fetchPromise = fetch(url, { signal, cache: 'force-cache' })
          .then(async (response) => {
            if (!response.ok) {
              throw new Error(`Failed to fetch frame (${response.status}): ${url}`);
            }
            const data = await response.blob();
            this.storeBlob(frameIndex, data);
            return data;
          })
          .finally(() => {
            this.blobInFlight.delete(frameIndex);
          });
        this.blobInFlight.set(frameIndex, fetchPromise);
        blob = await fetchPromise;
      }
    }

    if (!blob) {
      throw new Error(`Missing blob for frame ${frameIndex}`);
    }
    if (signal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    return createImageBitmap(blob);
  }

  /** Background network-only prefetch into Tier-1 compressed Blob cache (low GPU RAM). */
  async prefetchBlob(frameIndex: number): Promise<void> {
    if (
      this.disposed ||
      this.hasCustomFetcher ||
      this.maxBlobCache <= 0 ||
      typeof createImageBitmap !== 'function'
    ) {
      return;
    }
    const safeIndex = Math.round(frameIndex);
    if (safeIndex < 1 || safeIndex > this.totalFrames) return;
    if (this.blobCache.has(safeIndex) || this.blobInFlight.has(safeIndex)) return;

    const url = formatFramePath(safeIndex, this.basePath);
    const controller = new AbortController();
    const promise = fetch(url, { signal: controller.signal, cache: 'force-cache' })
      .then(async (response) => {
        if (!response.ok || this.disposed) return null;
        const data = await response.blob();
        if (!this.disposed) this.storeBlob(safeIndex, data);
        return data;
      })
      .catch(() => null)
      .finally(() => {
        this.blobInFlight.delete(safeIndex);
      });
    this.blobInFlight.set(safeIndex, promise);
    await promise;
  }

  setTotalFrames(totalFrames: number): void {
    if (totalFrames > 0) this.totalFrames = Math.round(totalFrames);
  }

  updateContext(
    targetFrame: number,
    direction: -1 | 0 | 1,
    displayedFrame?: number,
  ): void {
    this.targetFrame = targetFrame;
    this.direction = direction;
    this.protectedFrames.clear();
    this.protectedFrames.add(targetFrame);
    if (displayedFrame !== undefined) {
      this.protectedFrames.add(displayedFrame);
    }
    this.reprioritizeQueue();
  }

  getMetrics() {
    return {
      loadedCount: this.loadedCount,
      failedCount: this.failedCount,
      activeCount: this.activeCount,
      queuedCount: this.queue.length,
      inFlightCount: this.inFlight.size,
      cache: this.cache.getStats(),
    };
  }

  /**
   * Drops low/normal queued requests that have drifted far away from the current scroll target
   * so critical target frames load immediately during rapid scrolling.
   */
  pruneDistantQueue(maxDistance: number): void {
    if (this.queue.length === 0) return;
    for (let i = this.queue.length - 1; i >= 0; i--) {
      const task = this.queue[i];
      if (
        task.priority >= PRIORITY_RANK.normal &&
        Math.abs(task.frameIndex - this.targetFrame) > maxDistance
      ) {
        this.queue.splice(i, 1);
        this.inFlight.delete(task.frameIndex);
        task.resolve(null);
      }
    }
  }

  requestFrame(
    frameIndex: number,
    options?: LoadRequestOptions,
  ): Promise<CachedFrame | null> {
    if (this.disposed) return Promise.resolve(null);

    const safeIndex = Math.round(frameIndex);
    if (safeIndex < 1 || safeIndex > this.totalFrames) {
      return Promise.resolve(null);
    }

    const cached = this.cache.get(safeIndex);
    if (cached) return Promise.resolve(cached);

    const existing = this.inFlight.get(safeIndex);
    if (existing) {
      // Promote queued priority if requested again with higher urgency
      const desiredRank = PRIORITY_RANK[options?.priority ?? 'normal'];
      const queued = this.queue.find((t) => t.frameIndex === safeIndex);
      if (queued && desiredRank < queued.priority) {
        queued.priority = desiredRank;
        queued.sequenceOrder = ++this.sequenceCounter;
        this.sortQueue();
      }
      return existing;
    }

    // Avoid hammering broken URLs on every scroll tick
    const cooldownUntil = this.failedCooldown.get(safeIndex) ?? 0;
    if (Date.now() < cooldownUntil && (options?.priority ?? 'normal') !== 'critical') {
      return Promise.resolve(null);
    }

    const promise = new Promise<CachedFrame | null>((resolve) => {
      const task: QueuedTask = {
        frameIndex: safeIndex,
        priority: PRIORITY_RANK[options?.priority ?? 'normal'],
        sequenceOrder: ++this.sequenceCounter,
        maxRetries: options?.maxRetries ?? 2,
        resolve,
      };
      this.queue.push(task);
      this.sortQueue();
      this.pump();
    });

    this.inFlight.set(safeIndex, promise);
    return promise;
  }

  private sortQueue(): void {
    this.queue.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      const distA = Math.abs(a.frameIndex - this.targetFrame);
      const distB = Math.abs(b.frameIndex - this.targetFrame);
      if (distA !== distB) return distA - distB;
      return b.sequenceOrder - a.sequenceOrder;
    });
  }

  private reprioritizeQueue(): void {
    if (this.queue.length > 1) this.sortQueue();
  }

  private pump(): void {
    if (this.disposed) return;

    while (this.activeCount < this.maxConcurrency && this.queue.length > 0) {
      const next = this.queue.shift();
      if (!next) break;
      this.activeCount += 1;
      void this.executeTask(next);
    }
  }

  private async executeTask(task: QueuedTask): Promise<void> {
    const { frameIndex, maxRetries } = task;
    const url = formatFramePath(frameIndex, this.basePath);
    let lastError: unknown = null;

    try {
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        if (this.disposed) {
          task.resolve(null);
          return;
        }

        const controller = new AbortController();
        this.abortControllers.set(frameIndex, controller);

        try {
          const source = await this.fetchAndDecodeWithBlobCache(
            frameIndex,
            url,
            controller.signal,
          );
          this.abortControllers.delete(frameIndex);

          if (this.disposed) {
            if (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) {
              source.close();
            }
            task.resolve(null);
            return;
          }

          const { width, height } = getSourceDimensions(source);
          this.cache.set(frameIndex, source, width, height, {
            targetFrame: this.targetFrame,
            direction: this.direction,
            protectedFrames: this.protectedFrames,
            pinned: frameIndex === 1,
          });
          this.failedCooldown.delete(frameIndex);
          this.loadedCount += 1;

          const stored = this.cache.peek(frameIndex) ?? null;
          task.resolve(stored);
          return;
        } catch (err) {
          this.abortControllers.delete(frameIndex);
          if ((err as { name?: string })?.name === 'AbortError' || this.disposed) {
            task.resolve(null);
            return;
          }
          lastError = err;
          if (attempt < maxRetries) {
            await new Promise<void>((r) => setTimeout(r, 120 * (attempt + 1)));
          }
        }
      }

      if (lastError !== null) {
        this.failedCount += 1;
        this.failedCooldown.set(frameIndex, Date.now() + 4000);
      }
      task.resolve(null);
    } finally {
      this.inFlight.delete(frameIndex);
      this.activeCount = Math.max(0, this.activeCount - 1);
      if (!this.disposed) this.pump();
    }
  }

  dispose(): void {
    this.disposed = true;
    for (const controller of this.abortControllers.values()) {
      controller.abort();
    }
    this.abortControllers.clear();

    while (this.queue.length > 0) {
      const task = this.queue.shift();
      task?.resolve(null);
    }
    this.inFlight.clear();
    this.blobInFlight.clear();
    this.blobCache.clear();
  }
}
