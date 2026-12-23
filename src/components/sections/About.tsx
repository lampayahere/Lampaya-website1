import React from 'react';
import { BRAND_INFO } from '../../data/lampayaData';
import { Sparkles, HeartHandshake } from 'lucide-react';
import bottlesOriginImg from '../../assets/images/lampaya_bottles_lineup_1797980157832.jpg';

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
          : 'py-12 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#E4DFD2] dark:border-[#26282E]'
      }`}
    >
      {/* Brand Origin Story Section */}
      <div className="max-w-3xl mx-auto text-center mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DC6D10] dark:text-[#F6B042] mb-2">
          Our Roots &amp; Foundation
        </p>
        <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#0E0F11] dark:text-[#F5F2EA] font-display text-balance">
          We are not here to{' '}
          <span className="text-[#DC6D10] dark:text-[#F6B042]">
            follow the ordinary.
          </span>
        </h2>
      </div>

      {/* Origin Story Feature Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Story Text Box (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-[#14161A] rounded-[28px] p-6 sm:p-7 border border-[#E4DFD2] dark:border-[#26282E] space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#DC6D10] dark:text-[#F6B042] uppercase tracking-[0.12em]">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>The Genesis of Lampaya</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-semibold text-[#0E0F11] dark:text-[#F5F2EA] font-display leading-snug">
            Turning ordinary objects into unforgettable branding opportunities.
          </h3>
          <p className="text-[#4A4842] dark:text-[#B6B2A8] text-sm sm:text-[15px] leading-relaxed">
            {BRAND_INFO.originStory}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#E4DFD2] dark:border-[#26282E]">
            <div className="p-4 rounded-2xl bg-[#F6B042]/28 dark:bg-[#1C1E24] border border-[#F6B042]/45 dark:border-[#2A2C34]">
              <span className="text-lg font-bold text-[#0E0F11] dark:text-[#F6B042] font-display leading-none tabular-nums">01</span>
              <p className="text-xs font-bold text-[#0E0F11] dark:text-[#F5F2EA] mt-1.5">Light (Lam)</p>
              <p className="text-[11px] text-[#4A4842] dark:text-[#B6B2A8] mt-0.5">Clarity &amp; brand illumination</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#DCD0FA]/55 dark:bg-[#1C1E24] border border-[#C6B4F4] dark:border-[#2A2C34]">
              <span className="text-lg font-bold text-[#0E0F11] dark:text-[#DCD0FA] font-display leading-none tabular-nums">02</span>
              <p className="text-xs font-bold text-[#0E0F11] dark:text-[#F5F2EA] mt-1.5">Path (Pa)</p>
              <p className="text-[11px] text-[#4A4842] dark:text-[#B6B2A8] mt-0.5">Direction &amp; market roadmap</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#0E0F11] text-white border border-[#22242A]">
              <span className="text-lg font-bold text-[#F6B042] font-display leading-none tabular-nums">03</span>
              <p className="text-xs font-bold text-white mt-1.5">Maya (Ya)</p>
              <p className="text-[11px] text-white/75 mt-0.5">Infinite creative imagination</p>
            </div>
          </div>
        </div>

        {/* Visual Root: Custom Water Bottles origin spotlight (5 cols) */}
        <div className="lg:col-span-5 relative group rounded-[28px] overflow-hidden bg-[#0E0F11] border border-[#22242A] aspect-[4/3] lg:aspect-auto lg:h-full min-h-[240px]">
          <img
            src={bottlesOriginImg}
            alt="Lampaya original customized water bottles"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F11]/88 via-[#0E0F11]/20 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F6B042]">
              Where It All Began
            </span>
            <h4 className="text-lg font-semibold text-white mt-1 font-display">
              The Signature Custom Bottle
            </h4>
            <p className="text-xs text-white/80 mt-1 leading-relaxed">
              From our foundational customized drinkware craft to full-scale digital &amp; brand experiences across India.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
