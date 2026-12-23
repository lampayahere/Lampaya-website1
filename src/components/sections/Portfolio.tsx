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
    <section id="portfolio" className="py-12 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#E4DFD2] dark:border-[#26282E]">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DC6D10] dark:text-[#F6B042] mb-2">
            Creative Showcase
          </p>
          <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#0E0F11] dark:text-[#F5F2EA] font-display text-balance">
            Less talk.{' '}
            <span className="text-[#DC6D10] dark:text-[#F6B042]">More creation.</span>
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#4A4842] dark:text-[#B6B2A8]">
            Real ideas. Creative execution. Memorable experiences.
          </p>
        </div>
      </div>

      {/* Interactive Category Filter Tabs (No default selection on load) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2.5 scrollbar-none mb-5">
        {CATEGORIES.map((cat) => {
          const isSelected = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(isSelected ? null : cat)}
              aria-pressed={isSelected}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 shrink-0 cursor-pointer border ${
                isSelected
                  ? 'bg-[#0E0F11] dark:bg-[#F6B042] text-white dark:text-[#0E0F11] border-[#0E0F11] dark:border-[#F6B042]'
                  : 'bg-[#FFFFFF] dark:bg-[#14161A] text-[#4A4842] dark:text-[#B6B2A8] border-[#E4DFD2] dark:border-[#26282E] hover:border-[#DC6D10] hover:text-[#DC6D10] dark:hover:text-[#F6B042]'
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
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#0E0F11] dark:bg-[#F5F2EA] text-white dark:text-[#0E0F11] shadow-lg hover:bg-[#DC6D10] dark:hover:bg-[#F6B042] active:scale-95 transition-all duration-200 absolute left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
        </button>

        <button
          type="button"
          onClick={() => scrollCarousel('right')}
          aria-label="Scroll portfolio right"
          className="flex items-center justify-center w-10 h-10 rounded-full bg-[#0E0F11] dark:bg-[#F5F2EA] text-white dark:text-[#0E0F11] shadow-lg hover:bg-[#DC6D10] dark:hover:bg-[#F6B042] active:scale-95 transition-all duration-200 absolute right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-20 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 stroke-[2.2]" />
        </button>

        <div
          ref={carouselRef}
          className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-2"
        >
        {filteredProjects.map((project, idx) => {
          const cardAccent =
            idx % 3 === 1
              ? 'bg-[#DCD0FA]/28 dark:bg-[#14161A] border-[#C6B4F4]/70 dark:border-[#26282E]'
              : idx % 3 === 2
                ? 'bg-[#F6B042]/18 dark:bg-[#14161A] border-[#F6B042]/50 dark:border-[#26282E]'
                : 'bg-white dark:bg-[#14161A] border-[#E4DFD2] dark:border-[#26282E]';
          return (
          <div
            key={project.id}
            onClick={() => setSelectedProject(project)}
            className={`group relative flex-none w-[280px] sm:w-[330px] snap-start rounded-[24px] border overflow-hidden hover:border-[#DC6D10] dark:hover:border-[#F6B042] transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between ${cardAccent}`}
          >
            {/* Project Image Viewport */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E0F11]">
              <img
                src={project.image}
                alt={project.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F11]/75 via-[#0E0F11]/15 to-transparent" />
              <div className="absolute bottom-3 left-3">
                <span className="text-[11px] font-medium text-white/95 tracking-wide">
                  {project.category}
                </span>
              </div>
            </div>

            {/* Project Card Content */}
            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#0E0F11] dark:text-[#F5F2EA] group-hover:text-[#DC6D10] dark:group-hover:text-[#F6B042] transition-colors font-display line-clamp-1">
                  {project.title}
                </h3>
                <p className="mt-1 text-xs text-[#4A4842] dark:text-[#B6B2A8] line-clamp-2 leading-relaxed">
                  {project.shortDescription}
                </p>
              </div>

              {/* View Project Button */}
              <div className="mt-3.5 pt-2.5 border-t border-[#0E0F11]/8 dark:border-white/10 flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#0E0F11] dark:text-[#F5F2EA] uppercase tracking-wider flex items-center gap-1.5 group-hover:text-[#DC6D10] dark:group-hover:text-[#F6B042] transition-colors">
                  <span>View Project</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
                <span className="text-[11px] font-mono text-[#4A4842]/70 dark:text-[#B6B2A8]/70">Case Study ↗</span>
              </div>
            </div>
          </div>
          );
        })}
        </div>
      </div>

      {/* CMS-Ready Architecture Notice */}
      <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-2xl bg-[#EFECE3] dark:bg-[#14161A] border border-[#E4DFD2] dark:border-[#26282E] text-xs text-[#4A4842] dark:text-[#B6B2A8]">
        <div className="flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-[#DC6D10] dark:text-[#F6B042] shrink-0" />
          <span>CMS-Ready Architecture: Real client projects and live campaign reels can be synced seamlessly.</span>
        </div>
        <button
          onClick={onOpenBooking}
          className="text-[#DC6D10] dark:text-[#F6B042] font-semibold hover:underline shrink-0 text-left cursor-pointer"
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
