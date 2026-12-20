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
import { BRAND_INFO, PHYSICAL_HUBS, PAN_INDIA_HIGHLIGHTS } from '../../data/lampayaData';
import { SITE_CONFIG } from '../../config/siteConfig';
import { AppRoute } from './ExploreServicesPage';
import brandingImg from '../../assets/images/lampaya_brand_merch_1793943133399.jpg';
import digitalImg from '../../assets/images/portfolio_digital_experience_1793943133227.jpg';
import eventImg from '../../assets/images/portfolio_event_stage_1793943133417.jpg';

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
      <section className="relative rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950/60 text-white p-6 sm:p-10 border border-slate-800 shadow-xl overflow-hidden mb-8">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-orange-500/20 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-amber-300 text-[11px] font-bold uppercase tracking-wider mb-4">
            <BrandLogo variant="emblem" size="xs" />
            <span>About LAMPAYA · Our Journey</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-display leading-[1.02] text-balance">
            FROM ONE IDEA TO A{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-400">
              PAN-INDIA JOURNEY.
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            {BRAND_INFO.footerStatement}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-amber-300/90 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {BRAND_INFO.formula}
            </span>
            <span className="hidden sm:inline text-slate-600">·</span>
            <span className="text-slate-300 italic">"{SITE_CONFIG.brand.tagline}"</span>
          </div>
        </div>
      </section>

      {/* "WE ARE NOT HERE TO FOLLOW THE ORDINARY." Section */}
      <About embedded />

      {/* Our Journey Timeline */}
      <section className="py-10 sm:py-12 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-2xl mx-auto text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[11px] font-semibold uppercase tracking-wider mb-2.5 border border-orange-500/20">
            <Compass className="w-3 h-3" />
            <span>How We Got Here</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white font-display">
            THE LAMPAYA{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">
              JOURNEY.
            </span>
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Think Different. Build Different. Grow Different. Every chapter built on real craft and curiosity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {JOURNEY_CHAPTERS.map((chapter) => {
            const Icon = chapter.icon;
            return (
              <div
                key={chapter.step}
                className="group relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-md hover:shadow-xl hover:border-orange-500/40 transition-all duration-300 overflow-hidden flex flex-col justify-between"
              >
                <div
                  className={`absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl ${chapter.accent} blur-2xl rounded-bl-full pointer-events-none`}
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                        {chapter.label}
                      </span>
                    </div>
                    <span className="text-2xl font-black font-display text-slate-200 dark:text-slate-800 group-hover:text-orange-500 transition-colors">
                      {chapter.step}
                    </span>
                  </div>

                  {chapter.image && (
                    <div className="mb-4 rounded-xl overflow-hidden aspect-[16/8] bg-slate-950 border border-slate-200/60 dark:border-slate-800">
                      <img
                        src={chapter.image}
                        alt={chapter.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}

                  <h3 className="text-lg font-black text-slate-900 dark:text-white font-display leading-snug">
                    {chapter.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {chapter.description}
                  </p>
                </div>

                <div className="relative z-10 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
                  {chapter.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Operational Hubs & Pan-India Footprint */}
      <section className="py-10 sm:py-12 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-2xl mx-auto text-center mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[11px] font-semibold uppercase tracking-wider mb-2.5 border border-orange-500/20">
            <Globe className="w-3 h-3" />
            <span>Where We Operate</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white font-display">
            ROOTED LOCALLY.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">
              CONNECTED NATIONWIDE.
            </span>
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {SITE_CONFIG.presence.summary}.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {PHYSICAL_HUBS.map((hub) => (
            <div
              key={hub.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-md"
            >
              <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 text-[11px] font-bold uppercase tracking-wider mb-2">
                <Building2 className="w-3.5 h-3.5" />
                <span>Physical Office Hub</span>
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white font-display flex items-baseline gap-2 flex-wrap">
                <span>{hub.name}</span>
                <span className="text-xs font-bold text-orange-500">{hub.hindiName}</span>
              </h3>
              <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                {hub.role}
              </p>
              <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {hub.description}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {PAN_INDIA_HIGHLIGHTS.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300 shadow-xs"
            >
              <Sparkles className="w-3 h-3 text-orange-500" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* Philosophy & Next Step CTA */}
      <section className="mt-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-orange-950/60 border border-orange-500/30 p-6 sm:p-8 text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400 mb-1.5">
            {SITE_CONFIG.brand.tagline}
          </p>
          <h3 className="text-xl sm:text-2xl font-black font-display tracking-tight">
            Ready to build something unforgettable with LAMPAYA?
          </h3>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Explore our complete range of creative, digital, and customised product services—or schedule a free consultation with our team.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenBooking()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-orange-500/30 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Book Free Consultation</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/explore')}
            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            Explore Services
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/customised-bottles')}
            className="px-5 py-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            Custom Bottles
          </button>
        </div>
      </section>
    </div>
  );
};
