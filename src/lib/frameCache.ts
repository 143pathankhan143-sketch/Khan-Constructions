export type DecodedFrameSource = ImageBitmap | HTMLImageElement;

export interface CachedFrame {
  index: number;
  source: DecodedFrameSource;
  width: number;
  height: number;
  lastUsed: number;
  pinned?: boolean;
}

export interface FrameCacheStats {
  size: number;
  maxEntries: number;
  hits: number;
  misses: number;
  evictions: number;
}

function isImageBitmap(source: DecodedFrameSource): source is ImageBitmap {
  return typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap;
}

function disposeSource(source: DecodedFrameSource): void {
  if (isImageBitmap(source)) {
    try {
      source.close();
    } catch {
      // Ignore already-closed bitmaps
    }
  }
}

/**
 * Bounded decoded-frame cache with distance- and direction-aware eviction
 * plus proper ImageBitmap disposal. Prevents loading all 240 frames into RAM.
 */
export class FrameCache {
  private readonly entries = new Map<number, CachedFrame>();
  private readonly maxEntries: number;
  private tick = 0;
  private hits = 0;
  private misses = 0;
  private evictions = 0;

  constructor(maxEntries: number) {
    this.maxEntries = Math.max(2, Math.round(maxEntries));
  }

  get capacity(): number {
    return this.maxEntries;
  }

  get size(): number {
    return this.entries.size;
  }

  has(index: number): boolean {
    return this.entries.has(index);
  }

  get(index: number): CachedFrame | undefined {
    const entry = this.entries.get(index);
    if (!entry) {
      this.misses += 1;
      return undefined;
    }
    this.hits += 1;
    entry.lastUsed = ++this.tick;
    return entry;
  }

  peek(index: number): CachedFrame | undefined {
    return this.entries.get(index);
  }

  set(
    index: number,
    source: DecodedFrameSource,
    width: number,
    height: number,
    options?: {
      targetFrame?: number;
      direction?: -1 | 0 | 1;
      protectedFrames?: Iterable<number>;
      pinned?: boolean;
    },
  ): void {
    const existing = this.entries.get(index);
    if (existing) {
      if (existing.source !== source) {
        disposeSource(existing.source);
      }
      existing.source = source;
      existing.width = width;
      existing.height = height;
      existing.lastUsed = ++this.tick;
      if (options?.pinned !== undefined) existing.pinned = options.pinned;
      return;
    }

    this.entries.set(index, {
      index,
      source,
      width,
      height,
      lastUsed: ++this.tick,
      pinned: options?.pinned ?? false,
    });

    this.evictIfNeeded(
      options?.targetFrame ?? index,
      options?.direction ?? 1,
      options?.protectedFrames,
    );
  }

  /**
   * Returns the nearest available cached frame to `targetIndex`, optionally constrained
   * by `maxDistance`. Returns undefined only when the cache is empty or outside range.
   */
  getNearest(targetIndex: number, maxDistance = Infinity): CachedFrame | undefined {
    const exact = this.entries.get(targetIndex);
    if (exact) {
      exact.lastUsed = ++this.tick;
      return exact;
    }

    let best: CachedFrame | undefined;
    let bestDist = Infinity;
    for (const entry of this.entries.values()) {
      const dist = Math.abs(entry.index - targetIndex);
      if (dist <= maxDistance && dist < bestDist) {
        best = entry;
        bestDist = dist;
      } else if (dist === bestDist && best && entry.lastUsed > best.lastUsed) {
        best = entry;
      }
    }
    return best;
  }

  getStats(): FrameCacheStats {
    return {
      size: this.entries.size,
      maxEntries: this.maxEntries,
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
    };
  }

  evictIfNeeded(
    targetFrame: number,
    direction: -1 | 0 | 1,
    protectedFrames?: Iterable<number>,
  ): void {
    if (this.entries.size <= this.maxEntries) return;

    const protectedSet = new Set<number>(protectedFrames ?? []);
    protectedSet.add(targetFrame);

    while (this.entries.size > this.maxEntries) {
      let victim: CachedFrame | undefined;
      let highestScore = -Infinity;

      for (const entry of this.entries.values()) {
        if (protectedSet.has(entry.index)) continue;

        // Protect pinned milestone frame 1 slightly unless cache pressure requires it
        const pinBonus = entry.pinned ? -18 : 0;
        const delta = entry.index - targetFrame;
        const absDist = Math.abs(delta);
        const movingAway =
          direction !== 0 && Math.sign(delta) !== 0 && Math.sign(delta) !== direction;
        // Frames already scrolled past are more likely to be evicted than frames ahead
        const directionWeight = movingAway ? 1.45 : 1.0;
        const agePenalty = (this.tick - entry.lastUsed) * 0.08;
        const score = absDist * directionWeight + agePenalty + pinBonus;

        if (score > highestScore) {
          highestScore = score;
          victim = entry;
        }
      }

      if (!victim) break;
      this.entries.delete(victim.index);
      disposeSource(victim.source);
      this.evictions += 1;
    }
  }

  clear(): void {
    for (const entry of this.entries.values()) {
      disposeSource(entry.source);
    }
    this.entries.clear();
  }
}
