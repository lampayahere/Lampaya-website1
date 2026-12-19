import React, { useState, useRef } from 'react';
import { PORTFOLIO_PROJECTS } from '../../data/lampayaData';
import { Project } from '../../types';
import { CaseStudyModal } from './CaseStudyModal';
import { ArrowLeft, ArrowRight, ExternalLink, Sparkles, Layers } from 'lucide-react';

interface PortfolioProps {
  onOpenBooking: () => void;
}

const CATEGORIES = [
  'All',
  'Customized Products',
  'Website',
  'Branding',
  'Event Management',
  'Social Media',
  'Video Production',
  'Brand Collaborations',
];

export const Portfolio: React.FC<PortfolioProps> = ({ onOpenBooking }) => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const filteredProjects = !activeCategory || activeCategory === 'All'
    ? PORTFOLIO_PROJECTS
    : PORTFOLIO_PROJECTS.filter(p => p.category.toLowerCase().includes(activeCategory.toLowerCase()));

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const scrollAmount = 420;
    carouselRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section id="portfolio" className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-7 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Creative Showcase</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white font-display">
            LESS TALK. <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">MORE CREATION.</span>
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Real ideas. Creative execution. Memorable experiences.
          </p>
        </div>
      </div>

      {/* Interactive Category Filter Tabs (No default selection on load) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none mb-5">
        {CATEGORIES.map((cat) => {
          const isSelected = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(isSelected ? null : cat)}
              aria-pressed={isSelected}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer border ${
                isSelected
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-slate-800 hover:text-orange-600 dark:hover:text-orange-400 hover:border-orange-400/50 hover:bg-orange-500/5'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Horizontal Draggable Carousel with Side-Center Slide Arrows */}
      <div className="relative">
        <button
          type="button"
          onClick={() => scrollCarousel('left')}
          aria-label="Scroll portfolio left"
          className="flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white border-2 border-slate-300 dark:border-slate-600 shadow-xl hover:bg-orange-500 hover:text-white hover:border-orange-500 hover:scale-105 active:scale-95 transition-all duration-200 absolute left-2 sm:-left-5 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={() => scrollCarousel('right')}
          aria-label="Scroll portfolio right"
          className="flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white border-2 border-slate-300 dark:border-slate-600 shadow-xl hover:bg-orange-500 hover:text-white hover:border-orange-500 hover:scale-105 active:scale-95 transition-all duration-200 absolute right-2 sm:-right-5 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
        >
          <ArrowRight className="w-5 h-5 stroke-[2.5]" />
        </button>

        <div
          ref={carouselRef}
          className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-2"
        >
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            onClick={() => setSelectedProject(project)}
            className="group relative flex-none w-[320px] sm:w-[400px] snap-start rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xl hover:shadow-2xl hover:border-orange-500/50 transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between"
          >
            {/* Project Image Viewport */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
              <img
                src={project.image}
                alt={project.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold uppercase tracking-wider">
                  {project.category}
                </span>
              </div>
            </div>

            {/* Project Card Content */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors font-display line-clamp-1">
                  {project.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {project.shortDescription}
                </p>
              </div>

              {/* View Project Button */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 group-hover:text-orange-500 transition-colors">
                  <span>View Project</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-mono text-slate-400">Case Study ↗</span>
              </div>
            </div>
          </div>
        ))}
        </div>
      </div>

      {/* CMS-Ready Architecture Notice */}
      <div className="mt-8 flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-orange-500" />
          <span>CMS-Ready Architecture: Real client projects and live campaign reels can be synced seamlessly.</span>
        </div>
        <button
          onClick={onOpenBooking}
          className="text-orange-600 dark:text-orange-400 font-bold hover:underline"
        >
          Have a project to build? Let's talk →
        </button>
      </div>

      {/* Case Study Modal */}
      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onStartConsultation={onOpenBooking}
      />
    </section>
  );
};
