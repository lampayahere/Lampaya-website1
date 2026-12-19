import { ServiceItem, AdditionalService, Project, PhysicalHub, PanIndiaNode } from '../types';
import { SITE_CONFIG } from '../config/siteConfig';

export const BRAND_INFO = {
  name: SITE_CONFIG.brand.name,
  formula: SITE_CONFIG.brand.formula,
  interpretation: SITE_CONFIG.brand.interpretation,
  tagline: SITE_CONFIG.brand.tagline,
  heroHeadline: 'MAKE YOUR BRAND GO VIRAL.',
  heroSubhead: 'We turn ideas into identities, businesses into brands, and brands into experiences people remember.',
  heroPillQuote: 'Think Different. Build Different. Grow Different.',
  originStory: 'LAMPAYA began with a simple thought: Every product can become an opportunity for a brand to connect with people. What started with customized water bottles grew into a larger vision of helping businesses build their identities through creativity and innovation. We believe that every business has a story. Our job is to help the world notice it.',
  panIndiaHeadline: 'ONE NATION. ENDLESS POSSIBILITIES.',
  panIndiaSubhead: 'FROM LOCAL ROOTS TO A PAN-INDIA PRESENCE.',
  panIndiaDescription: 'Great ideas deserve no geographical boundaries. LAMPAYA works with ambitious businesses, emerging startups, established brands and organisations across India. Whether you are building a business in a metropolitan city, growing a startup in a developing town or launching a brand anywhere in the country, our creative capabilities and digital-first approach help us collaborate beyond geographical boundaries. Wherever your vision takes you, we are ready to illuminate the path.',
  footerStatement: 'LAMPAYA is a Pan-India creative and brand-building partner helping businesses illuminate their identity through technology, creativity and meaningful experiences.',
  contact: SITE_CONFIG.social,
};

export const MAIN_SERVICES: ServiceItem[] = [
  {
    id: 'web-development',
    number: '01',
    title: 'WE BUILD DIGITAL EXPERIENCES.',
    tagline: 'WEBSITE DEVELOPMENT',
    description: 'From stunning websites to powerful digital platforms, we build experiences that make your business stand out.',
    category: 'web',
    features: [
      'Business Website Development',
      'E-commerce Websites',
      'Portfolio Websites',
      'Landing Pages',
      'UI/UX Design',
      'Website Redesign',
      'Website Maintenance',
    ],
    buttonText: 'EXPLORE WEBSITE SERVICES',
    gradient: 'from-orange-500/15 via-amber-500/5 to-transparent',
  },
  {
    id: 'branding-design',
    number: '02',
    title: 'WE GIVE IDEAS AN IDENTITY.',
    tagline: 'BRANDING & CREATIVE DESIGN',
    description: 'Your brand deserves more than a logo. We create visual identities that people recognize, remember and trust.',
    category: 'branding',
    features: [
      'Logo Design',
      'Brand Identity',
      'Brand Strategy',
      'Packaging Design',
      'Graphic Design',
      'Social Media Creatives',
      'Product Branding',
      'Customized Merchandise',
    ],
    buttonText: 'EXPLORE BRANDING',
    gradient: 'from-amber-500/15 via-rose-500/5 to-transparent',
  },
  {
    id: 'event-management',
    number: '03',
    title: 'WE TURN MOMENTS INTO MEMORIES.',
    tagline: 'EVENT MANAGEMENT',
    description: 'From concepts to execution, we create experiences that bring people, businesses and ideas together.',
    category: 'events',
    features: [
      'Corporate Events',
      'College Events',
      'Brand Activations',
      'Product Launches',
      'Conferences and Seminars',
      'Promotional Events',
      'Event Branding',
      'Creative Event Planning',
    ],
    buttonText: 'EXPLORE EVENT SERVICES',
    gradient: 'from-orange-600/15 via-yellow-500/5 to-transparent',
  },
];

export const ADDITIONAL_SERVICES: AdditionalService[] = [
  {
    id: 'social-media',
    title: 'Social Media Management',
    category: 'Digital Reach',
    description: 'Omnichannel growth, algorithm-engineered posting cadence, and engaged community cultivation across India.',
    iconName: 'Share2',
    tags: ['Instagram', 'LinkedIn', 'Community Growth'],
  },
  {
    id: 'video-production',
    title: 'Video Production',
    category: 'Visual Storytelling',
    description: 'Cinematic brand films, high-fidelity ad films, and commercial storytelling with broadcast quality.',
    iconName: 'Video',
    tags: ['4K Cinema', 'Studio Lighting', 'Brand Films'],
  },
  {
    id: 'video-editing',
    title: 'Professional Video Editing',
    category: 'Post-Production',
    description: 'Precision narrative cuts, color grading, spatial sound design, and viral pacing.',
    iconName: 'Scissors',
    tags: ['Color Grading', 'Sound Design', 'Motion FX'],
  },
  {
    id: 'reels-shorts',
    title: 'Reels and Short-form Content',
    category: 'Viral Media',
    description: 'Hook-first vertical video architectures calibrated for Instagram Reels and YouTube Shorts.',
    iconName: 'Smartphone',
    tags: ['Viral Hooks', 'Vertical Video', 'Trend Audio'],
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing',
    category: 'Performance',
    description: 'Precision targeting, performance marketing funnels, and ROI-centric advertising campaigns nationwide.',
    iconName: 'TrendingUp',
    tags: ['Meta Ads', 'Google Ads', 'Funnels'],
  },
  {
    id: 'content-strategy',
    title: 'Content Strategy',
    category: 'Brand Voice',
    description: 'Comprehensive editorial frameworks, tonal guides, and content calendars that establish authority.',
    iconName: 'BookOpen',
    tags: ['Copywriting', 'Positioning', 'Calendars'],
  },
  {
    id: 'promotional-campaigns',
    title: 'Promotional Campaigns',
    category: 'Activation',
    description: 'Integrated digital and on-ground launch blitzes engineered for maximum immediate buzz.',
    iconName: 'Megaphone',
    tags: ['Launches', 'PR Blitz', 'Influencers'],
  },
  {
    id: 'photography',
    title: 'Commercial Photography',
    category: 'Creative Asset',
    description: 'Product photography, editorial shoots, executive portraits, and architectural documentation.',
    iconName: 'Camera',
    tags: ['Product Stills', 'Lookbooks', 'Editorial'],
  },
  {
    id: 'custom-merchandise',
    title: 'Customized Promotional Products',
    category: 'Physical Branding',
    description: 'Our origin root: Bespoke luxury water bottles, custom corporate kits, and tactile merch delivered nationwide.',
    iconName: 'Package',
    tags: ['Custom Bottles', 'Executive Kits', 'Luxury Merch'],
  },
  {
    id: 'business-growth',
    title: 'Business Growth Solutions',
    category: 'Scale & Strategy',
    description: 'End-to-end brand auditing, customer touchpoint optimization, and revenue scaling models for Indian startups and enterprises.',
    iconName: 'Compass',
    tags: ['Consulting', 'Funnel Audit', 'Identity Scale'],
  },
];

export const PORTFOLIO_PROJECTS: Project[] = [
  {
    id: 'custom-bottles-origin',
    title: 'Lampaya Iconic Customized Bottles',
    client: 'Lampaya Signature Series',
    category: 'Customized Products',
    shortDescription: 'The foundational product line that launched Lampaya: turning everyday hydration into memorable brand identity.',
    fullDescription: 'Our journey began with a simple observation: everyday objects like drinkware are carried everywhere, creating hundreds of daily impressions. We engineered custom matte porcelain and brushed stainless steel vacuum bottles with precision laser branding and minimalist typography, showing how physical merchandise can feel like high luxury.',
    image: '/src/assets/images/portfolio_custom_bottles_1793943132277.jpg',
    deliverables: ['Custom Product Design', 'Industrial Sourcing', 'Laser Engraving', 'Luxury Packaging'],
    metrics: [
      { label: 'Units Delivered', value: '15,000+' },
      { label: 'Client Retention', value: '98%' },
      { label: 'Origin Year', value: 'Foundation' }
    ],
    accentColor: '#FF5500',
  },
  {
    id: 'digital-experience-studio',
    title: 'Nova Next-Gen Digital Experience',
    client: 'Nova Interactive',
    category: 'Website',
    shortDescription: 'High-speed 3D web platform with dynamic micro-interactions, custom WebGL lighting, and fluid layouts.',
    fullDescription: 'We built a bespoke web presence blending Apple-level minimalism with cutting-edge 3D interactive canvases. Fast-loading, accessible, and responsive across every device from mobile to 4K monitors.',
    image: '/src/assets/images/portfolio_digital_experience_1793943133227.jpg',
    deliverables: ['3D Web Development', 'Design System', 'Responsive UI/UX', 'Performance Optimization'],
    metrics: [
      { label: 'Avg Session Time', value: '4m 12s' },
      { label: 'Lighthouse Score', value: '99/100' },
      { label: 'Conversion Lift', value: '+142%' }
    ],
    accentColor: '#3B82F6',
  },
  {
    id: 'nexus-brand-activation',
    title: 'Nexus Apex Summit & Brand Activation',
    client: 'Nexus Global',
    category: 'Event Management',
    shortDescription: 'Full-scale immersive stage design, synchronized LED choreography, and high-impact experiential launch.',
    fullDescription: 'From stage architecture and moving spotlights to customized attendee credentials and digital registration lounges, Lampaya orchestrated an unforgettable summit experience connecting industry leaders.',
    image: '/src/assets/images/portfolio_event_stage_1793943133417.jpg',
    deliverables: ['Stage Architecture', 'LED Motion Graphics', 'Event Branding', 'Live Coordination'],
    metrics: [
      { label: 'Attendees', value: '2,400+' },
      { label: 'Social Reach', value: '1.2M+' },
      { label: 'Event NPS', value: '94' }
    ],
    accentColor: '#EC4899',
  },
  {
    id: 'arque-luxe-identity',
    title: 'Arqué Luxe Comprehensive Identity System',
    client: 'Arqué International',
    category: 'Branding',
    shortDescription: 'A complete tactile and digital branding system: embossed stationery, luxury packaging, and gold-foil identity.',
    fullDescription: 'Crafted with timeless elegance, this identity package combines tactile linen textures, metallic brass accents, and minimalist letterforms that communicate supreme authority and bespoke craft.',
    image: '/src/assets/images/lampaya_brand_merch_1793943133399.jpg',
    deliverables: ['Logo & Typography', 'Stationery Suite', 'Packaging Architecture', 'Brand Guidelines'],
    metrics: [
      { label: 'Brand Value', value: 'Tier 1' },
      { label: 'Touchpoints', value: '34 Items' },
      { label: 'Brand Recognition', value: '+85%' }
    ],
    accentColor: '#EAB308',
  },
];

/**
 * 3 Physical Operational Hubs in Uttar Pradesh
 */
export const PHYSICAL_HUBS: PhysicalHub[] = [
  {
    id: 'varanasi',
    name: 'Varanasi',
    hindiName: 'वाराणसी (काशी)',
    role: 'Origin & Bespoke Merchandise Hub',
    description: 'The sacred city of light where Lampaya was born. Our flagship workshop handles customized merchandise, precision water bottle personalization, and regional brand activations.',
    teamAvailability: 'Active On-Ground Workshop & Creative Squad',
    featuredCapabilities: ['Custom Water Bottle Crafting', 'Brand Identity Studios', 'Cultural Brand Activations', 'Direct Consultations'],
    coordinates: { x: 504.4, y: 423.0 },
    deliveryNotice: 'Physical sample prototypes & dedicated on-ground coordination.',
  },
  {
    id: 'lucknow',
    name: 'Lucknow',
    hindiName: 'लखनऊ',
    role: 'Digital Experience & Technology Center',
    description: 'Our state capital innovation center drives full-stack digital platforms, high-speed 3D interactive web builds, and corporate event productions.',
    teamAvailability: 'Dedicated Digital & Production Engineering Unit',
    featuredCapabilities: ['3D Web Experiences', 'Corporate Event Management', 'Media & Ad Film Production', 'Enterprise Brand Strategy'],
    coordinates: { x: 448.9, y: 376.4 },
    deliveryNotice: 'Rapid corporate deployment and in-person creative sessions.',
  },
  {
    id: 'prayagraj',
    name: 'Prayagraj',
    hindiName: 'प्रयागराज',
    role: 'Brand Activation & Event Production Hub',
    description: 'Positioned at the historic Triveni Sangam, our team handles large-scale youth summits, public brand activations, and institutional partnerships.',
    teamAvailability: 'On-Ground Activation & Event Operations Squad',
    featuredCapabilities: ['College & Youth Festivals', 'Promotional Campaigns', 'Institutional Merchandise', 'Experiential Marketing'],
    coordinates: { x: 473.5, y: 419.4 },
    deliveryNotice: 'Full stage, audio-visual, and on-ground deployment.',
  },
];

/**
 * Pan-India Collaboration Network
 * Demonstrates client reach across all major regions of India
 */
export const PAN_INDIA_NODES: PanIndiaNode[] = [
  { id: 'delhi', city: 'Delhi NCR', state: 'National Capital Region', zone: 'North', type: 'collaboration_node', coordinates: { x: 346.5, y: 321.7 }, highlight: 'Startups & Corporate Giants' },
  { id: 'mumbai', city: 'Mumbai', state: 'Maharashtra', zone: 'West', type: 'collaboration_node', coordinates: { x: 227.9, y: 607.8 }, highlight: 'Media, Entertainment & Finance' },
  { id: 'bengaluru', city: 'Bengaluru', state: 'Karnataka', zone: 'South', type: 'collaboration_node', coordinates: { x: 357.1, y: 781.8 }, highlight: 'Tech Startups & Product Brands' },
  { id: 'hyderabad', city: 'Hyderabad', state: 'Telangana', zone: 'South', type: 'collaboration_node', coordinates: { x: 381.5, y: 656.5 }, highlight: 'Global Enterprises & Tech Hubs' },
  { id: 'kolkata', city: 'Kolkata', state: 'West Bengal', zone: 'East', type: 'collaboration_node', coordinates: { x: 652.0, y: 505.3 }, highlight: 'Heritage & Creative Commerce' },
  { id: 'ahmedabad', city: 'Ahmedabad', state: 'Gujarat', zone: 'West', type: 'collaboration_node', coordinates: { x: 219.5, y: 491.9 }, highlight: 'D2C Brands & Manufacturing' },
  { id: 'pune', city: 'Pune', state: 'Maharashtra', zone: 'West', type: 'collaboration_node', coordinates: { x: 254.7, y: 623.8 }, highlight: 'Education & Innovation Startups' },
  { id: 'jaipur', city: 'Jaipur', state: 'Rajasthan', zone: 'North', type: 'collaboration_node', coordinates: { x: 307.6, y: 374.4 }, highlight: 'Hospitality & Luxury Retail' },
  { id: 'chennai', city: 'Chennai', state: 'Tamil Nadu', zone: 'South', type: 'collaboration_node', coordinates: { x: 430.4, y: 778.7 }, highlight: 'Automotive & SaaS Ventures' },
  { id: 'chandigarh', city: 'Chandigarh', state: 'Punjab/Haryana', zone: 'North', type: 'collaboration_node', coordinates: { x: 334.7, y: 254.9 }, highlight: 'Lifestyle & Agri-tech Brands' },
  { id: 'indore', city: 'Indore', state: 'Madhya Pradesh', zone: 'Central', type: 'collaboration_node', coordinates: { x: 309.5, y: 500.9 }, highlight: 'Commercial Hub of Central India' },
  { id: 'kochi', city: 'Kochi', state: 'Kerala', zone: 'South', type: 'collaboration_node', coordinates: { x: 320.7, y: 866.8 }, highlight: 'Maritime & Emerging Tech Startups' },
];

export const PAN_INDIA_HIGHLIGHTS = [
  'PAN-INDIA BRAND COLLABORATIONS',
  'NATIONWIDE DIGITAL SERVICES',
  'REMOTE CREATIVE CONSULTATIONS',
  'ON-GROUND EVENT EXECUTION',
  'CROSS-CITY BRAND ACTIVATIONS',
];

export const SOCIAL_WALL_ITEMS = [
  {
    id: 'post-1',
    platform: 'Instagram',
    title: 'From Bottles to Brand Empires',
    caption: 'Every legend starts with one tactile product. How our custom drinkware set the standard for high-craft branding.',
    likes: '1.4k',
    tag: '#LampayaCraft',
    image: '/src/assets/images/portfolio_custom_bottles_1793943132277.jpg',
    url: SITE_CONFIG.social.instagram,
  },
  {
    id: 'post-2',
    platform: 'LinkedIn',
    title: 'The Future of 3D Web Experiences',
    caption: 'Why static flat websites are losing visitors, and how spatial Three.js storytelling elevates customer retention by 140%.',
    likes: '890',
    tag: '#DigitalExperience',
    image: '/src/assets/images/portfolio_digital_experience_1793943133227.jpg',
    url: SITE_CONFIG.social.linkedin,
  },
  {
    id: 'post-3',
    platform: 'Instagram',
    title: 'Spotlights, Audio & Impact',
    caption: 'Behind the scenes at our latest brand activation summit. Making moments that live forever in customer memories.',
    likes: '2.1k',
    tag: '#EventManagement',
    image: '/src/assets/images/portfolio_event_stage_1793943133417.jpg',
    url: SITE_CONFIG.social.instagram,
  },
  {
    id: 'post-4',
    platform: 'YouTube',
    title: 'Inside India: The Creative Vanguard',
    caption: 'Inside the design language of embossed luxury packaging and tactical stationery created for modern brands across India.',
    likes: '3.6k',
    tag: '#BrandIdentity',
    image: '/src/assets/images/lampaya_brand_merch_1793943133399.jpg',
    url: SITE_CONFIG.social.youtube,
  },
];
