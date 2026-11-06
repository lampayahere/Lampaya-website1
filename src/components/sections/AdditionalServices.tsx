import React from 'react';
import { ADDITIONAL_SERVICES } from '../../data/lampayaData';
import { 
  Share2, Video, Scissors, Smartphone, TrendingUp, 
  BookOpen, Megaphone, Camera, Package, Compass, 
  ArrowRight, Sparkles 
} from 'lucide-react';

interface AdditionalServicesProps {
  onSelectService: (serviceName: string) => void;
}

export const AdditionalServices: React.FC<AdditionalServicesProps> = ({ onSelectService }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Share2': return <Share2 className="w-5 h-5" />;
      case 'Video': return <Video className="w-5 h-5" />;
      case 'Scissors': return <Scissors className="w-5 h-5" />;
      case 'Smartphone': return <Smartphone className="w-5 h-5" />;
      case 'TrendingUp': return <TrendingUp className="w-5 h-5" />;
      case 'BookOpen': return <BookOpen className="w-5 h-5" />;
      case 'Megaphone': return <Megaphone className="w-5 h-5" />;
      case 'Camera': return <Camera className="w-5 h-5" />;
      case 'Package': return <Package className="w-5 h-5" />;
      case 'Compass': return <Compass className="w-5 h-5" />;
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-slate-800">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
            Comprehensive Growth Ecosystem
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white mt-2 font-display">
            MORE THINGS <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">WE DO.</span>
          </h2>
        </div>
        <p className="max-w-md text-sm text-slate-600 dark:text-slate-300">
          From viral short-form media to physical custom products and ROI-driven marketing funnels, we provide everything a growing brand requires.
        </p>
      </div>

      {/* Grid of 10 Interactive Creative Services */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {ADDITIONAL_SERVICES.map((service, index) => {
          const isOriginRoot = service.id === 'custom-merchandise';

          return (
            <div
              key={service.id}
              onClick={() => onSelectService(service.title)}
              className={`group relative p-6 rounded-2xl bg-white dark:bg-slate-900 border transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between ${
                isOriginRoot
                  ? 'border-orange-500/80 shadow-lg shadow-orange-500/10 ring-1 ring-orange-500/40'
                  : 'border-slate-200/80 dark:border-slate-800 hover:border-orange-500/40 hover:shadow-xl'
              }`}
            >
              <div>
                {/* Top Icon with 3D Float Effect */}
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 ${
                    isOriginRoot
                      ? 'bg-orange-500 text-white shadow-md shadow-orange-500/30'
                      : 'bg-orange-500/10 text-orange-600 dark:text-orange-400 group-hover:bg-orange-500 group-hover:text-white'
                  }`}>
                    {getIcon(service.iconName)}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                {/* Origin tag if custom bottles / merchandise */}
                {isOriginRoot && (
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-md mb-2">
                    Lampaya Origin Root
                  </span>
                )}

                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-orange-500 transition-colors leading-snug">
                  {service.title}
                </h3>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {service.description}
                </p>
              </div>

              {/* Tags / Action */}
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-400 truncate max-w-[130px]">
                  {service.category}
                </span>
                <span className="text-orange-500 text-xs font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
