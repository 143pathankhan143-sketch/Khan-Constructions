import {
  CONSTRUCTION_STAGES,
  DEFAULT_TOTAL_FRAMES,
  PROGRESS_FRAME_ANCHORS,
  type ConstructionStage,
  type ProgressAnchor,
} from '../data/constructionStages';
import { assetUrl } from './assetUrl';

export interface DrawRect {
  x: number;
  y: number;
  width: number;
  height: number;
  mode: 'cover' | 'contain';
}

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function formatFrameFilename(frameIndex: number): string {
  const safe = Math.max(1, Math.round(frameIndex));
  return `frame_${String(safe).padStart(4, '0')}.webp`;
}

export function formatFramePath(
  frameIndex: number,
  basePath = assetUrl('assets/construction/frames'),
): string {
  const trimmed = basePath.replace(/\/+$/, '');
  return `${trimmed}/${formatFrameFilename(frameIndex)}`;
}

/**
 * Maps normalized scroll progress [0..1] to a 1-based frame index [1..totalFrames].
 * Uses calibrated piecewise-linear anchors when totalFrames matches the default
 * 240-frame sequence; falls back to uniform linear mapping for arbitrary frame counts.
 */
export function mapProgressToFrame(
  progress: number,
  totalFrames: number = DEFAULT_TOTAL_FRAMES,
  anchors: readonly ProgressAnchor[] = PROGRESS_FRAME_ANCHORS,
): number {
  const safeTotal = Math.max(1, Math.round(totalFrames));
  const p = clamp(progress, 0, 1);

  if (safeTotal === 1) return 1;
  if (p <= 0) return 1;
  if (p >= 1) return safeTotal;

  // Use calibrated anchors when sequence size matches or scale anchors proportionally
  if (anchors.length >= 2) {
    const scaleRatio = (safeTotal - 1) / (DEFAULT_TOTAL_FRAMES - 1);
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i];
      const b = anchors[i + 1];
      if (p >= a.progress && p <= b.progress) {
        const span = b.progress - a.progress;
        const localT = span > 0 ? (p - a.progress) / span : 0;
        const rawFrame = a.frame + localT * (b.frame - a.frame);
        const scaled =
          safeTotal === DEFAULT_TOTAL_FRAMES
            ? rawFrame
            : 1 + (rawFrame - 1) * scaleRatio;
        return clamp(Math.round(scaled), 1, safeTotal);
      }
    }
  }

  return clamp(1 + Math.round(p * (safeTotal - 1)), 1, safeTotal);
}

/**
 * Inverse helper: maps a 1-based frame index back to normalized progress [0..1].
 */
export function mapFrameToProgress(
  frameIndex: number,
  totalFrames: number = DEFAULT_TOTAL_FRAMES,
  anchors: readonly ProgressAnchor[] = PROGRESS_FRAME_ANCHORS,
): number {
  const safeTotal = Math.max(1, Math.round(totalFrames));
  if (safeTotal === 1) return 0;
  const f = clamp(frameIndex, 1, safeTotal);
  if (f <= 1) return 0;
  if (f >= safeTotal) return 1;

  if (anchors.length >= 2 && safeTotal === DEFAULT_TOTAL_FRAMES) {
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i];
      const b = anchors[i + 1];
      if (f >= a.frame && f <= b.frame) {
        const span = b.frame - a.frame;
        const localT = span > 0 ? (f - a.frame) / span : 0;
        return clamp(a.progress + localT * (b.progress - a.progress), 0, 1);
      }
    }
  }

  return clamp((f - 1) / (safeTotal - 1), 0, 1);
}

/**
 * Returns the active storytelling stage for normalized progress [0..1].
 */
export function getStageForProgress(
  progress: number,
  stages: readonly ConstructionStage[] = CONSTRUCTION_STAGES,
): ConstructionStage {
  const p = clamp(progress, 0, 1);
  for (let i = 0; i < stages.length; i++) {
    const stage = stages[i];
    const isLast = i === stages.length - 1;
    if (p >= stage.startProgress && (isLast ? p <= stage.endProgress : p < stage.endProgress)) {
      return stage;
    }
  }
  return stages[0];
}

/**
 * Calculates aspect-ratio-preserving canvas draw geometry without stretching or distortion.
 * - Desktop / landscape (`mode = 'cover'`): fills viewport while anchoring toward the building on the right.
 * - Tablet portrait / mobile (`mode = 'contain'`): fits the complete architectural composition cleanly.
 */
export function computeCanvasDrawRect(
  canvasWidth: number,
  canvasHeight: number,
  sourceWidth: number,
  sourceHeight: number,
  options?: {
    coverThreshold?: number;
    focalX?: number;
    focalY?: number;
    forceMode?: 'cover' | 'contain';
  },
): DrawRect {
  const cw = Math.max(1, canvasWidth);
  const ch = Math.max(1, canvasHeight);
  const sw = Math.max(1, sourceWidth);
  const sh = Math.max(1, sourceHeight);

  const canvasAspect = cw / ch;
  const coverThreshold = options?.coverThreshold ?? 1.25;
  const mode = options?.forceMode ?? (canvasAspect >= coverThreshold ? 'cover' : 'contain');

  if (mode === 'contain') {
    const scale = Math.min(cw / sw, ch / sh);
    const width = sw * scale;
    const height = sh * scale;
    return {
      x: (cw - width) / 2,
      y: (ch - height) / 2,
      width,
      height,
      mode: 'contain',
    };
  }

  const focalX = clamp(options?.focalX ?? 0.72, 0, 1);
  const focalY = clamp(options?.focalY ?? 0.5, 0, 1);
  const scale = Math.max(cw / sw, ch / sh);
  const width = sw * scale;
  const height = sh * scale;

  // Center normally when width matches canvas; when cropping horizontally, lean toward focalX
  // so the right-side building stays prominently framed without leaving blank margins.
  const overflowX = Math.max(0, width - cw);
  const overflowY = Math.max(0, height - ch);

  return {
    x: -overflowX * focalX,
    y: -overflowY * focalY,
    width,
    height,
    mode: 'cover',
  };
}

/**
 * Computes an ordered prefetch window prioritizing the active scroll direction.
 */
export function buildPrefetchWindow(
  targetFrame: number,
  direction: -1 | 0 | 1,
  totalFrames: number,
  aheadCount: number,
  behindCount: number,
): number[] {
  const safeTotal = Math.max(1, totalFrames);
  const center = clamp(Math.round(targetFrame), 1, safeTotal);
  const dir: -1 | 1 = direction === -1 ? -1 : 1;
  const result: number[] = [];
  const seen = new Set<number>();

  const push = (frame: number) => {
    const f = Math.round(frame);
    if (f >= 1 && f <= safeTotal && f !== center && !seen.has(f)) {
      seen.add(f);
      result.push(f);
    }
  };

  // Prioritize immediate frames ahead in the scroll direction
  for (let step = 1; step <= aheadCount; step++) {
    push(center + step * dir);
  }
  // Keep a small reverse buffer for instant reversal
  for (let step = 1; step <= behindCount; step++) {
    push(center - step * dir);
  }

  return result;
}
