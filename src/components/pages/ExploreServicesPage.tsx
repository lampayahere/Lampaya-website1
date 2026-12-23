import React, { useMemo, useState } from 'react';
import { ModalBackdrop } from '../common/ModalBackdrop';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  Compass,
  Droplets,
  Globe,
  Lightbulb,
  Megaphone,
  Package,
  Palette,
  Scissors,
  Share2,
  Smartphone,
  Sparkles,
  TrendingUp,
  Video,
  X,
} from 'lucide-react';
import { MAIN_SERVICES, ADDITIONAL_SERVICES } from '../../data/lampayaData';
import { AdditionalService } from '../../types';
import { Interactive3DCard } from '../common/Interactive3DCard';
import bottlesImg from '../../assets/images/lampaya_bottles_lineup_1797980157832.jpg';
import brandingImg from '../../assets/images/lampaya_brand_merch_kit_1797980158316.jpg';
import webImg from '../../assets/images/lampaya_digital_web_studio_1797980159137.jpg';
import eventImg from '../../assets/images/lampaya_event_stage_show_1797980159146.jpg';
import consultationImg from '../../assets/images/lampaya_consultation_studio_1797980159576.jpg';

export type AppRoute =
  | '/'
  | '/about'
  | '/explore'
  | '/customised-bottles'
  | '/login'
  | '/register'
  | '/dashboard';

interface ExploreServicesPageProps {
  onNavigate: (path: AppRoute, hashId?: string) => void;
  onOpenBooking: (serviceName?: string) => void;
}

interface ExploreServiceCard {
  id: string;
  key: 'bottles' | 'branding' | 'website' | 'events' | 'consultation';
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  buttonLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  highlights: string[];
  modalHeadline: string;
  modalDescription: string;
  deliverables: string[];
  bookingServiceValue: string;
}

type EcosystemGroup = 'All' | 'Media & Content' | 'Marketing & Growth' | 'Brand & Strategy';

const GROUP_MAP: Record<string, Exclude<EcosystemGroup, 'All'>> = {
  'social-media': 'Marketing & Growth',
  'video-production': 'Media & Content',
  'video-editing': 'Media & Content',
  'reels-shorts': 'Media & Content',
  'digital-marketing': 'Marketing & Growth',
  'content-strategy': 'Brand & Strategy',
  'promotional-campaigns': 'Marketing & Growth',
  'photography': 'Media & Content',
  'custom-merchandise': 'Brand & Strategy',
  'business-growth': 'Brand & Strategy',
};

export const ExploreServicesPage: React.FC<ExploreServicesPageProps> = ({
  onNavigate,
  onOpenBooking,
}) => {
  const [selectedService, setSelectedService] = useState<ExploreServiceCard | null>(null);
  const [selectedAdditional, setSelectedAdditional] = useState<AdditionalService | null>(null);
  const [activeGroup, setActiveGroup] = useState<EcosystemGroup>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const webService = MAIN_SERVICES.find((s) => s.id === 'web-development');
  const brandingService = MAIN_SERVICES.find((s) => s.id === 'branding-design');
  const eventService = MAIN_SERVICES.find((s) => s.id === 'event-management');
  const businessGrowth = ADDITIONAL_SERVICES.find((s) => s.id === 'business-growth');

  const services: ExploreServiceCard[] = [
    {
      id: 'customised-water-bottles',
      key: 'bottles',
      title: 'Customised Water Bottles',
      subtitle: 'Flagship Branded Packaging',
      description:
        'We provide customised packaged drinking water bottles featuring restaurant, hotel, café, resort, and business names or logos printed on the bottle labels.',
      image: bottlesImg,
      imageAlt: 'Customised packaged drinking water bottles in 250ml, 500ml, and 1000ml with custom labels',
      buttonLabel: 'EXPLORE CUSTOMISED BOTTLES',
      icon: Droplets,
      highlights: ['250 ML · 48/pkt', '500 ML · 24/pkt', '1000 ML · 12/pkt'],
      modalHeadline: 'Customised Water Bottles',
      modalDescription:
        'Customised packaged drinking water bottles featuring your restaurant, hotel, café, resort, or business identity.',
      deliverables: [
        '250 ML (48 bottles/packet)',
        '500 ML (24 bottles/packet)',
        '1000 ML (12 bottles/packet)',
        'Custom Label Printing with Logo',
      ],
      bookingServiceValue: 'CUSTOMISED WATER BOTTLES',
    },
    {
      id: 'branding-marketing',
      key: 'branding',
      title: 'Branding & Marketing',
      subtitle: 'Identity & Growth',
      description:
        'Brand identity, creative marketing, brand positioning, promotional campaigns, and business visibility solutions.',
      image: brandingImg,
      imageAlt: 'Brand identity design, packaging, and creative merchandise suite by LAMPAYA',
      buttonLabel: 'EXPLORE SERVICE',
      icon: Palette,
      highlights: ['Brand Identity', 'Digital Marketing', 'Campaigns'],
      modalHeadline: brandingService?.title || 'WE GIVE IDEAS AN IDENTITY.',
      modalDescription:
        brandingService?.description ||
        'Brand identity, creative marketing, brand positioning, promotional campaigns, and business visibility solutions.',
      deliverables: [
        ...(brandingService?.features || []),
        'Digital Marketing & Performance Funnels',
        'Promotional Campaigns & Social Media Management',
      ],
      bookingServiceValue: 'BRANDING & CREATIVE DESIGN',
    },
    {
      id: 'website-development',
      key: 'website',
      title: 'Website Development',
      subtitle: 'Digital Platforms',
      description: 'Professional website creation and digital presence solutions for businesses.',
      image: webImg,
      imageAlt: 'Modern interactive business website crafted by LAMPAYA',
      buttonLabel: 'EXPLORE SERVICE',
      icon: Globe,
      highlights: ['Business Websites', 'E-Commerce', 'UI/UX Design'],
      modalHeadline: webService?.title || 'WE BUILD DIGITAL EXPERIENCES.',
      modalDescription:
        webService?.description ||
        'From stunning websites to powerful digital platforms, we build experiences that make your business stand out.',
      deliverables: webService?.features || [
        'Business Website Development',
        'E-commerce Websites',
        'Landing Pages',
        'UI/UX Design',
      ],
      bookingServiceValue: 'WEBSITE DEVELOPMENT',
    },
    {
      id: 'event-management',
      key: 'events',
      title: 'Event Management',
      subtitle: 'Experiential Execution',
      description: 'Event planning, coordination, branding, and customised event solutions.',
      image: eventImg,
      imageAlt: 'Live stage architecture and brand activation event orchestrated by LAMPAYA',
      buttonLabel: 'EXPLORE SERVICE',
      icon: Calendar,
      highlights: ['Brand Activations', 'Corporate Events', 'Event Branding'],
      modalHeadline: eventService?.title || 'WE TURN MOMENTS INTO MEMORIES.',
      modalDescription:
        eventService?.description ||
        'From concepts to execution, we create experiences that bring people, businesses and ideas together.',
      deliverables: eventService?.features || [
        'Corporate Events',
        'Brand Activations',
        'Product Launches',
        'Event Branding',
      ],
      bookingServiceValue: 'EVENT MANAGEMENT',
    },
    {
      id: 'business-consultation',
      key: 'consultation',
      title: 'Business Consultation',
      subtitle: 'Strategy & Development',
      description:
        'Business ideas, strategic guidance, entrepreneurship, and business development consultation.',
      image: consultationImg,
      imageAlt: 'Executive creative strategy and business consultation session at LAMPAYA',
      buttonLabel: 'EXPLORE SERVICE',
      icon: Lightbulb,
      highlights: ['Brand Auditing', 'Growth Strategy', 'Entrepreneurship'],
      modalHeadline: 'STRATEGIC GUIDANCE FOR AMBITIOUS BRANDS.',
      modalDescription:
        businessGrowth?.description ||
        'End-to-end brand auditing, customer touchpoint optimization, and growth roadmaps for startups and established businesses across India.',
      deliverables: [
        'Business Concept & Positioning Clarity',
        'Brand Auditing & Customer Touchpoint Optimization',
        'Go-to-Market Launch Strategy',
        'Integrated Digital & Physical Growth Planning',
      ],
      bookingServiceValue: 'BUSINESS CONSULTATION',
    },
  ];

  const filteredEcosystemServices = useMemo(() => {
    if (activeGroup === 'All') return ADDITIONAL_SERVICES;
    return ADDITIONAL_SERVICES.filter((item) => GROUP_MAP[item.id] === activeGroup);
  }, [activeGroup]);

  const getAdditionalIcon = (iconName: string) => {
    switch (iconName) {
      case 'Share2':
        return <Share2 className="w-4 h-4" />;
      case 'Video':
        return <Video className="w-4 h-4" />;
      case 'Scissors':
        return <Scissors className="w-4 h-4" />;
      case 'Smartphone':
        return <Smartphone className="w-4 h-4" />;
      case 'TrendingUp':
        return <TrendingUp className="w-4 h-4" />;
      case 'BookOpen':
        return <BookOpen className="w-4 h-4" />;
      case 'Megaphone':
        return <Megaphone className="w-4 h-4" />;
      case 'Camera':
        return <Camera className="w-4 h-4" />;
      case 'Package':
        return <Package className="w-4 h-4" />;
      case 'Compass':
        return <Compass className="w-4 h-4" />;
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  const handleCardAction = (card: ExploreServiceCard) => {
    if (card.key === 'bottles') {
      onNavigate('/customised-bottles');
      return;
    }
    setSelectedService(card);
  };

  const bottleCard = services[0];
  const BottleIcon = bottleCard.icon;

  return (
    <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Compact Breadcrumb & Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hover:text-orange-500 transition-colors cursor-pointer"
          >
            Home
          </button>
          <span>/</span>
          <span className="text-slate-900 dark:text-white font-bold">Explore What We Do</span>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-500 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shadow-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>
      </div>

      {/* Compact Page Heading */}
      <header className="max-w-3xl mb-6">
        <div className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400 mb-1">
          LAMPAYA Solutions &amp; Direct Ordering
        </div>

        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white font-display leading-tight">
          Explore What We Do
        </h1>

        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          From building brands to creating customised experiences, LAMPAYA brings business ideas to life. Drag or hover any card to interact in 3D.
        </p>
      </header>

      {/* Compact Featured Card A: Customised Water Bottles (3D & Movable) */}
      <section aria-label="Core Services" className="space-y-5">
        <Interactive3DCard
          maxTilt={6}
          dragRange={12}
          onClick={() => handleCardAction(bottleCard)}
          ariaLabel="Explore Customised Water Bottles"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-orange-500/35 shadow-md hover:shadow-xl hover:border-orange-500 overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-4 relative h-44 lg:h-auto min-h-[175px] bg-slate-100 dark:bg-slate-800 overflow-hidden">
              {!failedImages[bottleCard.id] ? (
                <img
                  src={bottleCard.image}
                  alt={bottleCard.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((prev) => ({ ...prev, [bottleCard.id]: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-orange-500/15 via-amber-500/10 to-slate-100 dark:to-slate-900 p-4 text-center">
                  <BottleIcon className="w-9 h-9 text-orange-500 mb-2" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    250 ML · 500 ML · 1000 ML
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-xs">
                <Droplets className="w-3 h-3 text-orange-500" />
                <span>Direct Online Ordering</span>
              </div>
            </div>

            <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4" style={{ transform: 'translateZ(18px)' }}>
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="max-w-xl">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                    01 · {bottleCard.subtitle}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-display mt-0.5">
                    {bottleCard.title}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {bottleCard.description}
                  </p>
                </div>

                <div className="flex flex-row md:flex-col gap-2 shrink-0">
                  {bottleCard.highlights.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-slate-800 border border-orange-200/70 dark:border-slate-700 text-[11px] font-mono font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap text-center"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
                  Restaurant name &amp; custom logo label printing
                </span>
                <button
                  type="button"
                  onClick={() => handleCardAction(bottleCard)}
                  className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white font-black text-xs uppercase tracking-wider transition-all shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer ml-auto"
                >
                  <span>{bottleCard.buttonLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </Interactive3DCard>

        {/* Compact 4-Column Row for Core Services B–E (All 3D & Movable) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.slice(1).map((service, idx) => {
            const IconComponent = service.icon;
            return (
              <Interactive3DCard
                key={service.id}
                maxTilt={10}
                dragRange={14}
                onClick={() => handleCardAction(service)}
                ariaLabel={service.title}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-orange-500/60 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Compact Image Header */}
                  <div className="relative h-32 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    {!failedImages[service.id] ? (
                      <img
                        src={service.image}
                        alt={service.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [service.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-orange-500/10 to-slate-100 dark:to-slate-800 p-4">
                        <IconComponent className="w-7 h-7 text-orange-500 mb-1" />
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                          {service.title}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Compact Body */}
                  <div className="p-4 pb-3" style={{ transform: 'translateZ(16px)' }}>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-1">
                      <span>0{idx + 2} · {service.subtitle}</span>
                      <IconComponent className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </div>

                    <h2 className="text-base font-black text-slate-900 dark:text-white font-display leading-snug">
                      {service.title}
                    </h2>

                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {service.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2" style={{ transform: 'translateZ(20px)' }}>
                  <button
                    type="button"
                    onClick={() => handleCardAction(service)}
                    className="w-full py-2.5 px-3 rounded-xl bg-orange-50 dark:bg-slate-800 hover:bg-orange-500 dark:hover:bg-orange-500 text-orange-700 dark:text-slate-100 hover:text-white border border-orange-200/70 dark:border-slate-700 hover:border-orange-500 font-bold text-[11px] uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>{service.buttonLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Interactive3DCard>
            );
          })}
        </div>
      </section>

      {/* Organised "MORE THINGS WE DO." Ecosystem inside Order Section (All 10 Options, Compact & 3D Movable) */}
      <section
        id="more-things-we-do"
        className="mt-12 pt-10 border-t border-slate-200/80 dark:border-slate-800"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              Complete Creative &amp; Growth Options
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white font-display mt-1">
              MORE THINGS{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">
                WE DO.
              </span>
            </h2>
          </div>

          {/* Interactive Organized Group Filter */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl self-start lg:self-auto">
            {(['All', 'Media & Content', 'Marketing & Growth', 'Brand & Strategy'] as EcosystemGroup[]).map((group) => {
              const count =
                group === 'All'
                  ? ADDITIONAL_SERVICES.length
                  : ADDITIONAL_SERVICES.filter((s) => GROUP_MAP[s.id] === group).length;
              const isActive = activeGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => setActiveGroup(group)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-orange-600 dark:text-orange-400 shadow-xs font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {group} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* 10 Compact 3D Movable Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {filteredEcosystemServices.map((service, index) => (
            <Interactive3DCard
              key={service.id}
              maxTilt={12}
              dragRange={14}
              onClick={() => setSelectedAdditional(service)}
              ariaLabel={`${service.title} - ${service.category}`}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-orange-500/60 shadow-xs hover:shadow-xl p-4 flex flex-col justify-between"
            >
              <div style={{ transform: 'translateZ(18px)' }}>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-slate-800 text-orange-600 dark:text-orange-400 border border-orange-200/60 dark:border-slate-700 flex items-center justify-center shrink-0">
                    {getAdditionalIcon(service.iconName)}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {service.title}
                </h3>

                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                  {service.description}
                </p>
              </div>

              <div
                className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2"
                style={{ transform: 'translateZ(22px)' }}
              >
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {service.category}
                </span>
                <span className="text-orange-600 dark:text-orange-400 text-xs font-bold inline-flex items-center gap-1 shrink-0">
                  <span>Explore</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Interactive3DCard>
          ))}
        </div>
      </section>

      {/* Light-Default Compact Consultation Strip */}
      <div className="mt-10 p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-orange-50/90 via-white to-amber-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 text-slate-900 dark:text-white flex flex-col md:flex-row md:items-center justify-between gap-5 border border-orange-200/80 dark:border-slate-800 shadow-sm">
        <div className="max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
            Tailored Brand Partnerships
          </span>
          <h3 className="text-xl sm:text-2xl font-black font-display mt-0.5">
            Need a combined custom bottle &amp; digital package?
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Plan customised water bottles alongside your website, brand identity, media production, or upcoming event.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenBooking()}
          className="px-6 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <span>BOOK FREE CONSULTATION</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Service Detail Modal for Core Services B–E */}
      <ModalBackdrop
        isOpen={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        zIndexClass="z-[80]"
        className="p-4 bg-black/60 backdrop-blur-md"
        ariaLabel={selectedService?.title}
      >
        {selectedService && (
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto overscroll-contain cursor-auto">
            <button
              type="button"
              onClick={() => setSelectedService(null)}
              aria-label="Close service details"
              className="absolute top-5 right-5 p-2 rounded-full text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest">
              {selectedService.title}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1 font-display">
              {selectedService.modalHeadline}
            </h3>
            <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              {selectedService.modalDescription}
            </p>

            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
                What LAMPAYA Delivers:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedService.deliverables.map((item) => (
                  <div
                    key={item}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const bookingSvc = selectedService.bookingServiceValue;
                  setSelectedService(null);
                  onOpenBooking(bookingSvc);
                }}
                className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Book Free Consultation for {selectedService.title}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </ModalBackdrop>

      {/* Detail Modal for Any Selected "More Things We Do" Option */}
      <ModalBackdrop
        isOpen={Boolean(selectedAdditional)}
        onClose={() => setSelectedAdditional(null)}
        zIndexClass="z-[80]"
        className="p-4 bg-black/60 backdrop-blur-md"
        ariaLabel={selectedAdditional?.title}
      >
        {selectedAdditional && (
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto overscroll-contain cursor-auto">
            <button
              type="button"
              onClick={() => setSelectedAdditional(null)}
              aria-label="Close option details"
              className="absolute top-5 right-5 p-2 rounded-full text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                {getAdditionalIcon(selectedAdditional.iconName)}
              </div>
              <div>
                <span className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest block">
                  {selectedAdditional.category}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-display">
                  {selectedAdditional.title}
                </h3>
              </div>
            </div>

            <p className="mt-2 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
              {selectedAdditional.description}
            </p>

            <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Key Focus Areas
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {selectedAdditional.tags.map((tag) => (
                  <div
                    key={tag}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{tag}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              {selectedAdditional.id === 'custom-merchandise' && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAdditional(null);
                    onNavigate('/customised-bottles');
                  }}
                  className="w-full py-3.5 px-5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-orange-500 hover:text-white text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Droplets className="w-4 h-4" />
                  <span>Open Bottle Order Portal</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const title = selectedAdditional.title;
                  setSelectedAdditional(null);
                  onOpenBooking(title);
                }}
                className="w-full py-3.5 px-5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Order / Book Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </ModalBackdrop>
    </div>
  );
};
