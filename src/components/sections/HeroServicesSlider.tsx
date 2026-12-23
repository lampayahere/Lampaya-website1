import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Film,
  Pause,
  Play,
  Search,
  Sparkles,
} from 'lucide-react';
import bottlesImg from '../../assets/images/lampaya_bottles_lineup_1797980157832.jpg';
import merchImg from '../../assets/images/lampaya_brand_merch_kit_1797980158316.jpg';
import digitalImg from '../../assets/images/lampaya_digital_web_studio_1797980159137.jpg';
import eventImg from '../../assets/images/lampaya_event_stage_show_1797980159146.jpg';
import consultationImg from '../../assets/images/lampaya_consultation_studio_1797980159576.jpg';

interface HeroServicesSliderProps {
  onOrderNow: () => void;
  onOrderBottles?: () => void;
  onOpenBooking: (serviceName?: string) => void;
}

interface SlideDefinition {
  id: string;
  kicker: string;
  line1: string;
  accentWord: string;
  line3: string;
  description: string;
  ctaLabel: string;
  ctaAction: 'explore' | 'booking' | 'scroll-bottles';
  bookingService?: string;
}

const SLIDES: SlideDefinition[] = [
  {
    id: 'brand-identity',
    kicker: '01 · Brand & Craft',
    line1: 'Build A Brand',
    accentWord: 'People',
    line3: 'Remember',
    description:
      'From customised water bottles and packaging to complete visual identity systems crafted for impact.',
    ctaLabel: 'Explore Branding',
    ctaAction: 'booking',
    bookingService: 'Branding',
  },
  {
    id: 'online-presence',
    kicker: '02 · Digital Presence',
    line1: 'Create Your',
    accentWord: 'Online',
    line3: 'Presence',
    description: 'Get your business found on Google, on social media and in AI answers.',
    ctaLabel: 'Get Started',
    ctaAction: 'explore',
  },
  {
    id: 'content-growth',
    kicker: '03 · Content & Growth',
    line1: 'Tell Stories',
    accentWord: 'That Go',
    line3: 'Viral',
    description:
      'High-impact video production, reels, photography and targeted campaigns that convert attention into growth.',
    ctaLabel: 'Book Consultation',
    ctaAction: 'booking',
    bookingService: 'Digital Marketing',
  },
  {
    id: 'events-scale',
    kicker: '04 · Events & Strategy',
    line1: 'Turn Moments',
    accentWord: 'Into Big',
    line3: 'Experiences',
    description:
      'Live event management, brand activations and growth strategy built for businesses across India.',
    ctaLabel: 'Plan Your Event',
    ctaAction: 'booking',
    bookingService: 'Event Management',
  },
];

const SLIDE_ATMOSPHERES = [
  {
    primary: 'bg-[#DC6D10]/24 dark:bg-[#DC6D10]/18',
    secondary: 'bg-[#F6B042]/32 dark:bg-[#F6B042]/15',
    accent: 'bg-[#DCD0FA]/38 dark:bg-[#DCD0FA]/12',
    primaryPos: 'top-[0%] right-[10%]',
    secondaryPos: 'bottom-[8%] left-[4%]',
    accentPos: 'bottom-[6%] right-[8%]',
  },
  {
    primary: 'bg-[#F6B042]/30 dark:bg-[#F6B042]/16',
    secondary: 'bg-[#DCD0FA]/45 dark:bg-[#DCD0FA]/14',
    accent: 'bg-[#DC6D10]/18 dark:bg-[#DC6D10]/14',
    primaryPos: 'top-[4%] right-[4%]',
    secondaryPos: 'bottom-[4%] left-[-4%]',
    accentPos: 'top-[22%] left-[26%]',
  },
  {
    primary: 'bg-[#DCD0FA]/52 dark:bg-[#DCD0FA]/16',
    secondary: 'bg-[#F6B042]/28 dark:bg-[#F6B042]/15',
    accent: 'bg-[#DC6D10]/18 dark:bg-[#DC6D10]/14',
    primaryPos: 'top-[6%] right-[2%]',
    secondaryPos: 'top-[12%] left-[-2%]',
    accentPos: 'bottom-[4%] right-[22%]',
  },
  {
    primary: 'bg-[#F6B042]/34 dark:bg-[#F6B042]/18',
    secondary: 'bg-[#DCD0FA]/42 dark:bg-[#DCD0FA]/14',
    accent: 'bg-[#DC6D10]/22 dark:bg-[#DC6D10]/15',
    primaryPos: 'top-[10%] right-[14%]',
    secondaryPos: 'bottom-[0%] left-[2%]',
    accentPos: 'top-[2%] left-[18%]',
  },
];

const LOGO_SRC = '/assets/aistudio/lampaya_logo_without_name_c23e8ede.png';

const FourPointStar: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M32 2C34 21 43 30 62 32C43 34 34 43 32 62C30 43 21 34 2 32C21 30 30 21 32 2Z" />
  </svg>
);

const LongOrangeArrow: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 68 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M2 12h62" />
    <path d="M54 3l10 9-10 9" />
  </svg>
);

/* -------------------------------------------------------------------------- */
/* Slide 1 Bento Collage — Website Dev, SEO, AI Search & Social Media         */
/* -------------------------------------------------------------------------- */
const OnlinePresenceCollage: React.FC<{ onSelect: (service?: string) => void }> = ({
  onSelect,
}) => (
  <div className="relative w-full max-w-[600px] mx-auto select-none">
    {/* Decorative soft lavender star tucked beside bottom-left block */}
    <FourPointStar className="hidden sm:block absolute -left-8 lg:-left-12 bottom-10 w-16 h-16 lg:w-20 lg:h-20 text-[#DCD0FA] pointer-events-none" />

    <div className="grid grid-cols-12 gap-2.5 sm:gap-4 items-stretch">
      {/* Top-Left: Website Development (Marigold) */}
      <button
        type="button"
        onClick={() => onSelect('Website Development')}
        className="col-span-7 group relative rounded-[22px] sm:rounded-[30px] bg-[#F6B042] text-[#0E0F11] p-3 sm:p-6 text-left min-h-[140px] sm:min-h-[235px] flex flex-col justify-between overflow-hidden transition-transform duration-300 hover:-translate-y-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC6D10]"
      >
        <div className="text-[15px] sm:text-[1.35rem] font-semibold leading-[1.15] tracking-tight font-display">
          Website
          <br />
          Development
        </div>

        {/* Clean isometric laptop & code badges illustration */}
        <svg
          viewBox="0 0 280 155"
          className="w-full h-20 sm:h-36 mt-1 transition-transform duration-500 group-hover:scale-[1.04]"
          aria-hidden="true"
        >
          {/* Floating code badges */}
          <g>
            <g transform="translate(46, 22) skewY(16)">
              <rect x="0" y="0" width="38" height="20" rx="4" fill="#1E40AF" />
              <text x="19" y="13.5" fill="#FFFFFF" fontSize="9.5" fontWeight="700" textAnchor="middle">
                HTML
              </text>
            </g>
            <g transform="translate(22, 48) skewY(16)">
              <rect x="0" y="0" width="34" height="19" rx="4" fill="#0F2A56" />
              <text x="17" y="13" fill="#FDE68A" fontSize="9" fontWeight="700" textAnchor="middle">
                PHP
              </text>
            </g>
            <g transform="translate(194, 24) skewY(16)">
              <rect x="0" y="0" width="34" height="20" rx="4" fill="#1D4ED8" />
              <text x="17" y="13.5" fill="#FFFFFF" fontSize="9.5" fontWeight="700" textAnchor="middle">
                CSS
              </text>
            </g>
            <g transform="translate(228, 44) skewY(16)">
              <rect x="0" y="0" width="32" height="19" rx="4" fill="#0E264F" />
              <text x="16" y="13" fill="#F6B042" fontSize="9" fontWeight="700" textAnchor="middle">
                JS
              </text>
            </g>
          </g>
          {/* Soft desk shadow */}
          <ellipse cx="145" cy="128" rx="76" ry="18" fill="#0E0F11" fillOpacity="0.12" />
          {/* Isometric Laptop Base */}
          <polygon points="82,110 148,74 214,112 148,148" fill="#E5E7EB" />
          <polygon points="82,110 148,148 148,153 82,115" fill="#9CA3AF" />
          <polygon points="148,148 214,112 214,117 148,153" fill="#4B5563" />
          {/* Keyboard recess */}
          <polygon points="104,108 148,84 184,105 140,129" fill="#CBD5E1" />
          {/* Laptop Screen Back & Bezel */}
          <polygon points="116,44 190,86 190,126 116,84" fill="#1E293B" />
          <polygon points="122,52 184,87 184,119 122,84" fill="#FFFFFF" />
          {/* Mini UI inside screen */}
          <polygon points="126,59 152,74 152,95 126,80" fill="#1E3A8A" />
          <polygon points="156,76 180,90 180,101 156,87" fill="#60A5FA" />
          <polygon points="156,92 180,106 180,113 156,99" fill="#E2E8F0" />
          {/* Side accent cup */}
          <ellipse cx="52" cy="108" rx="11" ry="6" fill="#0F2A56" />
          <path d="M41 108 v10 c0 3.3 4.9 6 11 6 s11-2.7 11-6 v-10 z" fill="#1E3A8A" />
          <ellipse cx="52" cy="108" rx="8" ry="3.5" fill="#FDE68A" fillOpacity="0.65" />
          {/* Tiny potted leaf */}
          <path d="M226 108 v16 c0 3 4.5 5 10 5 s10-2 10-5 v-16 z" fill="#1E3A8A" />
          <path d="M236 108 c-6-14 -12-18 -8-26 c4 8 8 14 8 26z" fill="#0F2A56" />
          <path d="M236 108 c6-15 14-18 11-28 c-5 9 -9 16 -11 28z" fill="#1D4ED8" />
        </svg>
      </button>

      {/* Top-Right: Search Engine Optimization (Lavender) */}
      <button
        type="button"
        onClick={() => onSelect('Digital Marketing')}
        className="col-span-5 group relative rounded-[22px] sm:rounded-[30px] bg-[#DCD0FA] text-[#0E0F11] p-3 sm:p-5 text-left min-h-[140px] sm:min-h-[235px] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC6D10]"
      >
        <div className="text-[13px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display">
          Search Engine
          <br />
          Optimization
        </div>

        <div className="space-y-1.5 sm:space-y-2.5 my-1 sm:my-2">
          <div className="bg-white rounded-full px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-1.5 sm:gap-2 text-[9.5px] sm:text-xs font-medium text-[#0E0F11] shadow-xs">
            <Search className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-[#4A4842]" />
            <span className="truncate">best brand near me</span>
          </div>
          <div className="bg-[#0E0F11] text-white rounded-full px-2.5 sm:px-3 py-1.5 sm:py-2.5 flex items-center gap-1 sm:gap-1.5 text-[9.5px] sm:text-xs font-semibold shadow-md transition-transform duration-300 group-hover:scale-[1.03]">
            <FourPointStar className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-[#F6B042]" />
            <span className="truncate">Your business</span>
          </div>
          <div className="hidden sm:block h-7 rounded-full bg-white/45" aria-hidden="true" />
        </div>
      </button>

      {/* Bottom-Left: AI Search Optimization (Ink Black) */}
      <button
        type="button"
        onClick={() => onSelect('Digital Marketing')}
        className="col-span-5 group relative rounded-[22px] sm:rounded-[30px] bg-[#0E0F11] text-white p-3 sm:p-5 text-left min-h-[128px] sm:min-h-[205px] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6B042]"
      >
        <div className="space-y-1.5 sm:space-y-2.5">
          <FourPointStar className="w-5 h-5 sm:w-8 sm:h-8 text-[#F6B042] transition-transform duration-500 group-hover:rotate-12" />
          <div className="inline-block bg-white/14 text-white/95 rounded-full px-2 sm:px-3 py-1 sm:py-1.5 text-[9px] sm:text-[11px] font-medium leading-tight">
            Who should I buy from?
          </div>
          <div className="flex justify-end">
            <div className="inline-block bg-[#F6B042] text-[#0E0F11] rounded-full px-2 sm:px-3 py-1 sm:py-1.5 text-[9px] sm:text-[11px] font-bold leading-tight">
              Try Your business
            </div>
          </div>
        </div>

        <div className="text-[13px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display pt-1.5 sm:pt-2">
          AI Search
          <br />
          Optimization
        </div>
      </button>

      {/* Bottom-Right: Social Media Management (Marigold) */}
      <button
        type="button"
        onClick={() => onSelect('Social Media Management')}
        className="col-span-7 group relative rounded-[22px] sm:rounded-[30px] bg-[#F6B042] text-[#0E0F11] p-3 sm:p-5 text-left min-h-[128px] sm:min-h-[205px] flex items-end justify-between gap-2 overflow-hidden transition-transform duration-300 hover:-translate-y-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC6D10]"
      >
        {/* Tilted sleek phone frame */}
        <div className="w-[82px] sm:w-[132px] shrink-0 rounded-[16px] sm:rounded-[20px] bg-[#0E0F11] p-1 sm:p-1.5 shadow-xl -rotate-6 -mb-5 -ml-1 transition-transform duration-500 group-hover:-rotate-2 group-hover:scale-105">
          <div className="bg-white rounded-[15px] p-2 text-[#0E0F11]">
            <div className="flex items-center gap-1.5 pb-1.5 border-b border-slate-100">
              <div className="w-5 h-5 rounded-full bg-[#0E0F11] flex items-center justify-center p-0.5 shrink-0">
                <img src={LOGO_SRC} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              </div>
              <div className="min-w-0">
                <div className="text-[8px] font-bold truncate leading-none">lampaya</div>
                <div className="text-[6.5px] text-slate-500 truncate mt-0.5">Brand Studio</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1 mt-1.5">
              <div className="aspect-square rounded-[4px] bg-[#0E0F11] flex items-center justify-center p-1">
                <img src={LOGO_SRC} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              </div>
              <div className="aspect-square rounded-[4px] bg-[#F6B042] flex items-center justify-center text-[6px] font-extrabold leading-tight text-center">
                Grow
                <br />
                brand
              </div>
              <div className="aspect-square rounded-[4px] bg-[#DCD0FA] flex items-center justify-center">
                <FourPointStar className="w-3.5 h-3.5 text-[#0E0F11]" />
              </div>
              <div className="aspect-square rounded-[4px] bg-[#DC6D10] flex items-center justify-center">
                <FourPointStar className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="aspect-square rounded-[4px] bg-[#F7F4EC] flex items-center justify-center text-[5.5px] font-bold text-[#0E0F11]">
                Web
              </div>
              <div className="aspect-square rounded-[4px] bg-[#F6B042]/70 flex items-center justify-center text-[5.5px] font-bold text-[#0E0F11]">
                Social
              </div>
            </div>
          </div>
        </div>

        <div className="text-right text-[14px] sm:text-[1.25rem] font-semibold leading-[1.15] tracking-tight font-display pb-0.5">
          Social Media
          <br />
          Management
        </div>
      </button>
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Slide 2 Bento Collage — Branding, Custom Bottles, Packaging & Design       */
/* -------------------------------------------------------------------------- */
const BrandingCollage: React.FC<{
  onSelect: (service?: string) => void;
  onOrderBottles: () => void;
}> = ({ onSelect, onOrderBottles }) => (
  <div className="relative w-full max-w-[600px] mx-auto select-none">
    <FourPointStar className="hidden sm:block absolute -left-8 lg:-left-12 bottom-12 w-16 h-16 lg:w-20 lg:h-20 text-[#F6B042] pointer-events-none" />

    <div className="grid grid-cols-12 gap-2.5 sm:gap-4 items-stretch">
      {/* Top-Left: Brand Identity & Logo (Ink Black) */}
      <button
        type="button"
        onClick={() => onSelect('Branding')}
        className="col-span-6 group rounded-[22px] sm:rounded-[30px] bg-[#0E0F11] text-white p-3 sm:p-6 text-left min-h-[140px] sm:min-h-[225px] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="text-[14px] sm:text-[1.28rem] font-semibold leading-[1.15] tracking-tight font-display">
            Brand Identity
            <br />
            &amp; Logo Systems
          </div>
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white/10 p-1 sm:p-1.5 shrink-0">
            <img src={LOGO_SRC} alt="LAMPAYA emblem" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
          </div>
        </div>
        <div className="flex items-end justify-between gap-2">
          <span className="text-3xl sm:text-5xl font-black font-display tracking-tight text-[#F6B042] leading-none">
            Aa
          </span>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <span className="w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-[#F6B042]" />
            <span className="w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-[#DC6D10]" />
            <span className="w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-[#DCD0FA]" />
            <span className="w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full bg-[#F7F4EC]" />
          </div>
        </div>
      </button>

      {/* Top-Right: Customised Water Bottles (Marigold + real photo) */}
      <button
        type="button"
        onClick={onOrderBottles}
        className="col-span-6 group rounded-[22px] sm:rounded-[30px] bg-[#F6B042] text-[#0E0F11] p-3 sm:p-5 text-left min-h-[140px] sm:min-h-[225px] flex flex-col justify-between overflow-hidden transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="text-[14px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display">
          Customised
          <br />
          Water Bottles
        </div>
        <div className="mt-1.5 sm:mt-2 rounded-xl sm:rounded-2xl overflow-hidden aspect-[16/10] bg-[#0E0F11]">
          <img
            src={bottlesImg}
            alt="LAMPAYA customised water bottles"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      </button>

      {/* Bottom-Left: Packaging & Merch (Lavender + real photo) */}
      <button
        type="button"
        onClick={() => onSelect('Branding')}
        className="col-span-7 group rounded-[22px] sm:rounded-[30px] bg-[#DCD0FA] text-[#0E0F11] p-3 sm:p-5 text-left min-h-[128px] sm:min-h-[205px] flex items-end justify-between gap-2 sm:gap-3 overflow-hidden transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="text-[13px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display shrink-0">
          Packaging &amp;
          <br />
          Merchandise
        </div>
        <div className="w-20 sm:w-44 rounded-xl sm:rounded-2xl overflow-hidden aspect-[4/3] bg-[#0E0F11] shrink-0">
          <img
            src={merchImg}
            alt="Branded stationery and packaging merchandise"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      </button>

      {/* Bottom-Right: Creative & Graphic Design (Marigold) */}
      <button
        type="button"
        onClick={() => onSelect('Branding')}
        className="col-span-5 group rounded-[22px] sm:rounded-[30px] bg-[#F6B042] text-[#0E0F11] p-3 sm:p-5 text-left min-h-[128px] sm:min-h-[205px] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="space-y-0.5 sm:space-y-1.5 text-[10px] sm:text-xs font-semibold text-[#0E0F11]/85">
          <div>Logo Design</div>
          <div>Brand Strategy</div>
          <div>Social Creatives</div>
          <div>Product Branding</div>
        </div>
        <div className="text-[13px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display">
          Creative
          <br />
          Design
        </div>
      </button>
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Slide 3 Bento Collage — Video, Reels, Digital Marketing & Photography      */
/* -------------------------------------------------------------------------- */
const ContentCollage: React.FC<{ onSelect: (service?: string) => void }> = ({ onSelect }) => (
  <div className="relative w-full max-w-[600px] mx-auto select-none">
    <FourPointStar className="hidden sm:block absolute -left-8 lg:-left-12 bottom-10 w-16 h-16 lg:w-20 lg:h-20 text-[#DCD0FA] pointer-events-none" />

    <div className="grid grid-cols-12 gap-2.5 sm:gap-4 items-stretch">
      {/* Top-Left: Video Production & Editing (Lavender) */}
      <button
        type="button"
        onClick={() => onSelect('Video Production')}
        className="col-span-7 group rounded-[22px] sm:rounded-[30px] bg-[#DCD0FA] text-[#0E0F11] p-3 sm:p-6 text-left min-h-[140px] sm:min-h-[225px] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="text-[14px] sm:text-[1.28rem] font-semibold leading-[1.15] tracking-tight font-display">
            Video Production
            <br />
            &amp; Editing
          </div>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0E0F11] text-[#F6B042] flex items-center justify-center shrink-0">
            <Film className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div className="rounded-xl sm:rounded-2xl bg-[#0E0F11] p-2 sm:p-3 text-white space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono text-white/75">
            <span>4K Brand Film</span>
            <span>00:48</span>
          </div>
          <div className="space-y-1 sm:space-y-1.5">
            <div className="h-1.5 sm:h-2 rounded-full bg-[#F6B042] w-4/5" />
            <div className="h-1.5 sm:h-2 rounded-full bg-[#DCD0FA] w-3/5" />
            <div className="h-1.5 sm:h-2 rounded-full bg-[#DC6D10] w-11/12" />
          </div>
        </div>
      </button>

      {/* Top-Right: Reels & Short-Form (Marigold) */}
      <button
        type="button"
        onClick={() => onSelect('Social Media Management')}
        className="col-span-5 group rounded-[22px] sm:rounded-[30px] bg-[#F6B042] text-[#0E0F11] p-3 sm:p-5 text-left min-h-[140px] sm:min-h-[225px] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="text-[13px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display">
          Reels &amp;
          <br />
          Short-Form
        </div>
        <div className="mx-auto w-14 sm:w-24 aspect-[9/12] sm:aspect-[9/13] rounded-xl sm:rounded-2xl bg-[#0E0F11] p-1.5 sm:p-2 flex flex-col justify-between text-white transition-transform duration-500 group-hover:rotate-3">
          <div className="w-5 sm:w-6 h-1 rounded-full bg-white/30 mx-auto" />
          <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#F6B042] text-[#0E0F11] flex items-center justify-center mx-auto">
            <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current ml-0.5" />
          </div>
          <div className="space-y-1">
            <div className="h-1 sm:h-1.5 rounded-full bg-white/60 w-4/5" />
            <div className="h-1 sm:h-1.5 rounded-full bg-[#F6B042] w-1/2" />
          </div>
        </div>
      </button>

      {/* Bottom-Left: Digital Marketing (Ink Black) */}
      <button
        type="button"
        onClick={() => onSelect('Digital Marketing')}
        className="col-span-5 group rounded-[22px] sm:rounded-[30px] bg-[#0E0F11] text-white p-3 sm:p-5 text-left min-h-[128px] sm:min-h-[205px] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="flex items-center justify-between">
          <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-[#F6B042]" />
          <span className="text-[9.5px] sm:text-[11px] font-medium text-[#DCD0FA]">Meta · Google</span>
        </div>
        <svg viewBox="0 0 180 54" className="w-full h-9 sm:h-12" aria-hidden="true">
          <path
            d="M4 46 L42 36 L74 40 L114 20 L144 24 L176 6"
            fill="none"
            stroke="#F6B042"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="176" cy="6" r="4.5" fill="#DC6D10" />
        </svg>
        <div className="text-[13px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display">
          Digital
          <br />
          Marketing
        </div>
      </button>

      {/* Bottom-Right: Photography & Digital Experience (Marigold + real photo) */}
      <button
        type="button"
        onClick={() => onSelect('Website Development')}
        className="col-span-7 group rounded-[22px] sm:rounded-[30px] bg-[#F6B042] text-[#0E0F11] p-3 sm:p-5 text-left min-h-[128px] sm:min-h-[205px] flex items-end justify-between gap-2 sm:gap-3 overflow-hidden transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="w-20 sm:w-44 rounded-xl sm:rounded-2xl overflow-hidden aspect-[4/3] bg-[#0E0F11] shrink-0">
          <img
            src={digitalImg}
            alt="Digital studio creative showcase"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="text-right text-[13px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display shrink-0">
          Content &amp;
          <br />
          Photography
        </div>
      </button>
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Slide 4 Bento Collage — Events, Activations, Consultation & Campaigns      */
/* -------------------------------------------------------------------------- */
const EventsCollage: React.FC<{ onSelect: (service?: string) => void }> = ({ onSelect }) => (
  <div className="relative w-full max-w-[600px] mx-auto select-none">
    <FourPointStar className="hidden sm:block absolute -left-8 lg:-left-12 bottom-10 w-16 h-16 lg:w-20 lg:h-20 text-[#F6B042] pointer-events-none" />

    <div className="grid grid-cols-12 gap-2.5 sm:gap-4 items-stretch">
      {/* Top-Left: Event Management (Marigold + real stage photo) */}
      <button
        type="button"
        onClick={() => onSelect('Event Management')}
        className="col-span-7 group rounded-[22px] sm:rounded-[30px] bg-[#F6B042] text-[#0E0F11] p-3 sm:p-5 text-left min-h-[140px] sm:min-h-[225px] flex flex-col justify-between overflow-hidden transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="text-[14px] sm:text-[1.28rem] font-semibold leading-[1.15] tracking-tight font-display">
          Event
          <br />
          Management
        </div>
        <div className="mt-1.5 sm:mt-2 rounded-xl sm:rounded-2xl overflow-hidden aspect-[16/9] bg-[#0E0F11]">
          <img
            src={eventImg}
            alt="LAMPAYA event stage production"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      </button>

      {/* Top-Right: Brand Activations (Ink Black) */}
      <button
        type="button"
        onClick={() => onSelect('Event Management')}
        className="col-span-5 group rounded-[22px] sm:rounded-[30px] bg-[#0E0F11] text-white p-3 sm:p-5 text-left min-h-[140px] sm:min-h-[225px] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-[#F6B042]" />
        <div className="space-y-0.5 sm:space-y-1 text-[10px] sm:text-xs text-white/80">
          <div>Corporate Events</div>
          <div>Product Launches</div>
          <div>College Fests</div>
          <div>Seminars</div>
        </div>
        <div className="text-[13px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display">
          Brand
          <br />
          Activations
        </div>
      </button>

      {/* Bottom-Left: Business Consultation (Marigold + real photo) */}
      <button
        type="button"
        onClick={() => onSelect('Other')}
        className="col-span-7 group rounded-[22px] sm:rounded-[30px] bg-[#F6B042] text-[#0E0F11] p-3 sm:p-5 text-left min-h-[128px] sm:min-h-[205px] flex items-end justify-between gap-2 sm:gap-3 overflow-hidden transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="text-[13px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display shrink-0">
          Business
          <br />
          Consultation
        </div>
        <div className="w-20 sm:w-44 rounded-xl sm:rounded-2xl overflow-hidden aspect-[4/3] bg-[#0E0F11] shrink-0">
          <img
            src={consultationImg}
            alt="LAMPAYA business strategy consultation"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      </button>

      {/* Bottom-Right: Promotional Campaigns (Lavender) */}
      <button
        type="button"
        onClick={() => onSelect('Digital Marketing')}
        className="col-span-5 group rounded-[22px] sm:rounded-[30px] bg-[#DCD0FA] text-[#0E0F11] p-3 sm:p-5 text-left min-h-[128px] sm:min-h-[205px] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
      >
        <div className="text-[10px] sm:text-xs font-medium text-[#0E0F11]/80 leading-relaxed">
          Varanasi · Lucknow · Prayagraj
          <br />
          Serving all across India
        </div>
        <div className="text-[13px] sm:text-[1.22rem] font-semibold leading-[1.15] tracking-tight font-display">
          Promotional
          <br />
          Campaigns
        </div>
      </button>
    </div>
  </div>
);

export const HeroServicesSlider: React.FC<HeroServicesSliderProps> = ({
  onOrderNow,
  onOrderBottles,
  onOpenBooking,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<'right' | 'left'>('right');
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goToSlide = useCallback(
    (nextIdx: number, dir?: 'right' | 'left') => {
      const normalized = (nextIdx + SLIDES.length) % SLIDES.length;
      if (normalized === activeIndex) return;
      setDirection(dir ?? (normalized > activeIndex ? 'right' : 'left'));
      setActiveIndex(normalized);
    },
    [activeIndex]
  );

  const handleNext = useCallback(() => {
    goToSlide(activeIndex + 1, 'right');
  }, [activeIndex, goToSlide]);

  const handlePrev = useCallback(() => {
    goToSlide(activeIndex - 1, 'left');
  }, [activeIndex, goToSlide]);

  useEffect(() => {
    if (isPaused) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const id = window.setInterval(() => {
      setDirection('right');
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [isPaused, activeIndex]);

  const currentSlide = SLIDES[activeIndex];
  const slideAnimClass =
    direction === 'right' ? 'animate-hero-slide-right' : 'animate-hero-slide-left';

  const handleCtaClick = () => {
    if (currentSlide.ctaAction === 'explore') {
      onOrderNow();
      return;
    }
    onOpenBooking(currentSlide.bookingService);
  };

  const currentAtmosphere = SLIDE_ATMOSPHERES[activeIndex];

  return (
    <div
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#FAF7EF]/94 via-[#F7F4EC]/86 to-[#F2ECE0]/82 dark:from-[#0C0D10]/94 dark:via-[#0A0B0D]/88 dark:to-[#0E1014]/92 transition-colors duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 48) {
          if (delta < 0) handleNext();
          else handlePrev();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') handleNext();
        else if (e.key === 'ArrowLeft') handlePrev();
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label="LAMPAYA Services Showcase"
    >
      {/* Layered Themed Atmospheric Backdrop (warm marigold, burnt orange & soft lavender light field) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Subtle architectural drafting grid masked radially */}
        <div className="absolute inset-0 hero-atelier-grid opacity-90" />

        {/* Dynamic ambient radial light blooms that shift harmoniously per slide */}
        <div
          className={`absolute w-[340px] sm:w-[540px] lg:w-[680px] h-[340px] sm:h-[540px] lg:h-[680px] rounded-full blur-[90px] sm:blur-[120px] transition-all duration-700 ease-out ${currentAtmosphere.primary} ${currentAtmosphere.primaryPos}`}
        />
        <div
          className={`absolute w-[280px] sm:w-[440px] lg:w-[560px] h-[280px] sm:h-[440px] lg:h-[560px] rounded-full blur-[85px] sm:blur-[115px] transition-all duration-700 ease-out ${currentAtmosphere.secondary} ${currentAtmosphere.secondaryPos}`}
        />
        <div
          className={`hidden sm:block absolute w-[320px] lg:w-[420px] h-[320px] lg:h-[420px] rounded-full blur-[110px] transition-all duration-700 ease-out ${currentAtmosphere.accent} ${currentAtmosphere.accentPos}`}
        />

        {/* Editorial sweeping celestial arcs & subtle 4-point star accents evoking Lampaya's light path */}
        <svg
          className="absolute inset-0 w-full h-full opacity-90"
          viewBox="0 0 1440 720"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <path
            d="M-80 610 C 260 540, 560 150, 960 170 C 1200 182, 1360 88, 1520 38"
            stroke="url(#heroArcWarm)"
            strokeWidth="1.5"
          />
          <path
            d="M-40 160 C 310 60, 620 420, 1080 540 C 1260 588, 1390 540, 1520 480"
            stroke="url(#heroArcLav)"
            strokeWidth="1.25"
            strokeDasharray="6 8"
          />
          <circle
            cx="1030"
            cy="345"
            r="295"
            className="stroke-[#DC6D10]/12 dark:stroke-[#F6B042]/12"
            strokeWidth="1"
          />
          <circle
            cx="1030"
            cy="345"
            r="390"
            className="stroke-[#0E0F11]/6 dark:stroke-[#F5F2EA]/7"
            strokeWidth="1"
            strokeDasharray="4 10"
          />
          <defs>
            <linearGradient id="heroArcWarm" x1="0" y1="600" x2="1440" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DC6D10" stopOpacity="0" />
              <stop offset="35%" stopColor="#DC6D10" stopOpacity="0.22" />
              <stop offset="72%" stopColor="#F6B042" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#F6B042" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="heroArcLav" x1="0" y1="160" x2="1440" y2="500" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8E72D8" stopOpacity="0" />
              <stop offset="40%" stopColor="#A990E8" stopOpacity="0.26" />
              <stop offset="80%" stopColor="#DCD0FA" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#DCD0FA" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Quiet top accent hairline & soft bottom fade into the showcase band */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F7F4EC] dark:from-[#0A0B0D] to-transparent" />
        <div className="hidden lg:block absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E4DFD2] dark:via-[#26282E] to-transparent" />
      </div>
      {/* Left / Right Circular Edge Arrows */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous service slide"
        className="hidden md:flex absolute left-3 xl:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#0E0F11] dark:bg-[#F5F2EA] text-white dark:text-[#0E0F11] items-center justify-center shadow-lg hover:bg-[#DC6D10] dark:hover:bg-[#F6B042] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC6D10]"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={handleNext}
        aria-label="Next service slide"
        className="hidden md:flex absolute right-3 xl:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#0E0F11] dark:bg-[#F5F2EA] text-white dark:text-[#0E0F11] items-center justify-center shadow-lg hover:bg-[#DC6D10] dark:hover:bg-[#F6B042] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC6D10]"
      >
        <ArrowRight className="w-4 h-4" />
      </button>

      {/* Main Split Stage */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 lg:px-14 pt-[76px] sm:pt-28 lg:pt-28 pb-5 sm:pb-12 min-h-0 lg:min-h-[640px] flex flex-col justify-between">
        <div
          key={currentSlide.id}
          className={`grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-10 lg:gap-8 items-center my-auto ${slideAnimClass}`}
        >
          {/* Left Column: Quiet Kicker + Editorial Headline + Description + Primary CTA & Secondary Link */}
          <div className="lg:col-span-5 text-left">
            <div className="mb-3 sm:mb-5 flex items-center gap-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5B36] dark:text-[#F6B042] tabular-nums">
              <span className="w-6 h-px bg-[#DC6D10] dark:bg-[#F6B042]" aria-hidden="true" />
              <span>{currentSlide.kicker}</span>
            </div>

            <h1 className="text-[2.15rem] sm:text-[3.6rem] xl:text-[4.35rem] font-semibold leading-[1.03] tracking-[-0.025em] text-[#0E0F11] dark:text-[#F5F2EA] font-display text-balance">
              <span className="block">{currentSlide.line1}</span>
              <span className="block text-[#DC6D10] dark:text-[#F6B042]">
                {currentSlide.accentWord}
              </span>
              <span className="inline-flex items-center gap-3 sm:gap-5">
                <span>{currentSlide.line3}</span>
                <LongOrangeArrow className="w-9 sm:w-14 h-4 sm:h-6 text-[#DC6D10] dark:text-[#F6B042] shrink-0" />
              </span>
            </h1>

            <p className="mt-3 sm:mt-6 text-[14px] sm:text-[17px] leading-[1.55] sm:leading-[1.65] text-[#4A4842] dark:text-[#B6B2A8] max-w-md">
              {currentSlide.description}
            </p>

            <div className="mt-4 sm:mt-9 flex flex-wrap items-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={handleCtaClick}
                className="inline-flex items-center justify-center gap-2.5 sm:gap-3 px-6 py-2.5 sm:px-7 sm:py-3.5 bg-[#0E0F11] dark:bg-[#F6B042] text-white dark:text-[#0E0F11] hover:bg-[#DC6D10] dark:hover:bg-[#DC6D10] dark:hover:text-white text-sm font-semibold tracking-tight rounded-md shadow-md shadow-[#0E0F11]/12 transition-colors duration-200 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC6D10]"
              >
                <span>{currentSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => onOpenBooking(currentSlide.bookingService)}
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E0F11] dark:text-[#F5F2EA] underline decoration-[#DC6D10]/60 underline-offset-4 hover:text-[#DC6D10] dark:hover:text-[#F6B042] hover:decoration-[#DC6D10] transition-colors cursor-pointer whitespace-nowrap"
              >
                Book free call
              </button>
            </div>
          </div>

          {/* Right Column: Asymmetric Tactile Bento Service Collage */}
          <div className="lg:col-span-7 relative">
            {activeIndex === 0 && (
              <BrandingCollage
                onSelect={onOpenBooking}
                onOrderBottles={onOrderBottles ?? onOrderNow}
              />
            )}
            {activeIndex === 1 && <OnlinePresenceCollage onSelect={onOpenBooking} />}
            {activeIndex === 2 && <ContentCollage onSelect={onOpenBooking} />}
            {activeIndex === 3 && <EventsCollage onSelect={onOpenBooking} />}
          </div>
        </div>

        {/* Bottom Grounding Bar: Counter (Desktop) · Progress Indicators (All) · Regional Line (Desktop) */}
        <div className="mt-5 sm:mt-8 pt-0 md:pt-4 md:border-t md:border-[#0E0F11]/8 md:dark:border-white/8 flex items-center justify-center md:justify-between gap-4">
          <div className="hidden md:flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#4A4842] dark:text-[#B6B2A8] tabular-nums">
            <span className="text-[#0E0F11] dark:text-[#F5F2EA]">
              0{activeIndex + 1}
            </span>
            <span className="text-[#DC6D10]/60" aria-hidden="true">/</span>
            <span>0{SLIDES.length}</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Mobile prev button */}
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous service slide"
              className="md:hidden w-9 h-9 rounded-full bg-[#0E0F11] dark:bg-[#F5F2EA] text-white dark:text-[#0E0F11] flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
              {SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show slide ${idx + 1}: ${slide.line1} ${slide.accentWord} ${slide.line3}`}
                    onClick={() => goToSlide(idx)}
                    className={`relative h-2.5 rounded-full overflow-hidden transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'w-10 bg-[#0E0F11]/15 dark:bg-white/20'
                        : 'w-2.5 bg-[#0E0F11]/25 dark:bg-white/30 hover:bg-[#0E0F11]/50 dark:hover:bg-white/60'
                    }`}
                  >
                    {isActive && (
                      <span
                        key={`${slide.id}-${isPaused ? 'paused' : 'play'}`}
                        className={`block h-full w-full rounded-full bg-[#DC6D10] dark:bg-[#F6B042] ${
                          isPaused ? '' : 'animate-hero-progress'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              className="ml-0.5 w-7 h-7 rounded-full flex items-center justify-center text-[#0E0F11] dark:text-[#F5F2EA] hover:bg-[#0E0F11]/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
            </button>

            {/* Mobile next button */}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next service slide"
              className="md:hidden w-9 h-9 rounded-full bg-[#0E0F11] dark:bg-[#F5F2EA] text-white dark:text-[#0E0F11] flex items-center justify-center cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-medium tracking-[0.08em] text-[#5C5952] dark:text-[#9F9A90] whitespace-nowrap">
            <span>Varanasi</span>
            <span aria-hidden="true">·</span>
            <span>Lucknow</span>
            <span aria-hidden="true">·</span>
            <span>Prayagraj</span>
          </div>
        </div>
      </div>
    </div>
  );
};
