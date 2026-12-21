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
  concurrency: number;
  prefetchAhead: number;
  prefetchBehind: number;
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

  if (isNarrow || lowMemory || slowNet) {
    return {
      cacheSize: 8,
      concurrency: 2,
      prefetchAhead: slowNet ? 2 : 4,
      prefetchBehind: 2,
    };
  }

  return {
    cacheSize: 18,
    concurrency: 4,
    prefetchAhead: 8,
    prefetchBehind: 3,
  };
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
    });

    rendererRef.current = renderer;
    cacheRef.current = cache;
    loaderRef.current = loader;
    firstFrameReadyRef.current = false;

    renderer.resize();

    let cancelled = false;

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

      // Warm up a small cache-budget-aware set of milestone keyframes so fast jumps stay crisp
      const keyframes =
        profile.cacheSize <= 10 ? KEYFRAME_PREFETCH_MOBILE : KEYFRAME_PREFETCH_DESKTOP;
      for (const kf of keyframes) {
        if (kf <= manifestRef.current.totalFrames && !cache.has(kf)) {
          void loader.requestFrame(kf, { priority: 'low' });
        }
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
