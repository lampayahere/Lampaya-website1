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
    const scrollAmount = 354;
    carouselRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section id="portfolio" className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-5 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[11px] font-semibold uppercase tracking-wider mb-2.5">
            <Sparkles className="w-3 h-3" />
            <span>Creative Showcase</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white font-display">
            LESS TALK. <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">MORE CREATION.</span>
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Real ideas. Creative execution. Memorable experiences.
          </p>
        </div>
      </div>

      {/* Interactive Category Filter Tabs (No default selection on load) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2.5 scrollbar-none mb-4">
        {CATEGORIES.map((cat) => {
          const isSelected = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(isSelected ? null : cat)}
              aria-pressed={isSelected}
              className={`px-3.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer border ${
                isSelected
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm'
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
          className="flex items-center justify-center w-10 h-10 rounded-full bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 shadow-lg hover:bg-orange-500 hover:text-white hover:border-orange-500 hover:scale-105 active:scale-95 transition-all duration-200 absolute left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={() => scrollCarousel('right')}
          aria-label="Scroll portfolio right"
          className="flex items-center justify-center w-10 h-10 rounded-full bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 shadow-lg hover:bg-orange-500 hover:text-white hover:border-orange-500 hover:scale-105 active:scale-95 transition-all duration-200 absolute right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>

        <div
          ref={carouselRef}
          className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-2"
        >
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            onClick={() => setSelectedProject(project)}
            className="group relative flex-none w-[280px] sm:w-[330px] snap-start rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-md hover:shadow-xl hover:border-orange-500/50 transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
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
              <div className="absolute top-3 left-3">
                <span className="px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold uppercase tracking-wider">
                  {project.category}
                </span>
              </div>
            </div>

            {/* Project Card Content */}
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors font-display line-clamp-1">
                  {project.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {project.shortDescription}
                </p>
              </div>

              {/* View Project Button */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5 group-hover:text-orange-500 transition-colors">
                  <span>View Project</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
                <span className="text-[11px] font-mono text-slate-400">Case Study ↗</span>
              </div>
            </div>
          </div>
        ))}
        </div>
      </div>

      {/* CMS-Ready Architecture Notice */}
      <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-orange-500 shrink-0" />
          <span>CMS-Ready Architecture: Real client projects and live campaign reels can be synced seamlessly.</span>
        </div>
        <button
          onClick={onOpenBooking}
          className="text-orange-600 dark:text-orange-400 font-bold hover:underline shrink-0 text-left cursor-pointer"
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
