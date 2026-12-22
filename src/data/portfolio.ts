import { assetUrl } from '../lib/assetUrl';

export type PortfolioCategory =
  | 'all'
  | 'completed'
  | 'rcc'
  | 'finishing';

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'all'>;
  badgeLabel: string;
  caption: string;
  /** Full-resolution verified original photograph used in the fullscreen lightbox. */
  src: string;
  /** Optimized WebP thumbnail used as a lightweight WebGL texture in CircularGallery. */
  thumb: string;
  alt: string;
  objectPosition?: string;
}

export const PORTFOLIO_CATEGORIES: readonly {
  id: PortfolioCategory;
  label: string;
  count: number;
}[] = [
  { id: 'all', label: 'All Work', count: 14 },
  { id: 'completed', label: 'Completed Buildings', count: 2 },
  { id: 'rcc', label: 'RCC & Structural Work', count: 5 },
  { id: 'finishing', label: 'Interior & Finishing', count: 7 },
];

/**
 * 14 genuine, watermark-free construction photographs supplied by the owner
 * in `Construction images.zip`. Exact duplicates, near-duplicate angles,
 * third-party branded images (#01, #07, #21, #96), ongoing-stage shots,
 * and 3D renders are excluded from the gallery.
 * Captions describe only the visibly verifiable construction work.
 */
export const PORTFOLIO_ITEMS: readonly PortfolioItem[] = [
  // Completed Buildings (2)
  {
    id: 'completed-apartment-building',
    title: 'Multi-Storey Residential Apartment Building',
    category: 'completed',
    badgeLabel: 'Completed',
    caption:
      'Completed brown and ivory multi-storey residential facade with glass balconies and compound wall.',
    src: assetUrl('assets/portfolio/completed-apartment-building.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/completed-apartment-building.webp'),
    alt: 'Completed multi-storey residential apartment building with brown and ivory elevation and glass balconies',
    objectPosition: 'object-center',
  },
  {
    id: 'completed-modern-duplex',
    title: 'Modern Two-Storey Residence',
    category: 'completed',
    badgeLabel: 'Completed',
    caption:
      'Completed two-storey residence with taupe framed columns, stone cladding, steel railings, and recessed lighting.',
    src: assetUrl('assets/portfolio/completed-modern-duplex.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/completed-modern-duplex.webp'),
    alt: 'Completed two-storey modern residence with taupe architectural framing, stone cladding, and steel railings',
    objectPosition: 'object-[50%_28%]',
  },

  // RCC & Structural Work (5)
  {
    id: 'site-rcc-multistorey',
    title: 'Multi-Storey RCC Frame & Shuttering',
    category: 'rcc',
    badgeLabel: 'RCC & Structure',
    caption:
      'Four-level reinforced concrete column-and-slab framework with lower brickwork infill and top-slab timber shuttering.',
    src: assetUrl('assets/portfolio/site-rcc-multistorey.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/site-rcc-multistorey.webp'),
    alt: 'Multi-storey reinforced concrete framework with lower-floor brickwork and top-floor timber shuttering',
    objectPosition: 'object-[50%_30%]',
  },
  {
    id: 'rcc-columns-shuttering',
    title: 'RCC Columns & Vertical Starter Rebar',
    category: 'rcc',
    badgeLabel: 'RCC & Structure',
    caption:
      'Ground-floor cast RCC columns and beam shuttering with vertical steel starter bars prepared for the upper storey.',
    src: assetUrl('assets/portfolio/rcc-columns-shuttering.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/rcc-columns-shuttering.webp'),
    alt: 'Cast reinforced concrete columns, timber beam shuttering, and extending vertical steel reinforcement bars',
    objectPosition: 'object-[50%_35%]',
  },
  {
    id: 'rcc-foundation-excavation',
    title: 'Foundation Excavation & RCC Shell',
    category: 'rcc',
    badgeLabel: 'RCC & Structure',
    caption:
      'Foundation pit excavation and reinforcement work in front of a two-storey cast RCC residential shell.',
    src: assetUrl('assets/portfolio/rcc-foundation-excavation.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/rcc-foundation-excavation.webp'),
    alt: 'Foundation excavation pit and crew working in front of a two-storey RCC structural building shell',
    objectPosition: 'object-[50%_40%]',
  },
  {
    id: 'rcc-rebar-plinth-masonry',
    title: 'Column Rebar Cages & Plinth Brickwork',
    category: 'rcc',
    badgeLabel: 'RCC & Structure',
    caption:
      'Exposed steel column reinforcement cages with stirrups framed cleanly alongside red-brick plinth masonry.',
    src: assetUrl('assets/portfolio/rcc-rebar-plinth-masonry.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/rcc-rebar-plinth-masonry.webp'),
    alt: 'Steel column reinforcement cages with stirrups alongside cast concrete plinth beam and brick masonry',
    objectPosition: 'object-center',
  },
  {
    id: 'rcc-slab-columns-interior',
    title: 'Interior RCC Slab, Columns & Staircase',
    category: 'rcc',
    badgeLabel: 'RCC & Structure',
    caption:
      'Cast RCC slab underside, structural columns, brick infill partitions, and ground-floor staircase core.',
    src: assetUrl('assets/portfolio/rcc-slab-columns-interior.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/rcc-slab-columns-interior.webp'),
    alt: 'Interior view of cast reinforced concrete columns, slab soffit, brick partition walls, and staircase',
    objectPosition: 'object-center',
  },

  // Interior & Finishing (7)
  {
    id: 'site-plastered-residence',
    title: 'Exterior Plaster & Perforated Blockwork',
    category: 'finishing',
    badgeLabel: 'Finishing',
    caption:
      'Grey exterior cement plaster finish with perforated jaali ventilation blockwork and plastered compound wall.',
    src: assetUrl('assets/portfolio/completed-plastered-residence.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/completed-plastered-residence.webp'),
    alt: 'Multi-storey residential building after exterior grey plastering with perforated architectural blockwork',
    objectPosition: 'object-[50%_26%]',
  },
  {
    id: 'site-louver-plaster-finish',
    title: 'Textured Plaster & Metal Louvers',
    category: 'finishing',
    badgeLabel: 'Finishing',
    caption:
      'Wave-textured plaster panels, window safety grilles, rooftop pergola ribs, and vertical balcony louvers.',
    src: assetUrl('assets/portfolio/site-louver-plaster-finish.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/site-louver-plaster-finish.webp'),
    alt: 'Multi-storey building facade with textured exterior plaster, window grilles, and vertical metal louvers',
    objectPosition: 'object-[50%_30%]',
  },
  {
    id: 'site-exterior-plastering',
    title: 'Residential Exterior Plaster & Layout',
    category: 'finishing',
    badgeLabel: 'Finishing',
    caption:
      'Two-storey front elevation during cement plastering, window framing, and balcony overhang finishing.',
    src: assetUrl('assets/portfolio/site-exterior-plastering.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/site-exterior-plastering.webp'),
    alt: 'Two-storey residential structure during exterior plastering with construction crew on site',
    objectPosition: 'object-center',
  },
  {
    id: 'finishing-fluted-column',
    title: 'Stepped Fluted Plaster Pilaster',
    category: 'finishing',
    badgeLabel: 'Finishing',
    caption:
      'Close-up of stepped architectural cement plaster pilaster detailing with sharp recessed groove lines.',
    src: assetUrl('assets/portfolio/finishing-fluted-column.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/finishing-fluted-column.webp'),
    alt: 'Close-up architectural plaster pilaster with clean stepped horizontal grooves',
    objectPosition: 'object-center',
  },
  {
    id: 'finishing-brick-staircase',
    title: 'Brick & Cement Screed Staircase',
    category: 'finishing',
    badgeLabel: 'Finishing',
    caption:
      'Interior masonry steps finished with leveled cement screed treads and clean aligned brick risers.',
    src: assetUrl('assets/portfolio/finishing-brick-staircase.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/finishing-brick-staircase.webp'),
    alt: 'Interior brick staircase steps finished with smooth cement screed treads',
    objectPosition: 'object-center',
  },
  {
    id: 'finishing-interior-archways',
    title: 'Interior Arched Openings & Moulding',
    category: 'finishing',
    badgeLabel: 'Finishing',
    caption:
      'Indoor arched openings with smooth cement wall plastering and framed decorative recess panels.',
    src: assetUrl('assets/portfolio/finishing-interior-archways.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/finishing-interior-archways.webp'),
    alt: 'Interior arched openings with moulded cement plaster wall paneling during finishing work',
    objectPosition: 'object-center',
  },
  {
    id: 'finishing-facade-painting',
    title: 'Exterior Putty, Painting & Louvers',
    category: 'finishing',
    badgeLabel: 'Finishing',
    caption:
      'Exterior white putty and painting stage with window louver grille installation from bamboo scaffolding.',
    src: assetUrl('assets/portfolio/finishing-facade-painting.jpg'),
    thumb: assetUrl('assets/portfolio/thumbs/finishing-facade-painting.webp'),
    alt: 'Painters working on a white finished multi-storey exterior facade with horizontal window louvers',
    objectPosition: 'object-[50%_28%]',
  },
];
