import React, { useRef } from 'react';
import { HeroServicesSlider } from './HeroServicesSlider';
import { HeroScene3D } from '../3d/HeroScene3D';

interface HeroProps {
  isDark: boolean;
  navEmblemRef?: React.RefObject<HTMLDivElement | null>;
  onOpenBooking: (serviceName?: string) => void;
  onOrderNow: () => void;
  onOrderBottles?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  isDark,
  navEmblemRef,
  onOpenBooking,
  onOrderNow,
  onOrderBottles,
}) => {
  const slotWrapRef = useRef<HTMLDivElement | null>(null);

  return (
    <section id="hero" className="relative overflow-hidden">
      {/* First View: Full-bleed Sliding Editorial Services Showcase */}
      <HeroServicesSlider
        onOrderNow={onOrderNow}
        onOrderBottles={onOrderBottles}
        onOpenBooking={onOpenBooking}
      />

      {/* Second Band: Clean 3D emblem pedestal on mobile/tablet (collapses cleanly as next content covers it); full two-column brand showcase on PC (lg+) */}
      <div
        ref={slotWrapRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-5 lg:pt-6 lg:pb-10 relative z-10 [overflow-anchor:none]"
      >
        <div className="relative lg:overflow-hidden lg:rounded-[34px] lg:bg-[#0E0F11] lg:border lg:border-[#26282E] lg:shadow-2xl lg:shadow-[#0E0F11]/20 lg:p-10">
          {/* Subtle ambient palette glows (PC only) */}
          <div
            className="hidden lg:block pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#F6B042]/14 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="hidden lg:block pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-[#DCD0FA]/12 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-10 items-center">
            {/* 3D Emblem Pedestal */}
            <div className="lg:order-2 lg:col-span-5">
              <HeroScene3D
                isDark={isDark}
                navEmblemRef={navEmblemRef}
                slotWrapRef={slotWrapRef}
              />
            </div>

            {/* Brand Identity Narrative & Actions — PC / Desktop Only */}
            <div className="hidden lg:flex lg:order-1 lg:col-span-7 flex-col justify-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F6B042] mb-3">
                LAMPAYA · Varanasi · Lucknow · Prayagraj
              </p>

              <h2 className="text-4xl xl:text-[3.1rem] font-semibold leading-[1.06] tracking-[-0.02em] text-[#F5F2EA] font-display text-balance">
                Where Brands Find{' '}
                <span className="text-[#F6B042]">Their Light.</span>
              </h2>

              <p className="mt-4 text-[15.5px] leading-[1.65] text-[#C8C3B8] max-w-xl">
                We turn ideas into identities, businesses into brands, and brands into
                experiences people remember—across digital platforms, custom craft, and
                live activations nationwide.
              </p>

              {/* Three Harmonized Brand Pillars */}
              <div className="mt-7 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 hover:border-[#F6B042]/45 transition-colors">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#F5F2EA]">
                    <span className="w-2 h-2 rounded-full bg-[#F6B042]" />
                    Digital &amp; Web
                  </div>
                  <p className="mt-1 text-[11px] text-[#A9A49A] leading-snug">
                    Websites, SEO &amp; AI Search visibility
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 hover:border-[#DCD0FA]/45 transition-colors">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#F5F2EA]">
                    <span className="w-2 h-2 rounded-full bg-[#DCD0FA]" />
                    Brand &amp; Craft
                  </div>
                  <p className="mt-1 text-[11px] text-[#A9A49A] leading-snug">
                    Identity, Custom Bottles &amp; Merch
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 hover:border-[#DC6D10]/55 transition-colors">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#F5F2EA]">
                    <span className="w-2 h-2 rounded-full bg-[#DC6D10]" />
                    Events &amp; Growth
                  </div>
                  <p className="mt-1 text-[11px] text-[#A9A49A] leading-snug">
                    Activations, Media &amp; Campaigns
                  </p>
                </div>
              </div>

              {/* Action Buttons + Subtle Interaction Hint */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenBooking()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F6B042] hover:bg-[#DC6D10] text-[#0E0F11] hover:text-white text-sm font-bold tracking-tight transition-colors duration-200 cursor-pointer"
                >
                  <span>Book Free Consultation</span>
                  <span aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  onClick={onOrderNow}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-white/18 bg-white/[0.04] hover:bg-white/10 text-[#F5F2EA] text-sm font-semibold transition-colors duration-200 cursor-pointer"
                >
                  <span>Explore All Services</span>
                </button>
              </div>

              <p className="mt-4 text-[11px] text-[#8E897F] tracking-wide">
                Drag the 3D emblem to rotate · Scroll to dock it into the header
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Marquee Strip harmonized to warm ivory / ink / burnt orange — glides cleanly over pedestal slot on mobile/tablet */}
      <div className="relative z-20 [overflow-anchor:none] border-y border-[#E4DFD2] dark:border-[#26282E] bg-[#EFECE3] dark:bg-[#111317] py-3 overflow-hidden select-none">
        <div className="animate-marquee flex items-center gap-8 whitespace-nowrap text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[#4A4842] dark:text-[#B6B2A8]">
          <span>Branding</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Website Development</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>SEO &amp; AI Search</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Social Media</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Custom Bottles</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Event Management</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Varanasi</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Lucknow</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Prayagraj</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Pan-India Reach</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          {/* Seamless loop */}
          <span>Branding</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Website Development</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>SEO &amp; AI Search</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Social Media</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Custom Bottles</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Event Management</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Varanasi</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Lucknow</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Prayagraj</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
          <span>Pan-India Reach</span>
          <span className="text-[#DC6D10] dark:text-[#F6B042]">✦</span>
        </div>
      </div>
    </section>
  );
};
