import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_TOTAL_FRAMES,
  KEYFRAME_PREFETCH_DESKTOP,
  KEYFRAME_PREFETCH_MOBILE,
} from '../data/constructionStages';
import { CanvasRenderer } from '../lib/canvasRenderer';
import { FrameCache } from '../lib/frameCache';
import {
  DEFAULT_MANIFEST,
  FrameLoader,
  fetchSequenceManifest,
  type SequenceManifest,
} from '../lib/frameLoader';
import { buildPrefetchWindow, clamp } from '../lib/frameMapping';

interface DeviceProfile {
  cacheSize: number;
  maxBlobCache: number;
  concurrency: number;
  prefetchAhead: number;
  prefetchBehind: number;
  warmAllBlobs: boolean;
  isSlowNet: boolean;
}

function detectDeviceProfile(): DeviceProfile {
  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;
  const nav =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & {
          deviceMemory?: number;
          connection?: { saveData?: boolean; effectiveType?: string };
        })
      : undefined;
  const lowMemory = typeof nav?.deviceMemory === 'number' && nav.deviceMemory <= 4;
  const slowNet =
    nav?.connection?.saveData === true ||
    nav?.connection?.effectiveType === '2g' ||
    nav?.connection?.effectiveType === 'slow-2g' ||
    nav?.connection?.effectiveType === '3g';

  if (slowNet) {
    return {
      cacheSize: 12,
      maxBlobCache: 32,
      concurrency: 3,
      prefetchAhead: 6,
      prefetchBehind: 3,
      warmAllBlobs: false,
      isSlowNet: true,
    };
  }

  if (isNarrow || lowMemory) {
    return {
      cacheSize: 20,
      maxBlobCache: 80,
      concurrency: 4,
      prefetchAhead: 10,
      prefetchBehind: 4,
      warmAllBlobs: false,
      isSlowNet: false,
    };
  }

  return {
    cacheSize: 48,
    maxBlobCache: 240,
    concurrency: 6,
    prefetchAhead: 18,
    prefetchBehind: 8,
    warmAllBlobs: true,
    isSlowNet: false,
  };
}

function buildEvenMilestones(totalFrames: number, count: number): number[] {
  if (count <= 1) return [1];
  const set = new Set<number>([1, 22, 133, 198, totalFrames]);
  const step = (totalFrames - 1) / (count - 1);
  for (let i = 0; i < count; i++) {
    set.add(Math.min(totalFrames, Math.max(1, Math.round(1 + i * step))));
  }
  return Array.from(set).sort((a, b) => a - b);
}

export interface UseImageSequenceResult {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  totalFrames: number;
  isFirstFrameReady: boolean;
  isCanvasSupported: boolean;
  requestFrame: (frameIndex: number, direction: -1 | 0 | 1) => void;
  getMetrics: () => ReturnType<FrameLoader['getMetrics']> | null;
}

/**
 * Owns the bounded FrameCache, progressive FrameLoader, and CanvasRenderer lifecycle.
 * Deliberately keeps per-frame scroll updates out of React state.
 */
export function useImageSequence(options: {
  enabled: boolean;
  initialFrame?: number;
}): UseImageSequenceResult {
  const { enabled, initialFrame = 1 } = options;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const cacheRef = useRef<FrameCache | null>(null);
  const loaderRef = useRef<FrameLoader | null>(null);
  const manifestRef = useRef<SequenceManifest>(DEFAULT_MANIFEST);

  const latestTargetRef = useRef<number>(initialFrame);
  const latestDirectionRef = useRef<-1 | 0 | 1>(1);
  const pendingRafRef = useRef<number | null>(null);
  const profileRef = useRef<DeviceProfile>(detectDeviceProfile());
  const firstFrameReadyRef = useRef<boolean>(false);

  const [totalFrames, setTotalFrames] = useState<number>(DEFAULT_TOTAL_FRAMES);
  const [isFirstFrameReady, setIsFirstFrameReady] = useState<boolean>(false);
  const [isCanvasSupported, setIsCanvasSupported] = useState<boolean>(true);

  const scheduleDrawForTarget = useCallback(() => {
    if (pendingRafRef.current !== null) return;

    pendingRafRef.current = window.requestAnimationFrame(() => {
      pendingRafRef.current = null;
      const renderer = rendererRef.current;
      const cache = cacheRef.current;
      const loader = loaderRef.current;
      if (!renderer || !cache || !loader) return;

      const target = clamp(
        Math.round(latestTargetRef.current),
        1,
        manifestRef.current.totalFrames,
      );
      const direction = latestDirectionRef.current;
      const profile = profileRef.current;

      loader.updateContext(
        target,
        direction,
        renderer.displayedFrameIndex ?? undefined,
      );

      // Draw exact frame immediately if cached
      const exact = cache.get(target);
      if (exact) {
        const drew = renderer.draw(exact);
        if (drew && !firstFrameReadyRef.current) {
          firstFrameReadyRef.current = true;
          setIsFirstFrameReady(true);
        }
      } else {
        // Fallback smoothly: draw nearest cached frame closer to target than current frame
        const nearest = cache.getNearest(target);
        if (nearest) {
          const displayed = renderer.displayedFrameIndex;
          const isCloser =
            displayed === null ||
            Math.abs(nearest.index - target) < Math.abs(displayed - target);
          if (isCloser) {
            const drew = renderer.draw(nearest);
            if (drew && !firstFrameReadyRef.current) {
              firstFrameReadyRef.current = true;
              setIsFirstFrameReady(true);
            }
          }
        }

        // Request exact target frame at high priority; stale response guard ensures old frames never overwrite
        void loader
          .requestFrame(target, { priority: target === 1 ? 'critical' : 'high' })
          .then((loaded) => {
            if (!loaded || !rendererRef.current) return;
            const currentTarget = latestTargetRef.current;
            const displayed = rendererRef.current.displayedFrameIndex;

            const shouldDraw =
              loaded.index === currentTarget ||
              displayed === null ||
              Math.abs(loaded.index - currentTarget) <
                Math.abs(displayed - currentTarget);

            if (shouldDraw) {
              const drew = rendererRef.current.draw(loaded);
              if (drew && !firstFrameReadyRef.current) {
                firstFrameReadyRef.current = true;
                setIsFirstFrameReady(true);
              }
            }
          });
      }

      // Direction-aware prefetch window + prune far stale low-priority work
      loader.pruneDistantQueue(profile.prefetchAhead * 3 + 12);
      const neighbors = buildPrefetchWindow(
        target,
        direction,
        manifestRef.current.totalFrames,
        profile.prefetchAhead,
        profile.prefetchBehind,
      );
      for (const n of neighbors) {
        if (!cache.has(n)) {
          void loader.requestFrame(n, { priority: 'normal' });
        }
      }
    });
  }, []);

  const requestFrame = useCallback(
    (frameIndex: number, direction: -1 | 0 | 1) => {
      if (!enabled) return;
      const clamped = clamp(
        Math.round(frameIndex),
        1,
        manifestRef.current.totalFrames,
      );
      latestTargetRef.current = clamped;
      if (direction !== 0) {
        latestDirectionRef.current = direction;
      }
      scheduleDrawForTarget();
    },
    [enabled, scheduleDrawForTarget],
  );

  const getMetrics = useCallback(() => {
    return loaderRef.current?.getMetrics() ?? null;
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const profile = detectDeviceProfile();
    profileRef.current = profile;

    const renderer = new CanvasRenderer(canvas, {
      maxDprDesktop: 2,
      maxDprMobile: 1.5,
      mobileBreakpoint: 768,
      coverThreshold: 1.15,
      focalX: 0.74,
      focalY: 0.5,
    });

    if (!renderer.isSupported) {
      setIsCanvasSupported(false);
      return;
    }

    const cache = new FrameCache(profile.cacheSize);
    const loader = new FrameLoader({
      cache,
      totalFrames: DEFAULT_MANIFEST.totalFrames,
      basePath: DEFAULT_MANIFEST.basePath,
      maxConcurrency: profile.concurrency,
      maxBlobCache: profile.maxBlobCache,
    });

    rendererRef.current = renderer;
    cacheRef.current = cache;
    loaderRef.current = loader;
    firstFrameReadyRef.current = false;

    renderer.resize();

    let cancelled = false;
    let warmupTimerId: number | null = null;

    // Prioritize first visible frame immediately
    const startFrame = clamp(Math.round(latestTargetRef.current), 1, DEFAULT_TOTAL_FRAMES);
    void loader.requestFrame(startFrame, { priority: 'critical' }).then((loaded) => {
      if (cancelled || !loaded || !rendererRef.current) return;
      const currentTarget = latestTargetRef.current;
      const displayed = rendererRef.current.displayedFrameIndex;
      if (
        displayed === null ||
        Math.abs(loaded.index - currentTarget) <= Math.abs(displayed - currentTarget)
      ) {
        rendererRef.current.draw(loaded);
        if (!firstFrameReadyRef.current) {
          firstFrameReadyRef.current = true;
          setIsFirstFrameReady(true);
        }
      }

      // Warm up evenly spaced milestone keyframes across 1..240 so rapid jumps stay crisp
      const baseKeyframes =
        profile.cacheSize <= 20
          ? KEYFRAME_PREFETCH_MOBILE
          : KEYFRAME_PREFETCH_DESKTOP;
      const evenKeyframes = buildEvenMilestones(
        manifestRef.current.totalFrames,
        profile.isSlowNet ? 6 : profile.warmAllBlobs ? 16 : 10,
      );
      const warmupSet = new Set<number>([...baseKeyframes, ...evenKeyframes]);
      for (const kf of warmupSet) {
        if (kf <= manifestRef.current.totalFrames && !cache.has(kf)) {
          void loader.requestFrame(kf, { priority: 'low' });
        }
      }

      // Gently warm compressed WebP Blobs in background on desktop/Wi-Fi (zero GPU RAM bloat)
      if (profile.warmAllBlobs) {
        const total = manifestRef.current.totalFrames;
        const backgroundFrames: number[] = [];
        for (let i = 1; i <= total; i++) {
          if (!warmupSet.has(i)) backgroundFrames.push(i);
        }
        let cursor = 0;
        const pumpBlobWarmup = () => {
          if (cancelled || cursor >= backgroundFrames.length) return;
          const batch = backgroundFrames.slice(cursor, cursor + 3);
          cursor += batch.length;
          void Promise.all(batch.map((idx) => loader.prefetchBlob(idx))).then(() => {
            if (!cancelled && cursor < backgroundFrames.length) {
              warmupTimerId = window.setTimeout(pumpBlobWarmup, 40);
            }
          });
        };
        warmupTimerId = window.setTimeout(pumpBlobWarmup, 250);
      }
    });

    // Validate manifest metadata in parallel (UTF-8 BOM safe)
    void fetchSequenceManifest().then((manifest) => {
      if (cancelled) return;
      manifestRef.current = manifest;
      loader.setTotalFrames(manifest.totalFrames);
      setTotalFrames(manifest.totalFrames);
    });

    // ResizeObserver for efficient DPR & orientation handling
    const handleResize = () => {
      renderer.resize();
    };
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        handleResize();
      });
      ro.observe(canvas);
    }
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });

    return () => {
      cancelled = true;
      if (warmupTimerId !== null) {
        window.clearTimeout(warmupTimerId);
        warmupTimerId = null;
      }
      if (pendingRafRef.current !== null) {
        window.cancelAnimationFrame(pendingRafRef.current);
        pendingRafRef.current = null;
      }
      ro?.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      loader.dispose();
      renderer.dispose();
      cache.clear();
      loaderRef.current = null;
      rendererRef.current = null;
      cacheRef.current = null;
    };
  }, [enabled]);

  return {
    canvasRef,
    totalFrames,
    isFirstFrameReady,
    isCanvasSupported,
    requestFrame,
    getMetrics,
  };
}
