import type { LucideIcon } from 'lucide-react';
import {
  BrickWall,
  Building2,
  Calculator,
  CalendarClock,
  ClipboardCheck,
  Compass,
  FileCheck2,
  HardHat,
  Home,
  KeyRound,
  Layers,
  PackageCheck,
  PaintBucket,
  Ruler,
  ShieldCheck,
  Sparkles,
  Users,
  UserCheck,
  Wrench,
  Eye,
} from 'lucide-react';

export type ServiceCategory =
  | 'all'
  | 'execution'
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

export const SERVICE_CATEGORIES: {
  id: ServiceCategory;
  label: string;
  count: number;
}[] = [
  { id: 'all', label: 'All Services', count: 20 },
  { id: 'execution', label: 'Construction & Finishing', count: 8 },
  { id: 'planning', label: 'Planning & Estimation', count: 5 },
  { id: 'management', label: 'Site & Quality Control', count: 7 },
];

/**
 * Exact 20 services verified by the project owner (Khan Constructions).
 * No unverified services, pricing, or warranties added.
 */
export const SERVICES: readonly ServiceItem[] = [
  {
    id: 'turnkey-construction',
    number: '01',
    title: 'Turnkey Construction',
    category: 'execution',
    summary: 'End-to-end project delivery covering materials, labour, supervision, and handover under single coordination.',
    icon: Building2,
  },
  {
    id: 'lock-and-key-construction',
    number: '02',
    title: 'Lock and Key Construction',
    category: 'execution',
    summary: 'Complete ready-to-occupy construction managed from excavation through final finishing and key handover.',
    icon: KeyRound,
  },
  {
    id: 'residential-building-construction',
    number: '03',
    title: 'Residential Building Construction',
    category: 'execution',
    summary: 'Execution of individual homes and multi-storey residential buildings built for daily durability.',
    icon: Home,
  },
  {
    id: 'foundation-and-rcc-construction',
    number: '04',
    title: 'Foundation and RCC Construction',
    category: 'execution',
    summary: 'Footings, plinth beams, columns, slabs, and reinforced cement concrete work executed with disciplined curing.',
    icon: Layers,
  },
  {
    id: 'structural-construction',
    number: '05',
    title: 'Structural Construction',
    category: 'execution',
    summary: 'Load-bearing and framed RCC structural execution aligned closely to approved structural drawings.',
    icon: Wrench,
  },
  {
    id: 'brickwork-and-masonry',
    number: '06',
    title: 'Brickwork and Masonry',
    category: 'execution',
    summary: 'Plumb, aligned wall masonry for external envelopes and interior partitions across every floor.',
    icon: BrickWall,
  },
  {
    id: 'plastering-and-finishing',
    number: '07',
    title: 'Plastering and Finishing',
    category: 'execution',
    summary: 'Smooth internal and external plaster coats prepared for clean architectural painting and cladding.',
    icon: PaintBucket,
  },
  {
    id: 'pop-and-false-ceiling',
    number: '08',
    title: 'POP and False Ceiling',
    category: 'execution',
    summary: 'Interior POP punning and false ceiling framing to accommodate balanced lighting and clean finishes.',
    icon: Sparkles,
  },
  {
    id: 'construction-cost-estimation',
    number: '09',
    title: 'Construction Cost Estimation',
    category: 'planning',
    summary: 'Structured pre-construction cost estimates to help owners plan budgets before site work begins.',
    icon: Calculator,
  },
  {
    id: 'material-quantity-estimation',
    number: '10',
    title: 'Material Quantity Estimation',
    category: 'planning',
    summary: 'Practical quantity take-offs for cement, steel, aggregate, bricks, and finishing items.',
    icon: Ruler,
  },
  {
    id: 'architect-and-engineer-coordination',
    number: '11',
    title: 'Architect and Engineer Coordination',
    category: 'planning',
    summary: 'Direct on-site coordination with project architects and structural engineers to resolve details cleanly.',
    icon: Compass,
  },
  {
    id: 'construction-approved-drawings',
    number: '12',
    title: 'Construction According to Approved Drawings',
    category: 'planning',
    summary: 'Strict adherence to approved architectural and structural blueprints across layout and reinforcement.',
    icon: FileCheck2,
  },
  {
    id: 'project-scheduling',
    number: '13',
    title: 'Project Scheduling',
    category: 'planning',
    summary: 'Stage-wise scheduling of foundation, slab cycles, masonry, finishing, and handover milestones.',
    icon: CalendarClock,
  },
  {
    id: 'labour-management',
    number: '14',
    title: 'Labour Management',
    category: 'management',
    summary: 'Daily deployment and coordination of skilled masons, bar benders, carpenters, and helpers.',
    icon: Users,
  },
  {
    id: 'material-procurement',
    number: '15',
    title: 'Material Procurement',
    category: 'management',
    summary: 'Timely sourcing and on-site staging of construction materials aligned with active work stages.',
    icon: PackageCheck,
  },
  {
    id: 'site-supervision',
    number: '16',
    title: 'Site Supervision',
    category: 'management',
    summary: 'Hands-on daily monitoring of site execution, levels, alignments, and work progress.',
    icon: Eye,
  },
  {
    id: 'subcontractor-management',
    number: '17',
    title: 'Subcontractor Management',
    category: 'management',
    summary: 'Coordinated scheduling of allied trades across site stages to prevent rework and delays.',
    icon: UserCheck,
  },
  {
    id: 'quality-control',
    number: '18',
    title: 'Quality Control',
    category: 'management',
    summary: 'Regular checks on concrete workmanship, reinforcement spacing, masonry lines, and curing cycles.',
    icon: ClipboardCheck,
  },
  {
    id: 'site-safety-management',
    number: '19',
    title: 'Site Safety Management',
    category: 'management',
    summary: 'Practical site discipline covering scaffolding stability, work-area order, and crew safety awareness.',
    icon: ShieldCheck,
  },
  {
    id: 'final-project-handover',
    number: '20',
    title: 'Final Project Handover',
    category: 'management',
    summary: 'Final walkthrough, finishing touch-ups, and clean site readiness before transferring keys to the owner.',
    icon: HardHat,
  },
];
