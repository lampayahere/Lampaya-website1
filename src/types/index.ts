export type ServiceCategory = 'web' | 'branding' | 'events' | 'social' | 'video' | 'merch';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  category: ServiceCategory;
  features: string[];
  buttonText: string;
  gradient: string;
}

export interface AdditionalService {
  id: string;
  title: string;
  category: string;
  description: string;
  iconName: string;
  tags: string[];
}

export interface Project {
  id: string;
  title: string;
  client?: string;
  category: 'Website' | 'Branding' | 'Social Media' | 'Event Management' | 'Video Production' | 'Customized Products' | 'Brand Collaborations';
  shortDescription: string;
  fullDescription: string;
  image: string;
  deliverables: string[];
  metrics?: { label: string; value: string }[];
  accentColor: string;
}

export interface Founder {
  name: string;
  role: string;
  bio: string;
  quote: string;
  linkedin?: string;
  instagram?: string;
  twitter?: string;
  avatarSeed: string;
}

export interface CityHub {
  id: 'varanasi' | 'lucknow' | 'prayagraj';
  name: string;
  hindiName: string;
  role: string;
  description: string;
  teamAvailability: string;
  featuredCapabilities: string[];
  coordinates: { x: number; y: number }; // Percentage on UP map
  deliveryNotice: string;
}

export interface ConsultationFormState {
  fullName: string;
  brandName: string;
  email: string;
  phone: string;
  service: string;
  city: string;
  projectDescription: string;
  preferredDate: string;
  preferredTime: string;
}

export interface ConsultationSubmission extends ConsultationFormState {
  id: string;
  submittedAt: string;
  status: 'pending' | 'confirmed';
}
