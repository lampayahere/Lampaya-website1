import React from 'react';
import { Project } from '../../types';
import { X, CheckCircle2, ArrowRight } from 'lucide-react';
import { ModalBackdrop } from '../common/ModalBackdrop';

interface CaseStudyModalProps {
  project: Project | null;
  onClose: () => void;
  onStartConsultation: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  project,
  onClose,
  onStartConsultation,
}) => {
  if (!project) return null;

  return (
    <ModalBackdrop
      isOpen={Boolean(project)}
      onClose={onClose}
      zIndexClass="z-[80]"
      className="p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      ariaLabel={project.title}
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto overscroll-contain cursor-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/80 backdrop-blur-md transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Image Container */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
          <img
            src={project.image}
            alt={project.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <span className="inline-block px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-bold uppercase tracking-wider mb-2">
              {project.category}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-display">
              {project.title}
            </h2>
            {project.client && (
              <p className="text-slate-300 text-sm mt-1">Initiative: {project.client}</p>
            )}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-10 space-y-8">
          {/* Key Metrics Strip if available */}
          {project.metrics && project.metrics.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-5 rounded-2xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/20">
              {project.metrics.map((metric, idx) => (
                <div key={idx}>
                  <div className="text-2xl sm:text-3xl font-black text-orange-600 dark:text-orange-400 font-display">
                    {metric.value}
                  </div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Detailed Narrative */}
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display mb-3">
              Project Architecture &amp; Execution
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed">
              {project.fullDescription}
            </p>
          </div>

          {/* Deliverables Breakdown */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
              Scope &amp; Deliverables
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.deliverables.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80"
                >
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Footer */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ready to create an extraordinary experience for your brand?
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                onStartConsultation();
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2"
            >
              <span>Build A Similar Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </ModalBackdrop>
  );
};
