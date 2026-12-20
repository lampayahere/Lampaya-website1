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
  coordinates: { x: number; y: number };
  highlight: string;
}

export type BookingLocationSource = 'manual' | 'geolocation';

export interface ConsultationFormState {
  fullName: string;
  brandName: string;
  email: string;
  phone: string;
  service: string;
  businessLocation: string;
  placeName: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: number;
  longitude: number;
  hasCoordinates: boolean;
  locationSource: BookingLocationSource;
  projectDescription: string;
  preferredDate: string;
  preferredTime: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface ConsultationSubmission extends ConsultationFormState {
  id: string;
  bookingId: string;
  submittedAt: string;
  status: BookingStatus;
  adminNotes: string;
  notificationMessage?: string;
  emailDispatched?: boolean;
}

export interface ConversationEpisode {
  id: string;
  title: string;
  guestName: string;
  guestDesignation: string;
  guestCategory?: string;
  shortDescription: string;
  youtubeUrl: string;
  thumbnailUrl?: string;
  fallbackImage: string;
  highlights: string[];
}

export type OrderStatus =
  | 'Order Received'
  | 'Order Confirmed'
  | 'Processing'
  | 'Ready for Dispatch'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled';

export interface ProcessedLogoAsset {
  fileName: string;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
  dataUrl: string;
  width: number;
  height: number;
  byteSize: number;
}

export interface BottleOrderFormState {
  businessName: string;
  contactPerson: string;
  mobileNumber: string;
  email: string;
  deliveryAddress: string;
  city: string;
  state: string;
  pinCode: string;
  gstNumber: string;
  customisationInstructions: string;
  qty250Packets: number;
  qty500Packets: number;
  qty1000Packets: number;
  customerUid?: string;
  reorderOfOrderId?: string;
}

export interface BottleOrderRecord extends BottleOrderFormState {
  orderId: string;
  customerUid?: string;
  reorderOfOrderId?: string;
  qty250Bottles: number;
  qty500Bottles: number;
  qty1000Bottles: number;
  totalBottles: number;
  hasLogo: boolean;
  logoFileName: string;
  status: OrderStatus;
  statusNote: string;
  mobileTrackerHash: string;
  emailTrackerHash: string;
  notificationStatus: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface OrderTrackerRecord {
  trackerHash: string;
  orderId: string;
  businessName: string;
  cityState: string;
  qty250Packets: number;
  qty500Packets: number;
  qty1000Packets: number;
  totalBottles: number;
  hasLogo: boolean;
  status: OrderStatus;
  statusNote: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export const BUSINESS_TYPES = [
  'Restaurant',
  'Hotel',
  'Café',
  'Resort',
  'Event & Catering',
  'Corporate Office',
  'Other Business',
] as const;

export interface CustomerProfile {
  uid: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  businessName: string;
  businessType: string;
  gstNumber: string;
  businessAddress: string;
  city: string;
  state: string;
  pinCode: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface CustomerRegistrationInput {
  fullName: string;
  mobileNumber: string;
  email: string;
  password: string;
  businessName: string;
  businessType: string;
  gstNumber: string;
  businessAddress: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface PendingBottleOrderDraft {
  qty250Packets: number;
  qty500Packets: number;
  qty1000Packets: number;
  customisationInstructions: string;
  deliveryAddress?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  contactPerson?: string;
  mobileNumber?: string;
  businessName?: string;
  gstNumber?: string;
  reorderOfOrderId?: string;
  logoAsset?: ProcessedLogoAsset | null;
}
