import { assetUrl } from '../lib/assetUrl';

export type PortfolioCategory = 'all' | 'completed' | 'execution' | 'elevations';

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'all'>;
  badgeLabel: string;
  caption: string;
  src: string;
  alt: string;
  objectPosition?: string;
}

export const PORTFOLIO_CATEGORIES: readonly {
  id: PortfolioCategory;
  label: string;
  count: number;
}[] = [
  { id: 'all', label: 'All Works', count: 12 },
  { id: 'completed', label: 'Completed Buildings', count: 2 },
  { id: 'execution', label: 'On-Site Execution', count: 7 },
  { id: 'elevations', label: '3D Elevation Designs', count: 3 },
];

/**
 * Curated photographs and 3D architectural elevation designs from `Construction images.zip`.
 * Exact duplicates, low-resolution screenshots, and third-party branded images are excluded.
 */
export const PORTFOLIO_ITEMS: readonly PortfolioItem[] = [
  // Completed Buildings
  {
    id: 'completed-apartment-building',
    title: 'Multi-Storey Residential Apartment Building',
    category: 'completed',
    badgeLabel: 'Completed',
    caption:
      'Brown and ivory exterior facade with glass balconies and landscaped compound wall.',
    src: assetUrl('assets/portfolio/completed-apartment-building.jpg'),
    alt: 'Completed multi-storey residential apartment building with brown and ivory elevation and glass balconies',
    objectPosition: 'object-center',
  },
  {
    id: 'completed-modern-duplex',
    title: 'Modern Two-Storey Residence',
    category: 'completed',
    badgeLabel: 'Completed',
    caption:
      'Bronze-taupe framed columns, natural stone cladding, steel railings, and recessed lighting.',
    src: assetUrl('assets/portfolio/completed-modern-duplex.jpg'),
    alt: 'Completed two-storey modern residence with taupe architectural framing, stone cladding, and steel railings',
    objectPosition: 'object-[50%_28%]',
  },

  // On-Site Execution
  {
    id: 'site-plastered-residence',
    title: 'Exterior Plaster & Perforated Blockwork',
    category: 'execution',
    badgeLabel: 'On-Site',
    caption:
      'RCC structure with textured grey exterior plaster coat, ventilation jaali detailing, and compound wall.',
    src: assetUrl('assets/portfolio/completed-plastered-residence.jpg'),
    alt: 'Multi-storey residential building after exterior grey plastering with perforated architectural blockwork',
    objectPosition: 'object-[50%_26%]',
  },
  {
    id: 'site-rcc-multistorey',
    title: 'Multi-Storey RCC Frame & Shuttering',
    category: 'execution',
    badgeLabel: 'On-Site',
    caption:
      'Four-level reinforced concrete column-and-slab framework with brickwork infill and upper-slab shuttering.',
    src: assetUrl('assets/portfolio/site-rcc-multistorey.jpg'),
    alt: 'Multi-storey reinforced concrete framework with lower-floor brickwork and top-floor timber shuttering',
    objectPosition: 'object-[50%_30%]',
  },
  {
    id: 'site-brickwork-scaffolding',
    title: 'Brickwork & Bamboo Scaffolding Stage',
    category: 'execution',
    badgeLabel: 'On-Site',
    caption:
      'Brick infill, RCC floor bands, jaali openings, and perimeter scaffolding prior to plastering.',
    src: assetUrl('assets/portfolio/site-brickwork-scaffolding.jpg'),
    alt: 'Multi-storey brick masonry building surrounded by bamboo scaffolding during construction',
    objectPosition: 'object-center',
  },
  {
    id: 'site-exterior-plastering',
    title: 'Residential Exterior Plaster & Layout',
    category: 'execution',
    badgeLabel: 'On-Site',
    caption:
      'Two-storey residential front elevation during external plastering and balcony pergola framing.',
    src: assetUrl('assets/portfolio/site-exterior-plastering.jpg'),
    alt: 'Two-storey residential structure during exterior plastering with construction crew on site',
    objectPosition: 'object-center',
  },
  {
    id: 'site-brick-masonry-team',
    title: 'Column-Framed Brick Masonry',
    category: 'execution',
    badgeLabel: 'On-Site',
    caption:
      'Plumb red-brick partition and boundary walls framed cleanly between cast RCC columns.',
    src: assetUrl('assets/portfolio/site-brick-masonry-team.jpg'),
    alt: 'Masons laying red brick wall between reinforced concrete columns on an active construction site',
    objectPosition: 'object-[50%_30%]',
  },
  {
    id: 'site-louver-plaster-finish',
    title: 'Textured Plaster & Metal Louvers',
    category: 'execution',
    badgeLabel: 'On-Site',
    caption:
      'Wave-textured plaster panels, window grilles, rooftop pergola ribs, and vertical balcony louvers.',
    src: assetUrl('assets/portfolio/site-louver-plaster-finish.jpg'),
    alt: 'Multi-storey building facade with textured exterior plaster, window grilles, and vertical metal louvers',
    objectPosition: 'object-[50%_30%]',
  },
  {
    id: 'site-dusk-brickwork',
    title: 'Residential Masonry at Dusk',
    category: 'execution',
    badgeLabel: 'On-Site',
    caption:
      'Multi-storey residential brick masonry with external scaffolding and compound wall foundation.',
    src: assetUrl('assets/portfolio/site-dusk-brickwork.jpg'),
    alt: 'Multi-storey brick building with scaffolding and compound wall photographed at dusk',
    objectPosition: 'object-[50%_40%]',
  },

  // 3D Elevation Designs
  {
    id: 'elevation-villa-pergola',
    title: 'Modern Villa with Pergola Terrace',
    category: 'elevations',
    badgeLabel: '3D Design',
    caption:
      'Cantilevered timber-tone pergola roof, corner glazing, and white terrace balustrade.',
    src: assetUrl('assets/portfolio/elevation-villa-pergola.jpg'),
    alt: '3D architectural elevation render of a modern two-storey villa with pergola terrace',
    objectPosition: 'object-center',
  },
  {
    id: 'elevation-multi-unit',
    title: 'Multi-Unit Residence Concept',
    category: 'elevations',
    badgeLabel: '3D Design',
    caption:
      'Framed white balconies, brick-textured recesses, vertical louver shaft, and ground-level parking.',
    src: assetUrl('assets/portfolio/elevation-multi-unit.jpg'),
    alt: '3D architectural elevation render of a modern multi-unit residential building with parking',
    objectPosition: 'object-center',
  },
  {
    id: 'elevation-three-storey',
    title: 'Contemporary Three-Storey Residence',
    category: 'elevations',
    badgeLabel: '3D Design',
    caption:
      'Stacked stone cladding accents, dark charcoal balcony frames, glass railings, and stilt parking.',
    src: assetUrl('assets/portfolio/elevation-three-storey.jpg'),
    alt: '3D architectural elevation render of a contemporary three-storey residential building with stone accents',
    objectPosition: 'object-[50%_38%]',
  },
];
