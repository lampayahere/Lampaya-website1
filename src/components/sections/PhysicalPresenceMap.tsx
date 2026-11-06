import React, { useState } from 'react';
import { UP_LOCATIONS } from '../../data/lampayaData';
import { CityHub } from '../../types';
import { MapPin, Sparkles, Clock, CheckCircle2, ArrowRight, ShieldCheck, Truck } from 'lucide-react';

interface PhysicalPresenceMapProps {
  onSelectCityForBooking: (cityName: string) => void;
}

export const PhysicalPresenceMap: React.FC<PhysicalPresenceMapProps> = ({ onSelectCityForBooking }) => {
  const [selectedCity, setSelectedCity] = useState<CityHub>(UP_LOCATIONS[0]);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);

  return (
    <section id="presence" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-4">
          <MapPin className="w-3.5 h-3.5" />
          <span>Regional Network · Pan-India Delivery</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
          LOCAL ROOTS. <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">BIGGER VISION.</span>
        </h2>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          Creativity has no boundaries, but our work has a home.
        </p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          We build digital brands across every corner of India, backed by physical merchandise workshops and on-ground brand activation units stationed in three key hubs of Uttar Pradesh.
        </p>
      </div>

      {/* Main Interactive Map & Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column: Interactive Map Visualization (7 cols) */}
        <div className="lg:col-span-7 relative bg-white dark:bg-slate-900/60 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden">
          {/* Subtle background grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] opacity-70 pointer-events-none" />

          {/* Map Top Badge */}
          <div className="flex items-center justify-between mb-4 relative z-10">
            <span className="text-xs font-bold tracking-widest text-slate-500 uppercase">
              UTTAR PRADESH CREATIVE CORRIDOR
            </span>
            <div className="flex items-center gap-2 text-xs text-orange-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping" />
              <span>3 Active Hubs</span>
            </div>
          </div>

          {/* SVG Map of Uttar Pradesh with Precision City Coordinates */}
          <div className="relative aspect-[4/3] w-full max-w-2xl mx-auto flex items-center justify-center">
            <svg
              viewBox="0 0 800 600"
              className="w-full h-full filter drop-shadow-md select-none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="upGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffeedd" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#fed7aa" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#fff7ed" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="upGradientDark" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1e293b" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#334155" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
                </linearGradient>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="8" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Stylized State Boundary Shape of Uttar Pradesh */}
              <path
                d="M 170 120 
                   Q 220 80 300 130 
                   Q 390 110 460 170 
                   Q 540 180 620 230 
                   Q 720 290 740 370 
                   Q 730 430 670 470 
                   Q 590 510 520 520 
                   Q 430 500 370 480 
                   Q 290 530 220 460 
                   Q 150 430 140 360 
                   Q 120 280 140 210 
                   Z"
                className="fill-[url(#upGradient)] dark:fill-[url(#upGradientDark)] stroke-orange-400/60 dark:stroke-orange-500/40 stroke-2 transition-all duration-500"
              />

              {/* Connecting Tri-City Creative Light Corridor Beams */}
              {/* Lucknow (400, 276) to Prayagraj (520, 408) */}
              <line
                x1="400"
                y1="276"
                x2="520"
                y2="408"
                stroke="#f97316"
                strokeWidth="2.5"
                strokeDasharray="6 4"
                className="opacity-70 animate-pulse"
              />
              {/* Prayagraj (520, 408) to Varanasi (624, 432) */}
              <line
                x1="520"
                y1="408"
                x2="624"
                y2="432"
                stroke="#f97316"
                strokeWidth="2.5"
                strokeDasharray="6 4"
                className="opacity-70 animate-pulse"
              />
              {/* Lucknow (400, 276) to Varanasi (624, 432) */}
              <line
                x1="400"
                y1="276"
                x2="624"
                y2="432"
                stroke="#ea580c"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                className="opacity-40"
              />

              {/* Other prominent UP geographic region reference guides */}
              <text x="230" y="220" className="fill-slate-400/50 text-[13px] font-semibold tracking-wider">WESTERN UP</text>
              <text x="360" y="160" className="fill-slate-400/50 text-[13px] font-semibold tracking-wider">ROHILKHAND</text>
              <text x="410" y="340" className="fill-slate-400/50 text-[13px] font-semibold tracking-wider">AWADH</text>
              <text x="590" y="320" className="fill-slate-400/50 text-[13px] font-semibold tracking-wider">PURVANCHAL</text>
              <text x="280" y="470" className="fill-slate-400/50 text-[13px] font-semibold tracking-wider">BUNDELKHAND</text>

              {/* Interactive City Nodes */}
              {UP_LOCATIONS.map((city) => {
                const isSelected = selectedCity.id === city.id;
                const isHovered = hoveredCity === city.id;
                // SVG coordinates mapped from percentage
                const cx = (city.coordinates.x / 100) * 800;
                const cy = (city.coordinates.y / 100) * 600;

                return (
                  <g
                    key={city.id}
                    className="cursor-pointer group"
                    onClick={() => setSelectedCity(city)}
                    onMouseEnter={() => setHoveredCity(city.id)}
                    onMouseLeave={() => setHoveredCity(null)}
                  >
                    {/* Pulsing beacon waves */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 32 : 22}
                      className={`fill-orange-500/20 transition-all duration-300 ${isSelected ? 'animate-ping' : 'opacity-40'}`}
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 20 : 14}
                      className="fill-orange-500/30 transition-all duration-300"
                    />
                    {/* Inner solid pin */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSelected ? 10 : 7}
                      className={`transition-all duration-300 ${isSelected ? 'fill-orange-600 stroke-white stroke-3 shadow-lg' : 'fill-orange-500 stroke-white stroke-2'}`}
                    />

                    {/* Label Callout */}
                    <g transform={`translate(${cx}, ${cy - 24})`}>
                      <rect
                        x="-52"
                        y="-16"
                        width="104"
                        height="26"
                        rx="13"
                        className={`transition-all duration-200 ${
                          isSelected
                            ? 'fill-orange-600 stroke-orange-400'
                            : isHovered
                            ? 'fill-slate-900 stroke-slate-700'
                            : 'fill-white/95 dark:fill-slate-800/95 stroke-slate-200 dark:stroke-slate-700'
                        }`}
                        strokeWidth="1.5"
                      />
                      <text
                        x="0"
                        y="2"
                        textAnchor="middle"
                        className={`text-[11px] font-bold tracking-wide ${
                          isSelected || isHovered ? 'fill-white' : 'fill-slate-800 dark:fill-slate-200'
                        }`}
                      >
                        {city.name.toUpperCase()}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Quick Click City Selector Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 relative z-10">
            {UP_LOCATIONS.map((city) => (
              <button
                key={city.id}
                onClick={() => setSelectedCity(city)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-2 ${
                  selectedCity.id === city.id
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20 ring-2 ring-orange-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${selectedCity.id === city.id ? 'bg-white' : 'bg-orange-500'}`} />
                <span>{city.name}</span>
                <span className="text-[10px] opacity-75 hidden sm:inline">({city.hindiName})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Selected City Hub Dossier (5 cols) */}
        <div className="lg:col-span-5 flex flex-col h-full justify-between bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-orange-600 dark:text-orange-400">
                  {selectedCity.role}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {selectedCity.name} <span className="text-lg font-normal text-slate-400">({selectedCity.hindiName})</span>
                </h3>
              </div>
              <div className="p-3 rounded-2xl bg-orange-500/10 text-orange-600">
                <MapPin className="w-6 h-6" />
              </div>
            </div>

            {/* Hub description */}
            <p className="mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedCity.description}
            </p>

            {/* Team Availability Badge */}
            <div className="mt-6 p-4 rounded-2xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/20">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-orange-700 dark:text-orange-300">
                <Clock className="w-4 h-4 text-orange-500 shrink-0" />
                <span>{selectedCity.teamAvailability}</span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{selectedCity.deliveryNotice}</span>
              </div>
            </div>

            {/* Featured Capabilities in this Hub */}
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Local Production &amp; On-Ground Focus:
              </h4>
              <ul className="space-y-2">
                {selectedCity.featuredCapabilities.map((cap, i) => (
                  <li key={i} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Area */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <button
              onClick={() => onSelectCityForBooking(selectedCity.name)}
              className="w-full py-3.5 px-6 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25"
            >
              <span>Book Consultation in {selectedCity.name}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Available for physical &amp; virtual discovery sessions</span>
            </div>
          </div>
        </div>
      </div>

      {/* Pan-India Trust Banner */}
      <div className="mt-12 p-6 rounded-2xl bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-transparent border border-orange-500/20 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Operating All Over India (Pan-India Coverage)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Need web experiences, national branding, or customized products delivered to Delhi, Mumbai, Bengaluru, or beyond? We ship and deploy nationwide.
            </p>
          </div>
        </div>
        <a
          href="#booking"
          className="shrink-0 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          Enquire for Any State
        </a>
      </div>
    </section>
  );
};
