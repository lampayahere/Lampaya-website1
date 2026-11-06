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
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const filteredProjects = activeCategory === 'All'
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
    <section id="portfolio" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Creative Showcase</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white font-display">
            LESS TALK. <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">MORE CREATION.</span>
          </h2>
          <p className="mt-2 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Real ideas. Creative execution. Memorable experiences.
          </p>
        </div>

        {/* Carousel Navigation Arrows */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => scrollCarousel('left')}
            className="p-3 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-colors shadow-xs"
            aria-label="Scroll portfolio left"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => scrollCarousel('right')}
            className="p-3 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-colors shadow-xs"
            aria-label="Scroll portfolio right"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Interactive Category Filter Tabs (Compliant with Section 1.A of frontend-design) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-8">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer ${
              activeCategory === cat
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Horizontal Draggable Carousel */}
      <div
        ref={carouselRef}
        className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0"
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
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors font-display line-clamp-1">
                  {project.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {project.shortDescription}
                </p>
              </div>

              {/* View Project Button */}
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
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
