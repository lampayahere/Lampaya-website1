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

export interface PhysicalHub {
  id: 'varanasi' | 'lucknow' | 'prayagraj';
  name: string;
  hindiName: string;
  role: string;
  description: string;
  teamAvailability: string;
  featuredCapabilities: string[];
  coordinates: { x: number; y: number };
  deliveryNotice: string;
}

export interface PanIndiaNode {
  id: string;
  city: string;
  state: string;
  zone: 'North' | 'South' | 'West' | 'East' | 'Central';
  type: 'physical_hub' | 'collaboration_node';
  coordinates: { x: number; y: number }; // percentage on India map
  highlight: string;
}

export interface ConsultationFormState {
  fullName: string;
  brandName: string;
  email: string;
  phone: string;
  service: string;
  businessLocation: string; // "Where is your business located?" across any city/state in India
  projectDescription: string;
  preferredDate: string;
  preferredTime: string;
}

export interface ConsultationSubmission extends ConsultationFormState {
  id: string;
  submittedAt: string;
  status: 'pending' | 'confirmed';
}
