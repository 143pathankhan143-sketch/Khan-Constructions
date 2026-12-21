import type { LucideIcon } from 'lucide-react';
import {
  BrickWall,
  Building2,
  Calculator,
  CalendarClock,
  ClipboardCheck,
  Compass,
  Droplets,
  Eye,
  FileCheck2,
  Grid2x2,
  Hammer,
  HardHat,
  Home,
  KeyRound,
  Layers,
  PackageCheck,
  PaintBucket,
  Paintbrush,
  Ruler,
  ShieldCheck,
  Shovel,
  Sparkles,
  Store,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';

export type ServiceCategory =
  | 'all'
  | 'structure'
  | 'finishing'
  | 'planning'
  | 'management';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  category: Exclude<ServiceCategory, 'all'>;
  summary: string;
  icon: LucideIcon;
}

export const SERVICE_CATEGORIES: readonly {
  id: ServiceCategory;
  label: string;
  count: number;
}[] = [
  { id: 'all', label: 'All Services', count: 26 },
  { id: 'structure', label: 'Structural & Building', count: 7 },
  { id: 'finishing', label: 'Finishing & Interiors', count: 7 },
  { id: 'planning', label: 'Planning & Estimation', count: 5 },
  { id: 'management', label: 'Site & Quality Control', count: 7 },
];

/**
 * Owner-provided capabilities for Khan Constructions organized into 4 scannable disciplines.
 * Zero invented pricing, warranties, or certifications.
 */
export const SERVICES: readonly ServiceItem[] = [
  // Structural & Building Works (7)
  {
    id: 'complete-residential-construction',
    number: '01',
    title: 'Complete Residential Construction',
    category: 'structure',
    summary:
      'Execution of individual homes, duplexes, and multi-storey residential buildings built for long-term durability.',
    icon: Home,
  },
  {
    id: 'commercial-construction',
    number: '02',
    title: 'Commercial Construction',
    category: 'structure',
    summary:
      'Shops, offices, and commercial building structures delivered with disciplined scheduling and structural accuracy.',
    icon: Store,
  },
  {
    id: 'turnkey-lock-and-key-construction',
    number: '03',
    title: 'Turnkey / Lock and Key Construction',
    category: 'structure',
    summary:
      'Single-point construction delivery from excavation and procurement through finishing and ready-to-occupy handover.',
    icon: KeyRound,
  },
  {
    id: 'excavation-and-foundation',
    number: '04',
    title: 'Excavation and Foundation',
    category: 'structure',
    summary:
      'Site excavation, footing layout, PCC beds, plinth beams, and foundation execution aligned to soil and structural drawings.',
    icon: Shovel,
  },
  {
    id: 'rcc-structural-construction',
    number: '05',
    title: 'RCC Structural Construction',
    category: 'structure',
    summary:
      'Columns, beams, slabs, and staircases cast with accurate alignment, concrete compaction, and proper curing.',
    icon: Layers,
  },
  {
    id: 'reinforcement-and-shuttering',
    number: '06',
    title: 'Reinforcement and Shuttering',
    category: 'structure',
    summary:
      'Steel bar bending, tying, cover discipline, and level formwork shuttering executed strictly to structural drawings.',
    icon: Hammer,
  },
  {
    id: 'brickwork-and-masonry',
    number: '07',
    title: 'Brickwork and Masonry',
    category: 'structure',
    summary:
      'Plumb, properly bonded external envelopes and interior partition walls across every floor.',
    icon: BrickWall,
  },

  // Finishing & Interiors (7)
  {
    id: 'cement-plastering',
    number: '08',
    title: 'Cement Plastering',
    category: 'finishing',
    summary:
      'Smooth, true-level internal and external cement plaster coats prepared for durable painting and cladding.',
    icon: PaintBucket,
  },
  {
    id: 'pop-and-false-ceiling',
    number: '09',
    title: 'POP and False Ceiling Work',
    category: 'finishing',
    summary:
      'Interior POP punning and false ceiling framing designed for balanced lighting and clean ceiling planes.',
    icon: Sparkles,
  },
  {
    id: 'flooring-and-tiling',
    number: '10',
    title: 'Flooring and Tiling',
    category: 'finishing',
    summary:
      'Accurate floor leveling, tile alignment, and clean grouting across living areas, balconies, kitchens, and baths.',
    icon: Grid2x2,
  },
  {
    id: 'waterproofing',
    number: '11',
    title: 'Waterproofing',
    category: 'finishing',
    summary:
      'Preventive waterproofing execution for roofs, terraces, wet areas, and basements to guard against seepage.',
    icon: Droplets,
  },
  {
    id: 'plumbing-and-electrical-coordination',
    number: '12',
    title: 'Plumbing and Electrical Coordination',
    category: 'finishing',
    summary:
      'Stage-wise routing and concealment coordination with plumbing and electrical teams ahead of plastering and tiling.',
    icon: Wrench,
  },
  {
    id: 'painting-and-finishing',
    number: '13',
    title: 'Painting and Finishing',
    category: 'finishing',
    summary:
      'Surface preparation, primer coats, and interior/exterior painting for clean, weather-resistant finishes.',
    icon: Paintbrush,
  },
  {
    id: 'interior-finishing',
    number: '14',
    title: 'Interior Finishing',
    category: 'finishing',
    summary:
      'Coordinated finishing of walls, ceilings, flooring, trims, and detailing before final walkthrough.',
    icon: Building2,
  },

  // Planning & Estimation (5)
  {
    id: 'construction-cost-estimation',
    number: '15',
    title: 'Construction Cost Estimation',
    category: 'planning',
    summary:
      'Structured pre-construction cost estimates helping property owners plan realistic budgets before mobilization.',
    icon: Calculator,
  },
  {
    id: 'material-quantity-estimation',
    number: '16',
    title: 'Material Quantity Estimation',
    category: 'planning',
    summary:
      'Practical take-offs for cement, steel, sand, aggregate, bricks, and finishing quantities.',
    icon: Ruler,
  },
  {
    id: 'engineer-and-architect-coordination',
    number: '17',
    title: 'Engineer and Architect Coordination',
    category: 'planning',
    summary:
      'Direct on-site coordination with project architects and structural engineers to resolve technical details cleanly.',
    icon: Compass,
  },
  {
    id: 'construction-approved-drawings',
    number: '18',
    title: 'Construction According to Approved Drawings',
    category: 'planning',
    summary:
      'Strict adherence to approved architectural and structural blueprints across layout, reinforcement, and elevations.',
    icon: FileCheck2,
  },
  {
    id: 'project-scheduling',
    number: '19',
    title: 'Project Scheduling',
    category: 'planning',
    summary:
      'Stage-wise scheduling covering excavation, slab cycles, masonry, MEP coordination, finishing, and handover.',
    icon: CalendarClock,
  },

  // Site & Quality Management (7)
  {
    id: 'labour-management',
    number: '20',
    title: 'Labour Management',
    category: 'management',
    summary:
      'Daily deployment and coordination of skilled masons, bar benders, carpenters, plasterers, and helpers.',
    icon: Users,
  },
  {
    id: 'site-supervision',
    number: '21',
    title: 'Site Supervision',
    category: 'management',
    summary:
      'Hands-on daily monitoring of site execution, dimensions, levels, curing, and construction progress.',
    icon: Eye,
  },
  {
    id: 'material-procurement',
    number: '22',
    title: 'Material Procurement',
    category: 'management',
    summary:
      'Timely sourcing, verification, and on-site staging of construction materials aligned with active stages.',
    icon: PackageCheck,
  },
  {
    id: 'subcontractor-management',
    number: '23',
    title: 'Subcontractor Management',
    category: 'management',
    summary:
      'Coordinated scheduling of allied trades across site phases to prevent sequencing clashes and rework.',
    icon: UserCheck,
  },
  {
    id: 'quality-control',
    number: '24',
    title: 'Quality Control',
    category: 'management',
    summary:
      'Consistent checks on concrete workmanship, reinforcement spacing, masonry plumb, plaster levels, and curing.',
    icon: ClipboardCheck,
  },
  {
    id: 'site-safety-management',
    number: '25',
    title: 'Site Safety Management',
    category: 'management',
    summary:
      'Practical site discipline covering scaffolding stability, tidy work areas, and crew safety awareness.',
    icon: ShieldCheck,
  },
  {
    id: 'final-project-handover',
    number: '26',
    title: 'Final Project Handover',
    category: 'management',
    summary:
      'Detailed walkthrough, finishing touch-ups, and clean site readiness before transferring keys to the owner.',
    icon: HardHat,
  },
];
