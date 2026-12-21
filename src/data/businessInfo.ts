export interface NavItem {
  id: 'home' | 'services' | 'projects' | 'process' | 'about' | 'contact';
  label: string;
  available: boolean;
  href: string;
  futureMessage?: string;
}

export const BUSINESS_INFO = {
  company: 'Khan Constructions',
  owner: 'Ismail Khan',
  role: 'Construction Contractor',
  experience: '30+ Years',
  completedProjects: '500+',
  phoneDisplay: '+91 9730785397',
  phoneHref: 'tel:+919730785397',
  whatsappNumber: '919730785397',
  address: 'Teli Galli, Latur, Maharashtra, India',
  illustrativeNote:
    'Visual Note: The architectural building frames featured across this website represent an illustrative construction concept created for presentation purposes, not a verified client project.',
} as const;

export const WHATSAPP_MESSAGE =
  'Hello Ismail Khan, I would like to discuss a construction project with Khan Constructions.';

export function getWhatsAppHref(message: string = WHATSAPP_MESSAGE): string {
  return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', available: true, href: '#hero' },
  { id: 'services', label: 'Services', available: true, href: '#services' },
  { id: 'projects', label: 'Projects', available: true, href: '#projects' },
  { id: 'process', label: 'Our Process', available: true, href: '#our-process' },
  { id: 'about', label: 'About', available: true, href: '#about' },
  { id: 'contact', label: 'Contact', available: true, href: '#contact' },
];
