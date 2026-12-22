export type StageId = 'foundation' | 'structure' | 'finishing' | 'completion';

export interface ConstructionStage {
  id: StageId;
  index: number;
  label: string;
  headlinePrimary: string;
  headlineAccent: string;
  supporting?: string;
  description: string;
  ctaLabel?: string;
  /** Inclusive start of normalized scroll progress [0..1] */
  startProgress: number;
  /** End of normalized scroll progress [0..1] */
  endProgress: number;
  /** Recommended progress point when user clicks the milestone marker */
  jumpProgress: number;
  /** Representative frame calibrated from actual sequence inspection */
  anchorFrame: number;
}

export const DEFAULT_TOTAL_FRAMES = 240;
export const DEFAULT_FRAME_WIDTH = 1280;
export const DEFAULT_FRAME_HEIGHT = 720;

/**
 * Calibrated piecewise-linear progress -> frame anchors derived from inspecting
 * the extracted 240-frame WebP sequence:
 * - frame_0001..frame_0021: Foundation plinths, rebar columns, workers
 * - frame_0022..frame_0132: Ground through 4th floor RCC columns, slabs, roof formwork
 * - frame_0133..frame_0197: Brickwork, plastering, glazing, scaffolding removal
 * - frame_0198..frame_0240: Final illuminated luxury building reveal
 */
export interface ProgressAnchor {
  progress: number;
  frame: number;
}

export const PROGRESS_FRAME_ANCHORS: readonly ProgressAnchor[] = [
  { progress: 0.0, frame: 1 },
  { progress: 0.15, frame: 22 },
  { progress: 0.57, frame: 133 },
  { progress: 0.83, frame: 198 },
  { progress: 1.0, frame: 240 },
];

/** Sparse milestone frames prefetched early so rapid scrubbing always has a crisp nearby image. */
export const KEYFRAME_PREFETCH_DESKTOP: readonly number[] = [
  1, 22, 80, 133, 165, 198, 240,
];

export const KEYFRAME_PREFETCH_MOBILE: readonly number[] = [
  1, 22, 133, 240,
];

export const CONSTRUCTION_STAGES: readonly ConstructionStage[] = [
  {
    id: 'foundation',
    index: 0,
    label: 'Foundation',
    headlinePrimary: 'Every Legacy Begins',
    headlineAccent: 'with a Strong Foundation.',
    description: 'Precision and experience from the very first step.',
    startProgress: 0,
    endProgress: 0.15,
    jumpProgress: 0,
    anchorFrame: 1,
  },
  {
    id: 'structure',
    index: 1,
    label: 'Structure',
    headlinePrimary: 'Strength in',
    headlineAccent: 'Every Structure.',
    description:
      'Experienced execution, from reinforced concrete to complete structural construction.',
    startProgress: 0.15,
    endProgress: 0.57,
    jumpProgress: 0.36,
    anchorFrame: 80,
  },
  {
    id: 'finishing',
    index: 2,
    label: 'Finishing',
    headlinePrimary: 'Precision in',
    headlineAccent: 'Every Detail.',
    description:
      'From masonry and plastering to the craftsmanship that completes every building.',
    startProgress: 0.57,
    endProgress: 0.83,
    jumpProgress: 0.70,
    anchorFrame: 165,
  },
  {
    id: 'completion',
    index: 3,
    label: 'Completion',
    headlinePrimary: 'Built to Last',
    headlineAccent: 'Generations.',
    supporting: '30+ years of experience. 300+ projects completed.',
    description:
      'Complete construction solutions, from foundation to final handover.',
    ctaLabel: 'Start Your Project',
    startProgress: 0.83,
    endProgress: 1,
    jumpProgress: 1,
    anchorFrame: 240,
  },
];
