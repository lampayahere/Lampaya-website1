import React from 'react';
import { BRAND_INFO } from '../../data/lampayaData';
import { Sparkles, HeartHandshake } from 'lucide-react';
import bottlesOriginImg from '../../assets/images/portfolio_custom_bottles_1793943132277.jpg';

interface AboutProps {
  embedded?: boolean;
}

export const About: React.FC<AboutProps> = ({ embedded = false }) => {
  return (
    <section
      id="about"
      className={`${
        embedded
          ? 'py-8 sm:py-10'
          : 'py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-slate-800'
      }`}
    >
      {/* Brand Origin Story Section */}
      <div className="max-w-3xl mx-auto text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[11px] font-semibold uppercase tracking-wider mb-2.5 border border-orange-500/20">
          <Sparkles className="w-3 h-3" />
          <span>Our Roots &amp; Foundation</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white font-display">
          WE ARE NOT HERE TO <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
            FOLLOW THE ORDINARY.
          </span>
        </h2>
      </div>

      {/* Origin Story Feature Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Story Text Box (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-md space-y-3.5">
          <div className="flex items-center gap-2 text-[11px] font-bold text-orange-600 uppercase tracking-widest">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>The Genesis of Lampaya</span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white font-display leading-snug">
            Turning Ordinary Objects Into Unforgettable Branding Opportunities.
          </h3>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            {BRAND_INFO.originStory}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            <div className="p-3 rounded-xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/15">
              <span className="text-lg font-black text-orange-600 dark:text-orange-400 font-display leading-none">01</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">Light (Lam)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Clarity &amp; brand illumination</p>
            </div>
            <div className="p-3 rounded-xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/15">
              <span className="text-lg font-black text-orange-600 dark:text-orange-400 font-display leading-none">02</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">Path (Pa)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Direction &amp; market roadmap</p>
            </div>
            <div className="p-3 rounded-xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/15">
              <span className="text-lg font-black text-orange-600 dark:text-orange-400 font-display leading-none">03</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">Maya (Ya)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Infinite creative imagination</p>
            </div>
          </div>
        </div>

        {/* Visual Root: Custom Water Bottles origin spotlight (5 cols) */}
        <div className="lg:col-span-5 relative group rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md aspect-[4/3] lg:aspect-auto lg:h-full min-h-[240px]">
          <img
            src={bottlesOriginImg}
            alt="Lampaya original customized water bottles"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <span className="px-2.5 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-bold uppercase tracking-wider">
              Where It All Began
            </span>
            <h4 className="text-base font-bold text-white mt-1.5">
              The Signature Custom Bottle
            </h4>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              From our foundational customized drinkware craft to full-scale digital &amp; brand experiences across India.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
