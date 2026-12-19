import React, { useState } from 'react';
import { MAIN_SERVICES } from '../../data/lampayaData';
import { ServiceItem } from '../../types';
import { ArrowRight, CheckCircle, Code2, Palette, Sparkles, X, Flame } from 'lucide-react';

interface ServicesShowcaseProps {
  onOpenBookingWithService: (serviceName: string) => void;
}

export const ServicesShowcase: React.FC<ServicesShowcaseProps> = ({ onOpenBookingWithService }) => {
  const [activeModalService, setActiveModalService] = useState<ServiceItem | null>(null);

  return (
    <section id="services" className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Core Capabilities</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
          THREE PILLARS OF <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">EXCELLENCE.</span>
        </h2>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          We don't simply sell services. We help businesses create an identity, build recognition, and connect deeply with people.
        </p>
      </div>

      {/* 3 Compact Interactive 3D Service Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {MAIN_SERVICES.map((service, index) => {
          return (
            <div
              key={service.id}
              className="group relative flex flex-col justify-between rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-lg hover:shadow-2xl hover:border-orange-500/50 transition-all duration-300 hover:-translate-y-1.5 overflow-hidden"
            >
              {/* Subtle top corner gradient glow */}
              <div className={`absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl ${service.gradient} blur-2xl rounded-bl-full pointer-events-none group-hover:scale-125 transition-transform duration-500`} />

              <div>
                {/* Number & Tagline */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-3xl font-black text-slate-200 dark:text-slate-800 group-hover:text-orange-500 transition-colors font-display">
                    {service.number}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400 px-3 py-1 rounded-full bg-orange-500/10">
                    {service.tagline}
                  </span>
                </div>

                {/* 3D Visual Simulation Stage for each Card */}
                <div className="my-4 relative h-36 rounded-2xl bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-800/80 dark:to-slate-900/80 border border-slate-200/60 dark:border-slate-800 p-3 flex items-center justify-center overflow-hidden">
                  {index === 0 && (
                    /* Card 01 3D Website Mockup */
                    <div className="relative w-full max-w-[240px] aspect-[16/10] bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-slate-300 dark:border-slate-700 p-2 transform group-hover:rotate-x-6 group-hover:-rotate-y-6 group-hover:scale-105 transition-transform duration-500">
                      <div className="flex items-center gap-1 mb-2 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                        <div className="w-2 h-2 rounded-full bg-rose-400" />
                        <div className="w-2 h-2 rounded-full bg-amber-400" />
                        <div className="w-2 h-2 rounded-full bg-emerald-400" />
                        <div className="ml-2 h-1.5 w-20 bg-slate-200 dark:bg-slate-700 rounded-full" />
                      </div>
                      <div className="space-y-1.5">
                        <div className="h-3 w-3/4 bg-orange-500/20 rounded-xs" />
                        <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-xs" />
                        <div className="grid grid-cols-3 gap-1 pt-1">
                          <div className="h-10 bg-orange-500/10 border border-orange-500/20 rounded-xs flex items-center justify-center">
                            <Code2 className="w-4 h-4 text-orange-500" />
                          </div>
                          <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xs" />
                          <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xs" />
                        </div>
                      </div>
                      {/* Floating miniature browser tag */}
                      <div className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-md bg-orange-500 text-[9px] font-bold text-white shadow-md">
                        3D · High-Speed
                      </div>
                    </div>
                  )}

                  {index === 1 && (
                    /* Card 02 3D Brand Identity System */
                    <div className="relative w-full max-w-[240px] h-32 flex items-center justify-center">
                      {/* Main floating brand card */}
                      <div className="absolute w-36 h-22 rounded-xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white p-3 shadow-xl transform -rotate-6 group-hover:rotate-0 group-hover:scale-105 transition-all duration-500 border border-white/20">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-orange-400" />
                          <span className="text-[11px] font-bold tracking-widest">LAMPAYA</span>
                        </div>
                        <div className="mt-4 text-[8px] opacity-60">BRAND IDENTITY SYSTEM</div>
                      </div>
                      {/* Offset secondary luxury card */}
                      <div className="absolute w-28 h-16 rounded-lg bg-white dark:bg-slate-800 p-2.5 shadow-md transform rotate-12 translate-x-6 translate-y-3 group-hover:rotate-6 transition-all duration-500 border border-slate-200 dark:border-slate-700">
                        <div className="w-5 h-5 rounded-md bg-orange-500/10 flex items-center justify-center text-orange-600 mb-1">
                          <Palette className="w-3 h-3" />
                        </div>
                        <div className="h-1 w-12 bg-slate-300 dark:bg-slate-600 rounded-full" />
                      </div>
                    </div>
                  )}

                  {index === 2 && (
                    /* Card 03 3D Event Stage */
                    <div className="relative w-full max-w-[240px] h-32 flex flex-col items-center justify-end">
                      {/* Moving spotlights simulation */}
                      <div className="absolute top-0 left-6 w-12 h-24 bg-gradient-to-b from-orange-500/30 via-orange-500/5 to-transparent transform -rotate-25 pointer-events-none group-hover:rotate-15 transition-transform duration-700" />
                      <div className="absolute top-0 right-6 w-12 h-24 bg-gradient-to-b from-amber-400/30 via-amber-400/5 to-transparent transform rotate-25 pointer-events-none group-hover:-rotate-15 transition-transform duration-700" />
                      {/* Event LED screen backboard */}
                      <div className="w-44 h-18 rounded-t-xl bg-gradient-to-tr from-slate-900 via-orange-950 to-slate-900 border border-orange-500/40 p-2 flex flex-col items-center justify-center text-center shadow-lg group-hover:scale-105 transition-transform duration-500">
                        <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
                        <span className="text-[9px] font-extrabold text-white tracking-widest mt-1">MAIN STAGE</span>
                      </div>
                      {/* Elevated Stage Floor */}
                      <div className="w-52 h-4 bg-slate-300 dark:bg-slate-700 rounded-sm shadow-md" />
                      {/* Audience silhouettes */}
                      <div className="flex gap-2 mt-1 opacity-40">
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Headline & Description */}
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight font-display">
                  {service.title}
                </h3>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {service.description}
                </p>

                {/* Sub-services List */}
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
                    Capabilities Included:
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {service.features.map((item, fIdx) => (
                      <li key={fIdx} className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <CheckCircle className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => setActiveModalService(service)}
                  className="w-full py-3 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white font-bold text-xs uppercase tracking-wider transition-colors duration-200 flex items-center justify-center gap-2 group/btn cursor-pointer"
                >
                  <span>{service.buttonText}</span>
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Explore Service Modal */}
      {activeModalService && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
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
        </div>
      )}
    </section>
  );
};
