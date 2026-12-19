import React, { useState } from 'react';
import {
  LAMPAYA_CONVERSATIONS,
  extractYouTubeVideoId,
  getConversationThumbnail,
} from '../../data/knowledgeHubData';
import { ConversationEpisode } from '../../types';
import { SITE_CONFIG } from '../../config/siteConfig';
import {
  Youtube,
  Play,
  Mic,
  ArrowUpRight,
  CheckCircle2,
  X,
} from 'lucide-react';

export const LampayaConversations: React.FC = () => {
  const [activeEpisode, setActiveEpisode] = useState<ConversationEpisode | null>(null);

  const hasEpisodes = LAMPAYA_CONVERSATIONS.length > 0;
  const activeVideoId = activeEpisode
    ? extractYouTubeVideoId(activeEpisode.youtubeUrl)
    : null;

  return (
    <section
      id="conversations"
      className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-slate-800"
    >
      {/* Clean LAMPAYA Conversations Card Banner with Official YouTube Channel CTA */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold uppercase tracking-wider mb-3 border border-red-500/20">
              <Mic className="w-3.5 h-3.5" />
              <span>Video Podcasts &amp; Dialogues</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white font-display">
              LAMPAYA{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
                CONVERSATIONS.
              </span>
            </h2>

            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Watch candid conversations, founder stories, and creative dialogues on the official LAMPAYA YouTube channel.
            </p>
          </div>

          <a
            href={SITE_CONFIG.social.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-red-600 dark:hover:bg-red-600 dark:hover:text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md self-start lg:self-auto shrink-0"
          >
            <Youtube className="w-4 h-4" />
            <span>Visit Official YouTube Channel</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Optional Episodes Grid (Renders only when individual YouTube episodes are added) */}
      {hasEpisodes && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
          {LAMPAYA_CONVERSATIONS.map((episode) => {
            const thumbSrc = getConversationThumbnail(episode);
            const hasSpecificVideo = Boolean(extractYouTubeVideoId(episode.youtubeUrl));

            return (
              <div
                key={episode.id}
                onClick={() => setActiveEpisode(episode)}
                className="group rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xl hover:shadow-2xl hover:border-orange-500/50 transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
                    <img
                      src={thumbSrc}
                      alt={`${episode.guestName} — ${episode.title}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                    <div className="absolute top-4 right-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-md">
                        <Youtube className="w-3 h-3" />
                        <span>{hasSpecificVideo ? 'YouTube Episode' : 'YouTube'}</span>
                      </span>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-white/90 dark:bg-slate-900/90 text-orange-600 flex items-center justify-center shadow-2xl group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white transition-all duration-300">
                        <Play className="w-6 h-6 fill-current ml-0.5" />
                      </div>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 space-y-4">
                    <div>
                      <p className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
                        {episode.guestName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {episode.guestDesignation}
                      </p>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors font-display leading-snug">
                      {episode.title}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {episode.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 group-hover:text-orange-500 transition-colors">
                    <Play className="w-3.5 h-3.5" />
                    <span>{hasSpecificVideo ? 'Watch Interview' : 'Explore Episode'}</span>
                  </span>
                  <span className="text-xs font-mono text-slate-400">YouTube ↗</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Episode Player Modal */}
      {activeEpisode && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setActiveEpisode(null)}
        >
          <div
            className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveEpisode(null)}
              aria-label="Close episode modal"
              className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/60 text-white hover:bg-orange-500 backdrop-blur-md transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-[16/9] w-full bg-slate-950">
              {activeVideoId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
                  title={activeEpisode.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <>
                  <img
                    src={getConversationThumbnail(activeEpisode)}
                    alt={activeEpisode.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="text-xl sm:text-3xl font-black text-white font-display">
                      {activeEpisode.title}
                    </h3>
                  </div>
                </>
              )}
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  {activeEpisode.guestName}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {activeEpisode.guestDesignation}
                </div>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeEpisode.shortDescription}
                </p>
              </div>

              {activeEpisode.highlights.length > 0 && (
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Key Discussion Themes
                  </h4>
                  <ul className="space-y-2">
                    {activeEpisode.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  LAMPAYA Conversations · Streaming on YouTube
                </span>
                <a
                  href={activeEpisode.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                  <Youtube className="w-4 h-4" />
                  <span>Open on YouTube</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
