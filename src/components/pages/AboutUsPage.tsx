import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Code2,
  Compass,
  Droplets,
  Flame,
  Globe,
  Palette,
  Sparkles,
} from 'lucide-react';
import { About } from '../sections/About';
import { BrandLogo } from '../common/BrandLogo';
import { BRAND_INFO, PHYSICAL_HUBS } from '../../data/lampayaData';
import { SITE_CONFIG } from '../../config/siteConfig';
import { AppRoute } from './ExploreServicesPage';
import brandingImg from '../../assets/images/lampaya_brand_merch_kit_1797980158316.jpg';
import digitalImg from '../../assets/images/lampaya_digital_web_studio_1797980159137.jpg';
import eventImg from '../../assets/images/lampaya_event_stage_show_1797980159146.jpg';

interface AboutUsPageProps {
  onNavigate: (path: AppRoute, hashId?: string) => void;
  onOpenBooking: (serviceName?: string) => void;
}

const JOURNEY_CHAPTERS = [
  {
    step: '01',
    label: 'The Beginning',
    title: 'Everyday Objects, Extraordinary Impressions',
    description:
      'LAMPAYA began in Varanasi with a simple realization: everyday items people hold and carry can become unforgettable brand experiences. Starting with customised water bottles, we proved that physical merchandise can carry real craft, identity, and presence.',
    icon: Droplets,
    accent: 'from-orange-500/20 to-amber-500/5',
    image: null as string | null,
    highlights: ['Customised Water Bottles', 'Precision Branding', 'Tactile Craft'],
  },
  {
    step: '02',
    label: 'Brand Systems',
    title: 'From Single Products to Complete Identities',
    description:
      'As businesses saw the power of thoughtful branding, our craft expanded far beyond drinkware. We began shaping full brand identity systems—logos, packaging, visual guidelines, stationery, and creative merchandise that help brands stand apart.',
    icon: Palette,
    accent: 'from-amber-500/20 to-orange-500/5',
    image: brandingImg,
    highlights: ['Logo & Typography', 'Packaging Design', 'Brand Strategy'],
  },
  {
    step: '03',
    label: 'Digital Evolution',
    title: 'Building Futuristic Web & Digital Experiences',
    description:
      'With our digital hub in Lucknow, LAMPAYA embraced modern web engineering, interactive 3D visuals, UI/UX systems, and high-impact content strategies—giving ambitious brands a digital home as memorable as their real-world presence.',
    icon: Code2,
    accent: 'from-orange-500/15 to-amber-400/5',
    image: digitalImg,
    highlights: ['3D Web Platforms', 'Responsive UI/UX', 'Digital Reach'],
  },
  {
    step: '04',
    label: 'Pan-India Vision',
    title: 'Turning Moments Into Nationwide Impact',
    description:
      'Powered by on-ground activation teams in Prayagraj alongside Varanasi and Lucknow, we now partner with startups, established businesses, and organisations across all 28 states and 8 union territories—uniting branding, digital, products, and live events.',
    icon: Flame,
    accent: 'from-amber-500/20 to-yellow-500/5',
    image: eventImg,
    highlights: ['Event Production', 'Brand Activations', 'Across India'],
  },
];

export const AboutUsPage: React.FC<AboutUsPageProps> = ({ onNavigate, onOpenBooking }) => {
  return (
    <div className="pt-20 pb-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Back to Home Button */}
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-orange-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors shadow-xs mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Home</span>
      </button>

      {/* About Us Hero Header */}
      <section className="relative rounded-[28px] bg-[#0E0F11] text-white p-7 sm:p-10 border border-white/10 overflow-hidden mb-8">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#F6B042]/20 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-[#F6B042] text-xs font-semibold uppercase tracking-[0.12em] mb-4">
            <BrandLogo variant="emblem" size="xs" />
            <span>About LAMPAYA · Our Journey</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight font-display leading-[1.04] text-balance">
            From one idea to a{' '}
            <span className="text-[#F6B042]">
              Pan-India journey.
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-[#C8C4BA] leading-relaxed max-w-2xl">
            {BRAND_INFO.footerStatement}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#F6B042] font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {BRAND_INFO.formula}
            </span>
            <span className="hidden sm:inline text-white/30">·</span>
            <span className="text-[#DCD0FA] italic">"{SITE_CONFIG.brand.tagline}"</span>
          </div>
        </div>
      </section>

      {/* "WE ARE NOT HERE TO FOLLOW THE ORDINARY." Section */}
      <About embedded />

      {/* Our Journey Timeline */}
      <section className="py-10 sm:py-12 border-t border-[#E4DFD2] dark:border-[#26282E]">
        <div className="max-w-2xl mx-auto text-center mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DC6D10] dark:text-[#F6B042] mb-2">
            How We Got Here
          </p>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#0E0F11] dark:text-[#F5F2EA] font-display">
            The LAMPAYA{' '}
            <span className="text-[#DC6D10] dark:text-[#F6B042]">
              journey.
            </span>
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#4A4842] dark:text-[#B6B2A8]">
            Think Different. Build Different. Grow Different. Every chapter built on real craft and curiosity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {JOURNEY_CHAPTERS.map((chapter, idx) => {
            const Icon = chapter.icon;
            const isInk = idx === 3;
            const chapterSurface =
              idx === 0
                ? 'bg-[#F6B042]/24 dark:bg-[#14161A] border-[#F6B042]/50 dark:border-[#26282E]'
                : idx === 1
                  ? 'bg-[#DCD0FA]/40 dark:bg-[#14161A] border-[#C6B4F4] dark:border-[#26282E]'
                  : idx === 2
                    ? 'bg-white dark:bg-[#14161A] border-[#E4DFD2] dark:border-[#26282E]'
                    : 'bg-[#0E0F11] text-white border-[#22242A]';
            return (
              <div
                key={chapter.step}
                className={`group relative rounded-[26px] border p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 overflow-hidden flex flex-col justify-between ${chapterSurface}`}
              >
                <div className="relative z-10">
                  <div className={`flex items-center justify-between pb-3 mb-3 border-b ${isInk ? 'border-white/12' : 'border-[#0E0F11]/10 dark:border-white/10'}`}>
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isInk ? 'bg-white/10 text-[#F6B042]' : 'bg-white dark:bg-[#0E0F11] text-[#DC6D10] dark:text-[#F6B042]'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className={`text-[11px] font-bold uppercase tracking-widest ${isInk ? 'text-[#F6B042]' : 'text-[#DC6D10] dark:text-[#F6B042]'}`}>
                        {chapter.label}
                      </span>
                    </div>
                    <span className={`text-2xl font-bold font-display tabular-nums ${isInk ? 'text-white/30' : 'text-[#0E0F11]/25 dark:text-white/25'}`}>
                      {chapter.step}
                    </span>
                  </div>

                  {chapter.image && (
                    <div className="mb-4 rounded-2xl overflow-hidden aspect-[16/8] bg-[#0E0F11]">
                      <img
                        src={chapter.image}
                        alt={chapter.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}

                  <h3 className={`text-lg font-semibold font-display leading-snug ${isInk ? 'text-white' : 'text-[#0E0F11] dark:text-[#F5F2EA]'}`}>
                    {chapter.title}
                  </h3>
                  <p className={`mt-2 text-sm leading-relaxed ${isInk ? 'text-white/75' : 'text-[#4A4842] dark:text-[#B6B2A8]'}`}>
                    {chapter.description}
                  </p>
                </div>

                <div className={`relative z-10 mt-4 pt-3 border-t flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium ${isInk ? 'border-white/12 text-[#DCD0FA]' : 'border-[#0E0F11]/10 dark:border-white/10 text-[#4A4842] dark:text-[#B6B2A8]'}`}>
                  {chapter.highlights.map((tag, ti) => (
                    <span key={tag}>
                      {tag}
                      {ti < chapter.highlights.length - 1 ? ' ·' : ''}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Operational Hubs & Pan-India Footprint */}
      <section className="py-10 sm:py-12 border-t border-[#E4DFD2] dark:border-[#26282E]">
        <div className="max-w-2xl mx-auto text-center mb-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DC6D10] dark:text-[#F6B042] mb-2">
            Where We Operate
          </p>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#0E0F11] dark:text-[#F5F2EA] font-display">
            Rooted locally.{' '}
            <span className="text-[#DC6D10] dark:text-[#F6B042]">
              Connected nationwide.
            </span>
          </h2>
          <p className="mt-2 text-sm text-[#4A4842] dark:text-[#B6B2A8]">
            {SITE_CONFIG.presence.summary}.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PHYSICAL_HUBS.map((hub, idx) => {
            const hubSurface =
              idx === 0
                ? 'bg-[#F6B042]/24 dark:bg-[#14161A] border-[#F6B042]/50 dark:border-[#26282E]'
                : idx === 1
                  ? 'bg-[#DCD0FA]/40 dark:bg-[#14161A] border-[#C6B4F4] dark:border-[#26282E]'
                  : 'bg-[#0E0F11] text-white border-[#22242A]';
            const isInk = idx === 2;
            return (
              <div
                key={hub.id}
                className={`rounded-[24px] border p-5 sm:p-6 ${hubSurface}`}
              >
                <div className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider mb-2 ${isInk ? 'text-[#F6B042]' : 'text-[#DC6D10] dark:text-[#F6B042]'}`}>
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Physical Office Hub</span>
                </div>
                <h3 className={`text-lg font-semibold font-display flex items-baseline gap-2 flex-wrap ${isInk ? 'text-white' : 'text-[#0E0F11] dark:text-[#F5F2EA]'}`}>
                  <span>{hub.name}</span>
                  <span className={`text-xs font-semibold ${isInk ? 'text-[#DCD0FA]' : 'text-[#DC6D10] dark:text-[#F6B042]'}`}>{hub.hindiName}</span>
                </h3>
                <p className={`text-xs font-semibold mt-0.5 ${isInk ? 'text-[#F6B042]' : 'text-[#4A4842] dark:text-[#F6B042]'}`}>
                  {hub.role}
                </p>
                <p className={`mt-2.5 text-xs leading-relaxed ${isInk ? 'text-white/75' : 'text-[#4A4842] dark:text-[#B6B2A8]'}`}>
                  {hub.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Philosophy & Next Step CTA */}
      <section className="mt-4 rounded-[28px] bg-[#0E0F11] border border-white/10 p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#F6B042] mb-1.5">
            {SITE_CONFIG.brand.tagline}
          </p>
          <h3 className="text-xl sm:text-2xl font-semibold font-display tracking-tight">
            Ready to build something unforgettable with LAMPAYA?
          </h3>
          <p className="mt-2 text-sm text-[#C8C4BA] leading-relaxed">
            Explore our complete range of creative, digital, and customised product services—or schedule a free consultation with our team.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenBooking()}
            className="px-6 py-3 rounded-md bg-[#F6B042] hover:bg-[#DC6D10] text-[#0E0F11] hover:text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Book Free Consultation</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/explore')}
            className="px-5 py-3 rounded-md bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            Explore Services
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/customised-bottles')}
            className="px-5 py-3 rounded-md bg-[#DCD0FA] hover:bg-white text-[#0E0F11] font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            Custom Bottles
          </button>
        </div>
      </section>
    </div>
  );
};
