import type { CachedFrame } from './frameCache';
import { computeCanvasDrawRect } from './frameMapping';

export interface CanvasRendererOptions {
  maxDprDesktop?: number;
  maxDprMobile?: number;
  mobileBreakpoint?: number;
  coverThreshold?: number;
  focalX?: number;
  focalY?: number;
  forceMode?: 'cover' | 'contain';
}

/**
 * Decoupled HTML5 Canvas 2D renderer.
 * Manages DPR sizing, resize guards, and drawImage deduplication outside React state.
 */
export class CanvasRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly options: Required<Omit<CanvasRendererOptions, 'forceMode'>> & {
    forceMode?: 'cover' | 'contain';
  };

  private cssWidth = 0;
  private cssHeight = 0;
  private dpr = 1;
  private lastFrameIndex: number | null = null;
  private lastSource: CachedFrame['source'] | null = null;
  private lastFrame: CachedFrame | null = null;

  constructor(canvas: HTMLCanvasElement, options?: CanvasRendererOptions) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.options = {
      maxDprDesktop: options?.maxDprDesktop ?? 2,
      maxDprMobile: options?.maxDprMobile ?? 2,
      mobileBreakpoint: options?.mobileBreakpoint ?? 768,
      coverThreshold: options?.coverThreshold ?? 1.25,
      focalX: options?.focalX ?? 0.72,
      focalY: options?.focalY ?? 0.5,
      forceMode: options?.forceMode,
    };
  }

  get isSupported(): boolean {
    return this.ctx !== null;
  }

  get displayedFrameIndex(): number | null {
    return this.lastFrameIndex;
  }

  setForceMode(mode: 'cover' | 'contain' | undefined): void {
    if (this.options.forceMode !== mode) {
      this.options.forceMode = mode;
      if (this.lastFrame) {
        this.draw(this.lastFrame, true);
      }
    }
  }

  /**
   * Synchronizes canvas backing resolution with CSS dimensions and clamped DPR.
   * Returns true if dimensions changed.
   */
  resize(): boolean {
    const rect = this.canvas.getBoundingClientRect();
    const nextW = Math.max(1, Math.round(rect.width));
    const nextH = Math.max(1, Math.round(rect.height));
    const rawDpr = window.devicePixelRatio || 1;
    const maxDpr =
      window.innerWidth < this.options.mobileBreakpoint
        ? this.options.maxDprMobile
        : this.options.maxDprDesktop;
    const nextDpr = Math.min(rawDpr, maxDpr);

    if (
      nextW === this.cssWidth &&
      nextH === this.cssHeight &&
      nextDpr === this.dpr
    ) {
      return false;
    }

    this.cssWidth = nextW;
    this.cssHeight = nextH;
    this.dpr = nextDpr;

    const pixelW = Math.round(nextW * nextDpr);
    const pixelH = Math.round(nextH * nextDpr);
    if (this.canvas.width !== pixelW) this.canvas.width = pixelW;
    if (this.canvas.height !== pixelH) this.canvas.height = pixelH;

    if (this.lastFrame) {
      this.draw(this.lastFrame, true);
    }
    return true;
  }

  /**
   * Draws a cached frame only if the displayed frame or canvas size changed.
   */
  draw(frame: CachedFrame, force = false): boolean {
    if (!this.ctx) return false;
    if (this.cssWidth === 0 || this.cssHeight === 0) {
      this.resize();
    }

    if (
      !force &&
      frame.index === this.lastFrameIndex &&
      frame.source === this.lastSource
    ) {
      return false;
    }

    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const drawRect = computeCanvasDrawRect(
      this.cssWidth,
      this.cssHeight,
      frame.width,
      frame.height,
      {
        coverThreshold: this.options.coverThreshold,
        focalX: this.options.focalX,
        focalY: this.options.focalY,
        forceMode: this.options.forceMode,
      },
    );

    // Skip full-canvas fill when the image already covers every pixel
    const coversAll =
      drawRect.x <= 0 &&
      drawRect.y <= 0 &&
      drawRect.x + drawRect.width >= this.cssWidth &&
      drawRect.y + drawRect.height >= this.cssHeight;
    if (!coversAll) {
      ctx.fillStyle = '#0D0E12';
      ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'medium';
    ctx.drawImage(
      frame.source,
      drawRect.x,
      drawRect.y,
      drawRect.width,
      drawRect.height,
    );

    this.lastFrame = frame;
    this.lastFrameIndex = frame.index;
    this.lastSource = frame.source;
    return true;
  }

  dispose(): void {
    this.lastFrame = null;
    this.lastSource = null;
    this.lastFrameIndex = null;
  }
}
