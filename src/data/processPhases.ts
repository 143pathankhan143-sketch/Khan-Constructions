import type { StageId } from './constructionStages';

export interface ProcessPhase {
  id: StageId;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  frameIndex: number;
  imageAlt: string;
  heroJumpProgress: number;
  deliverables: string[];
}

export interface ConceptGalleryFrame {
  id: string;
  frameIndex: number;
  phaseLabel: string;
  title: string;
  caption: string;
}

/**
 * Four execution phases aligned directly to the scroll-controlled Hero sequence.
 * Every image is pulled from the validated local 240-frame sequence and clearly
 * disclosed as an illustrative construction concept.
 */
export const PROCESS_PHASES: readonly ProcessPhase[] = [
  {
    id: 'foundation',
    number: '01',
    title: 'Planning & Foundation',
    subtitle: 'Drawings, estimates, footings & plinth execution',
    description:
      'Every reliable structure starts before the first pour—reviewing approved drawings, estimating costs and quantities, and executing accurate foundation and RCC plinth work.',
    frameIndex: 1,
    imageAlt: 'Illustrative foundation stage with concrete plinth beams, rebar columns, and site crew',
    heroJumpProgress: 0,
    deliverables: [
      'Construction Cost Estimation',
      'Material Quantity Estimation',
      'Construction According to Approved Drawings',
      'Foundation and RCC Construction',
    ],
  },
  {
    id: 'structure',
    number: '02',
    title: 'Structural Construction',
    subtitle: 'Multi-storey RCC framework & site coordination',
    description:
      'Column by column and slab by slab, we coordinate reinforcement, formwork, concrete pours, labour teams, and material deliveries in strict sequence with engineering plans.',
    frameIndex: 65,
    imageAlt: 'Illustrative multi-storey RCC column and slab framework under active construction',
    heroJumpProgress: 0.36,
    deliverables: [
      'Structural Construction',
      'Architect and Engineer Coordination',
      'Material Procurement',
      'Labour Management & Site Supervision',
    ],
  },
  {
    id: 'finishing',
    number: '03',
    title: 'Masonry & Finishing',
    subtitle: 'Brickwork, plastering, ceilings & facade craft',
    description:
      'Once the skeleton stands true, skilled masonry, smooth internal and external plastering, POP and false ceiling work, and disciplined quality checks shape the living spaces.',
    frameIndex: 160,
    imageAlt: 'Illustrative brickwork and exterior plastering stage with scaffolding',
    heroJumpProgress: 0.7,
    deliverables: [
      'Brickwork and Masonry',
      'Plastering and Finishing',
      'POP and False Ceiling',
      'Subcontractor Management & Quality Control',
    ],
  },
  {
    id: 'completion',
    number: '04',
    title: 'Safety, Review & Handover',
    subtitle: 'Ready-to-occupy lock and key completion',
    description:
      'Final inspections, detailing, safe site clearing, and a clean walkthrough ensure the finished building is handed over ready for its next generation.',
    frameIndex: 240,
    imageAlt: 'Illustrative completed illuminated modern multi-storey building at twilight',
    heroJumpProgress: 1,
    deliverables: [
      'Site Safety Management',
      'Project Scheduling Review',
      'Turnkey / Lock and Key Construction',
      'Final Project Handover',
    ],
  },
];

/**
 * Six real frames from the supplied concept sequence for interactive inspection
 * inside the Projects / Visual Concept section (clearly marked as illustrative).
 */
export const CONCEPT_GALLERY_FRAMES: readonly ConceptGalleryFrame[] = [
  {
    id: 'concept-foundation',
    frameIndex: 1,
    phaseLabel: 'Phase 01 · Frame 0001',
    title: 'Excavation & RCC Foundation',
    caption: 'Illustrative concept showing plinth beams, steel rebar column starters, and footing layout.',
  },
  {
    id: 'concept-first-slab',
    frameIndex: 36,
    phaseLabel: 'Phase 02 · Frame 0036',
    title: 'Ground & First Floor Slab',
    caption: 'Illustrative concept showing cured ground slab and vertical rebar for upper storeys.',
  },
  {
    id: 'concept-full-rcc',
    frameIndex: 100,
    phaseLabel: 'Phase 02 · Frame 0100',
    title: 'Full Multi-Storey RCC Frame',
    caption: 'Illustrative concept showing multi-level concrete framework with rooftop formwork.',
  },
  {
    id: 'concept-brickwork',
    frameIndex: 135,
    phaseLabel: 'Phase 03 · Frame 0135',
    title: 'Early Brickwork & Cladding Frame',
    caption: 'Illustrative concept transitioning from concrete skeleton to masonry infill and scaffolding.',
  },
  {
    id: 'concept-glazing',
    frameIndex: 175,
    phaseLabel: 'Phase 03 · Frame 0175',
    title: 'Plastering & Facade Glazing',
    caption: 'Illustrative concept showing rendered exterior walls, balcony rails, and active finishing.',
  },
  {
    id: 'concept-complete',
    frameIndex: 240,
    phaseLabel: 'Phase 04 · Frame 0240',
    title: 'Completed Architectural Concept',
    caption: 'Illustrative twilight elevation demonstrating finished lighting, glass balconies, and stonework.',
  },
];
