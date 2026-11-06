import React from 'react';
import { BRAND_INFO, FOUNDERS } from '../../data/lampayaData';
import { Sparkles, Linkedin, Instagram, ArrowUpRight, Award, Compass, HeartHandshake } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <section id="about" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-slate-800">
      {/* Section Header */}
      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Our Story &amp; Genesis</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display">
          WE ARE NOT HERE TO <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">
            FOLLOW THE ORDINARY.
          </span>
        </h2>
      </div>

      {/* Origin Story Feature Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-20">
        {/* Story Text Box (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-10 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center gap-2 text-xs font-bold text-orange-600 uppercase tracking-widest">
            <HeartHandshake className="w-4 h-4" />
            <span>The Genesis of Lampaya</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-display leading-snug">
            Turning Ordinary Objects Into Unforgettable Branding Opportunities.
          </h3>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
            {BRAND_INFO.originStory}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="p-4 rounded-2xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/15">
              <span className="text-2xl font-black text-orange-600 dark:text-orange-400 font-display">01</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">Light (Lam)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Clarity &amp; brand illumination</p>
            </div>
            <div className="p-4 rounded-2xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/15">
              <span className="text-2xl font-black text-orange-600 dark:text-orange-400 font-display">02</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">Path (Pa)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Direction &amp; market roadmap</p>
            </div>
            <div className="p-4 rounded-2xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/15">
              <span className="text-2xl font-black text-orange-600 dark:text-orange-400 font-display">03</span>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">Maya (Ya)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Infinite creative imagination</p>
            </div>
          </div>
        </div>

        {/* Visual Root: Custom Water Bottles origin spotlight (5 cols) */}
        <div className="lg:col-span-5 relative group rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl aspect-[4/3] sm:aspect-[4/3] lg:aspect-auto lg:h-full min-h-[360px]">
          <img
            src="/src/assets/images/portfolio_custom_bottles_1793943132277.jpg"
            alt="Lampaya original customized water bottles"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <span className="px-3 py-1 rounded-full bg-orange-500 text-white text-[10px] font-bold uppercase tracking-wider">
              Where It All Began
            </span>
            <h4 className="text-lg font-bold text-white mt-2">
              The Signature Custom Bottle
            </h4>
            <p className="text-xs text-slate-300 mt-1">
              From our first customized drinkware in Varanasi to full-scale digital &amp; event ecosystems nationwide.
            </p>
          </div>
        </div>
      </div>

      {/* Leadership & Co-Founders: 2 Premium 3D Profile Cards */}
      <div className="mb-16">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Visionary Leadership
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 font-display">
            Meet the Founders
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {FOUNDERS.map((founder, i) => (
            <div
              key={i}
              className="group relative rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 shadow-xl hover:shadow-2xl hover:border-orange-500/40 transition-all duration-300 hover:-translate-y-2 flex flex-col justify-between"
            >
              <div>
                {/* Profile Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    {/* Modern geometric avatar portrait */}
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-900 via-orange-950 to-orange-500 text-white flex items-center justify-center font-black text-2xl font-display shadow-md shadow-orange-500/20 border border-orange-500/30 group-hover:scale-105 transition-transform">
                      {founder.name[0]}
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-slate-900 dark:text-white font-display">
                        {founder.name}
                      </h4>
                      <p className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
                        {founder.role}
                      </p>
                    </div>
                  </div>

                  {/* Social links */}
                  <div className="flex items-center gap-2">
                    {founder.linkedin && (
                      <a
                        href={founder.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-orange-500 transition-colors"
                        aria-label={`${founder.name} LinkedIn`}
                      >
                        <Linkedin className="w-4 h-4" />
                      </a>
                    )}
                    {founder.instagram && (
                      <a
                        href={founder.instagram}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-orange-500 transition-colors"
                        aria-label={`${founder.name} Instagram`}
                      >
                        <Instagram className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Biography */}
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                  {founder.bio}
                </p>

                {/* Founder Quote */}
                <blockquote className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs italic text-slate-700 dark:text-slate-300">
                  "{founder.quote}"
                </blockquote>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Co-Founder · Lampaya Ecosystem</span>
                <span className="text-orange-500 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  <span>Connect</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Prominent Brand Statement Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-slate-900 text-white text-center shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-radial from-orange-500/20 via-transparent to-transparent pointer-events-none" />
        <p className="text-xs font-bold uppercase tracking-widest text-orange-400 mb-3">
          Our Guiding Philosophy
        </p>
        <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-display max-w-3xl mx-auto leading-snug">
          "{BRAND_INFO.foundersStatement}"
        </h3>
      </div>
    </section>
  );
};
