import React from 'react';
import { HeroScene3D } from '../3d/HeroScene3D';
import { BRAND_INFO } from '../../data/lampayaData';
import { BrandLogo } from '../common/BrandLogo';
import { ArrowRight, ShoppingBag } from 'lucide-react';

interface HeroProps {
  isDark: boolean;
  onOpenBooking: () => void;
  onOrderNow: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  isDark,
  onOpenBooking,
  onOrderNow,
}) => {
  return (
    <div className="relative overflow-hidden">
      {/* Subtle Ambient Radial Glow */}
      <div
        className="absolute top-[520px] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-orange-500/15 via-amber-400/10 to-transparent blur-3xl pointer-events-none rounded-full"
        aria-hidden="true"
      />

      {/* FIRST SECTION: 360° Interactive 3D LAMPAYA Logo */}
      <section
        id="hero-logo-stage"
        aria-label="Interactive 3D LAMPAYA Logo"
        className="relative pt-20 sm:pt-24 pb-8 md:pb-12 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-5xl mx-auto relative z-10">
          <HeroScene3D isDark={isDark} />
        </div>
      </section>

      {/* SECOND SECTION: Main Hero / Brand Introduction */}
      <section
        id="hero-intro"
        className="relative pt-2 pb-12 md:pt-4 md:pb-14"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Brand Etymology & Philosophy Micro-Header */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mb-4 text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 text-amber-700 dark:text-amber-400 text-xs font-semibold uppercase tracking-wider border border-amber-500/30 shadow-xs">
              <BrandLogo variant="emblem" size="xs" />
              <span>Light + Path + Maya (Creative Imagination)</span>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">·</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 italic">
              "{BRAND_INFO.tagline}"
            </span>
          </div>

          {/* Hero Dominant Headline */}
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white uppercase leading-[0.98] font-display text-balance">
              MAKE YOUR BRAND <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
                GO VIRAL.
              </span>
            </h1>

            {/* Subheading */}
            <p className="mt-4 text-base sm:text-lg font-normal text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed text-balance">
              {BRAND_INFO.heroSubhead}
            </p>

            {/* Core Philosophy Statement */}
            <p className="mt-2.5 text-xs sm:text-sm font-semibold text-orange-600 dark:text-orange-400 tracking-wide uppercase">
              {BRAND_INFO.heroPillQuote}
            </p>

            {/* Action CTAs */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOrderNow}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 hover:from-orange-500 hover:to-amber-400 active:scale-95 text-white font-black text-xs uppercase tracking-wider transition-all duration-300 shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 group cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>ORDER NOW</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={onOpenBooking}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 shadow-xs cursor-pointer group"
              >
                <span>BOOK A FREE CONSULTATION</span>
                <ArrowRight className="w-4 h-4 text-orange-500 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* Infinite Scrolling Marquee Strip */}
        <div className="mt-10 border-y border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md py-3 overflow-hidden select-none">
          <div className="animate-marquee flex items-center gap-8 whitespace-nowrap text-xs sm:text-sm font-bold tracking-widest uppercase text-slate-500 dark:text-slate-400">
            <span>BRANDING</span>
            <span className="text-orange-500">✦</span>
            <span>DIGITAL EXPERIENCES</span>
            <span className="text-orange-500">✦</span>
            <span>WEB DEVELOPMENT</span>
            <span className="text-orange-500">✦</span>
            <span>EVENT MANAGEMENT</span>
            <span className="text-orange-500">✦</span>
            <span>CREATIVITY</span>
            <span className="text-orange-500">✦</span>
            <span>VARANASI</span>
            <span className="text-orange-500">✦</span>
            <span>LUCKNOW</span>
            <span className="text-orange-500">✦</span>
            <span>PRAYAGRAJ</span>
            <span className="text-orange-500">✦</span>
            <span>PAN-INDIA REACH</span>
            <span className="text-orange-500">✦</span>
            {/* Duplicate loop */}
            <span>BRANDING</span>
            <span className="text-orange-500">✦</span>
            <span>DIGITAL EXPERIENCES</span>
            <span className="text-orange-500">✦</span>
            <span>WEB DEVELOPMENT</span>
            <span className="text-orange-500">✦</span>
            <span>EVENT MANAGEMENT</span>
            <span className="text-orange-500">✦</span>
            <span>CREATIVITY</span>
            <span className="text-orange-500">✦</span>
            <span>VARANASI</span>
            <span className="text-orange-500">✦</span>
            <span>LUCKNOW</span>
            <span className="text-orange-500">✦</span>
            <span>PRAYAGRAJ</span>
            <span className="text-orange-500">✦</span>
            <span>PAN-INDIA REACH</span>
            <span className="text-orange-500">✦</span>
          </div>
        </div>
      </section>
    </div>
  );
};
