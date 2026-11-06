import React from 'react';
import { SOCIAL_WALL_ITEMS, BRAND_INFO } from '../../data/lampayaData';
import { Instagram, Youtube, Linkedin, Facebook, MessageSquare, ArrowUpRight, Heart, Sparkles } from 'lucide-react';

export const SocialMediaWall: React.FC = () => {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-slate-800">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Live Digital Stream</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display">
          FOLLOW THE CREATION. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">
            BE PART OF THE JOURNEY.
          </span>
        </h2>
        <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
          From experimental 3D renders to high-impact live events and custom bottle craftsmanship—witness ideas becoming reality.
        </p>

        {/* Platform Icons Row */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={BRAND_INFO.contact.instagram}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-orange-500 hover:border-orange-500 text-xs font-semibold transition-all shadow-xs"
          >
            <Instagram className="w-4 h-4 text-pink-500" />
            <span>Instagram</span>
          </a>
          <a
            href={BRAND_INFO.contact.youtube}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-orange-500 hover:border-orange-500 text-xs font-semibold transition-all shadow-xs"
          >
            <Youtube className="w-4 h-4 text-red-500" />
            <span>YouTube</span>
          </a>
          <a
            href={BRAND_INFO.contact.linkedin}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-orange-500 hover:border-orange-500 text-xs font-semibold transition-all shadow-xs"
          >
            <Linkedin className="w-4 h-4 text-blue-500" />
            <span>LinkedIn</span>
          </a>
          <a
            href={BRAND_INFO.contact.facebook}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-orange-500 hover:border-orange-500 text-xs font-semibold transition-all shadow-xs"
          >
            <Facebook className="w-4 h-4 text-indigo-500" />
            <span>Facebook</span>
          </a>
          <a
            href={`https://wa.me/919876543210`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-orange-500 hover:border-orange-500 text-xs font-semibold transition-all shadow-xs"
          >
            <MessageSquare className="w-4 h-4 text-emerald-500" />
            <span>WhatsApp Community</span>
          </a>
        </div>
      </div>

      {/* Visual Social Wall Feed Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {SOCIAL_WALL_ITEMS.map((item) => (
          <div
            key={item.id}
            className="group relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-lg hover:shadow-2xl hover:border-orange-500/40 transition-all duration-300 hover:-translate-y-1"
          >
            {/* Visual Media with Scrim */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-950">
              <img
                src={item.image}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold">
                {item.platform === 'Instagram' && <Instagram className="w-3 h-3 text-pink-400" />}
                {item.platform === 'YouTube' && <Youtube className="w-3 h-3 text-red-400" />}
                {item.platform === 'LinkedIn' && <Linkedin className="w-3 h-3 text-blue-400" />}
                <span>{item.platform}</span>
              </div>
              <div className="absolute top-3 right-3 flex items-center gap-1 text-[11px] text-white/90">
                <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                <span>{item.likes}</span>
              </div>
            </div>

            {/* Post Content */}
            <div className="p-5">
              <span className="text-[10px] font-mono text-orange-600 dark:text-orange-400 font-bold">
                {item.tag}
              </span>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mt-1 group-hover:text-orange-500 transition-colors">
                {item.title}
              </h4>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {item.caption}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Official Feed</span>
                <span className="text-orange-500 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  <span>View</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
