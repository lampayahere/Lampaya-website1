import React, { useState } from 'react';
import { MAIN_SERVICES } from '../../data/lampayaData';
import { ServiceItem } from '../../types';
import { ArrowRight, CheckCircle, Code2, Palette, Sparkles, X, Flame } from 'lucide-react';
import { ModalBackdrop } from '../common/ModalBackdrop';

interface ServicesShowcaseProps {
  onOpenBookingWithService: (serviceName: string) => void;
}

export const ServicesShowcase: React.FC<ServicesShowcaseProps> = ({ onOpenBookingWithService }) => {
  const [activeModalService, setActiveModalService] = useState<ServiceItem | null>(null);

  return (
    <section id="services" className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DC6D10] dark:text-[#F6B042] mb-2">
          Core Capabilities
        </p>
        <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#0E0F11] dark:text-[#F5F2EA] font-display text-balance">
          Three pillars of{' '}
          <span className="text-[#DC6D10] dark:text-[#F6B042]">excellence.</span>
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-[#4A4842] dark:text-[#B6B2A8] leading-relaxed">
          We don't simply sell services. We help businesses create an identity, build recognition, and connect deeply with people.
        </p>
      </div>

      {/* 3 Interactive Pillars harmonized to Marigold / Lavender / Ink Black */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {MAIN_SERVICES.map((service, index) => {
          const isInkCard = index === 2;
          const cardSurface =
            index === 0
              ? 'bg-[#F6B042]/18 dark:bg-[#17181C] border-[#F6B042]/50 dark:border-[#2C2D33]'
              : index === 1
                ? 'bg-[#DCD0FA]/35 dark:bg-[#17181C] border-[#C6B4F4] dark:border-[#2C2D33]'
                : 'bg-[#0E0F11] text-white border-[#22242A]';
          const badgeTone =
            index === 0
              ? 'text-[#B2540A] dark:text-[#F6B042]'
              : index === 1
                ? 'text-[#4C348F] dark:text-[#DCD0FA]'
                : 'text-[#F6B042]';
          return (
            <div
              key={service.id}
              className={`group relative flex flex-col justify-between rounded-[26px] border p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 overflow-hidden ${cardSurface}`}
            >
              <div>
                {/* Number & Tagline */}
                <div className={`flex items-center justify-between pb-3 border-b ${isInkCard ? 'border-white/12' : 'border-[#0E0F11]/10 dark:border-white/10'}`}>
                  <span className={`text-2xl font-bold font-display leading-none tabular-nums ${isInkCard ? 'text-[#F6B042]' : 'text-[#0E0F11]/35 dark:text-white/30 group-hover:text-[#DC6D10] transition-colors'}`}>
                    {service.number}
                  </span>
                  <span className={`text-[11px] font-semibold uppercase tracking-[0.08em] ${badgeTone}`}>
                    {service.tagline}
                  </span>
                </div>

                {/* 3D Visual Simulation Stage for each Card */}
                <div className={`my-3.5 relative h-28 rounded-2xl border p-2 flex items-center justify-center overflow-hidden ${isInkCard ? 'bg-white/5 border-white/10' : 'bg-[#F7F4EC]/80 dark:bg-[#0E0F11]/60 border-[#0E0F11]/8 dark:border-white/10'}`}>
                  {index === 0 && (
                    /* Card 01 3D Website Mockup */
                    <div className="relative w-full max-w-[210px] aspect-[16/10] scale-[0.86] bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-slate-300 dark:border-slate-700 p-2 transform group-hover:rotate-x-6 group-hover:-rotate-y-6 group-hover:scale-[0.9] transition-transform duration-500">
                      <div className="flex items-center gap-1 mb-1.5 border-b border-slate-100 dark:border-slate-800 pb-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <div className="ml-2 h-1.5 w-16 bg-slate-200 dark:bg-slate-700 rounded-full" />
                      </div>
                      <div className="space-y-1">
                        <div className="h-2.5 w-3/4 bg-orange-500/20 rounded-xs" />
                        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-xs" />
                        <div className="grid grid-cols-3 gap-1 pt-0.5">
                          <div className="h-9 bg-orange-500/10 border border-orange-500/20 rounded-xs flex items-center justify-center">
                            <Code2 className="w-3.5 h-3.5 text-orange-500" />
                          </div>
                          <div className="h-9 bg-slate-100 dark:bg-slate-800 rounded-xs" />
                          <div className="h-9 bg-slate-100 dark:bg-slate-800 rounded-xs" />
                        </div>
                      </div>
                      {/* Floating miniature browser tag */}
                      <div className="absolute -bottom-2 -right-2 px-1.5 py-0.5 rounded-md bg-orange-500 text-[8px] font-bold text-white shadow-md">
                        3D · High-Speed
                      </div>
                    </div>
                  )}

                  {index === 1 && (
                    /* Card 02 3D Brand Identity System */
                    <div className="relative w-full max-w-[210px] h-24 scale-[0.88] flex items-center justify-center">
                      {/* Main floating brand card */}
                      <div className="absolute w-32 h-20 rounded-xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white p-2.5 shadow-xl transform -rotate-6 group-hover:rotate-0 group-hover:scale-105 transition-all duration-500 border border-white/20">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                          <span className="text-[10px] font-bold tracking-widest">LAMPAYA</span>
                        </div>
                        <div className="mt-3.5 text-[7px] opacity-60">BRAND IDENTITY SYSTEM</div>
                      </div>
                      {/* Offset secondary luxury card */}
                      <div className="absolute w-24 h-14 rounded-lg bg-white dark:bg-slate-800 p-2 shadow-md transform rotate-12 translate-x-6 translate-y-2.5 group-hover:rotate-6 transition-all duration-500 border border-slate-200 dark:border-slate-700">
                        <div className="w-4 h-4 rounded-md bg-orange-500/10 flex items-center justify-center text-orange-600 mb-1">
                          <Palette className="w-2.5 h-2.5" />
                        </div>
                        <div className="h-1 w-10 bg-slate-300 dark:bg-slate-600 rounded-full" />
                      </div>
                    </div>
                  )}

                  {index === 2 && (
                    /* Card 03 3D Event Stage */
                    <div className="relative w-full max-w-[210px] h-24 scale-[0.86] flex flex-col items-center justify-end">
                      {/* Moving spotlights simulation */}
                      <div className="absolute top-0 left-5 w-10 h-20 bg-gradient-to-b from-orange-500/30 via-orange-500/5 to-transparent transform -rotate-25 pointer-events-none group-hover:rotate-15 transition-transform duration-700" />
                      <div className="absolute top-0 right-5 w-10 h-20 bg-gradient-to-b from-amber-400/30 via-amber-400/5 to-transparent transform rotate-25 pointer-events-none group-hover:-rotate-15 transition-transform duration-700" />
                      {/* Event LED screen backboard */}
                      <div className="w-40 h-16 rounded-t-xl bg-gradient-to-tr from-slate-900 via-orange-950 to-slate-900 border border-orange-500/40 p-2 flex flex-col items-center justify-center text-center shadow-lg group-hover:scale-105 transition-transform duration-500">
                        <Flame className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
                        <span className="text-[8px] font-extrabold text-white tracking-widest mt-0.5">MAIN STAGE</span>
                      </div>
                      {/* Elevated Stage Floor */}
                      <div className="w-46 h-3.5 bg-slate-300 dark:bg-slate-700 rounded-sm shadow-md" />
                      {/* Audience silhouettes */}
                      <div className="flex gap-2 mt-1 opacity-40">
                        <div className="w-2 h-2 rounded-full bg-slate-400" />
                        <div className="w-2 h-2 rounded-full bg-slate-500" />
                        <div className="w-2 h-2 rounded-full bg-slate-400" />
                        <div className="w-2 h-2 rounded-full bg-slate-600" />
                        <div className="w-2 h-2 rounded-full bg-slate-400" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Headline & Description */}
                <h3 className={`text-lg sm:text-xl font-bold leading-snug font-display ${isInkCard ? 'text-white' : 'text-[#0E0F11] dark:text-[#F5F2EA]'}`}>
                  {service.title}
                </h3>
                <p className={`mt-2 text-[13px] leading-relaxed ${isInkCard ? 'text-white/75' : 'text-[#4A4842] dark:text-[#B6B2A8]'}`}>
                  {service.description}
                </p>

                {/* Sub-services List */}
                <div className={`mt-3.5 pt-3 border-t ${isInkCard ? 'border-white/12' : 'border-[#0E0F11]/10 dark:border-white/10'}`}>
                  <div className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${isInkCard ? 'text-[#F6B042]' : 'text-[#0E0F11]/55 dark:text-slate-400'}`}>
                    Capabilities Included
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {service.features.map((item, fIdx) => (
                      <li key={fIdx} className={`flex items-center gap-1.5 text-[11px] font-medium ${isInkCard ? 'text-white/90' : 'text-[#0E0F11]/85 dark:text-slate-200'}`}>
                        <CheckCircle className={`w-3 h-3 shrink-0 ${isInkCard ? 'text-[#F6B042]' : 'text-[#DC6D10] dark:text-[#F6B042]'}`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Button */}
              <div className={`mt-4 pt-3 border-t ${isInkCard ? 'border-white/12' : 'border-[#0E0F11]/10 dark:border-white/10'}`}>
                <button
                  type="button"
                  onClick={() => setActiveModalService(service)}
                  className={`w-full py-2.5 px-4 rounded-xl font-bold text-[11px] uppercase tracking-wider transition-colors duration-200 flex items-center justify-center gap-2 group/btn cursor-pointer ${
                    isInkCard
                      ? 'bg-[#F6B042] text-[#0E0F11] hover:bg-[#DC6D10] hover:text-white'
                      : 'bg-[#0E0F11] dark:bg-[#F6B042] text-white dark:text-[#0E0F11] hover:bg-[#DC6D10] dark:hover:bg-[#DC6D10] dark:hover:text-white'
                  }`}
                >
                  <span>{service.buttonText}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Explore Service Modal */}
      <ModalBackdrop
        isOpen={Boolean(activeModalService)}
        onClose={() => setActiveModalService(null)}
        zIndexClass="z-[80]"
        className="p-4 bg-black/60 backdrop-blur-md"
        ariaLabel={activeModalService?.title}
      >
        {activeModalService && (
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto overscroll-contain cursor-auto">
            <button
              onClick={() => setActiveModalService(null)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-xs font-bold text-orange-600 uppercase tracking-widest">
              {activeModalService.tagline}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1 font-display">
              {activeModalService.title}
            </h3>
            <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              {activeModalService.description}
            </p>

            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
                What We Deliver For Your Brand:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeModalService.features.map((feature, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-3">
                    <CheckCircle className="w-4 h-4 text-orange-500 shrink-0" />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={() => {
                  const serviceName = activeModalService.tagline;
                  setActiveModalService(null);
                  onOpenBookingWithService(serviceName);
                }}
                className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2"
              >
                <span>Book Free Consultation for this Service</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </ModalBackdrop>
    </section>
  );
};
