import React, { useState } from 'react';
import { PHYSICAL_HUBS, PAN_INDIA_NODES, PAN_INDIA_HIGHLIGHTS, BRAND_INFO } from '../../data/lampayaData';
import { INDIA_STATES } from '../../data/indiaMapData';
import { PhysicalHub, PanIndiaNode } from '../../types';
import { 
  MapPin, Sparkles, Clock, CheckCircle2, ArrowRight, 
  ShieldCheck, Truck, Globe, Compass, Radio, Layers, ZoomIn
} from 'lucide-react';

interface PhysicalPresenceMapProps {
  onSelectCityForBooking: (cityName: string) => void;
}

export const PhysicalPresenceMap: React.FC<PhysicalPresenceMapProps> = ({ onSelectCityForBooking }) => {
  const [selectedHub, setSelectedHub] = useState<PhysicalHub | null>(null);
  const [activePanIndiaNode, setActivePanIndiaNode] = useState<PanIndiaNode | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoveredStateName, setHoveredStateName] = useState<string | null>(null);
  const [viewFilter, setViewFilter] = useState<'all' | 'hubs' | 'pan-india' | null>(null);

  const effectiveView = viewFilter ?? 'all';

  // Operational core anchor in Uttar Pradesh
  const upCoreX = 490;
  const upCoreY = 420;

  return (
    <section id="presence" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* 1. Main Pan-India Positioning Header */}
      <div className="text-center max-w-4xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-4 border border-orange-500/20">
          <Globe className="w-3.5 h-3.5" />
          <span>Pan-India Presence · Nationwide Collaboration</span>
        </div>

        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white font-display">
          ONE NATION. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
            ENDLESS POSSIBILITIES.
          </span>
        </h2>

        <p className="mt-3 text-base sm:text-lg font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wide">
          {BRAND_INFO.panIndiaSubhead}
        </p>

        <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl mx-auto">
          {BRAND_INFO.panIndiaDescription}
        </p>

        {/* Pan-India Highlights Badges */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {PAN_INDIA_HIGHLIGHTS.map((highlight, idx) => (
            <div
              key={idx}
              className="px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-xs flex items-center gap-1.5 hover:border-orange-500/40 transition-colors"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
              <span>{highlight}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Interactive Geographically Accurate Map of India with Animated Light Trails & Beacons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
        {/* Left Column: Interactive India Map Visual (7 cols) */}
        <div className="lg:col-span-7 relative bg-gradient-to-b from-white to-orange-50/20 dark:from-slate-900 dark:to-slate-950 rounded-3xl p-4 sm:p-7 border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden">
          {/* Subtle background tech grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_70%,transparent_100%)] opacity-70 pointer-events-none" />

          {/* Top Map Status Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 relative z-10 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              <Compass className="w-4 h-4 text-orange-500" />
              <span>Geographically Accurate Map of India</span>
            </div>
            
            {/* View filter toggles (neutral until clicked) */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setViewFilter(prev => prev === 'all' ? null : 'all')}
                aria-pressed={viewFilter === 'all'}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  viewFilter === 'all'
                    ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
                }`}
              >
                All (Hubs &amp; Reach)
              </button>
              <button
                type="button"
                onClick={() => setViewFilter(prev => prev === 'hubs' ? null : 'hubs')}
                aria-pressed={viewFilter === 'hubs'}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  viewFilter === 'hubs'
                    ? 'bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
                }`}
              >
                UP Hubs (3)
              </button>
              <button
                type="button"
                onClick={() => setViewFilter(prev => prev === 'pan-india' ? null : 'pan-india')}
                aria-pressed={viewFilter === 'pan-india'}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  viewFilter === 'pan-india'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
                }`}
              >
                Pan-India (12)
              </button>
            </div>
          </div>

          {/* Hover state badge / indicator */}
          <div className="h-6 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1 mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Layers className="w-3.5 h-3.5 text-orange-500" />
              {hoveredStateName ? (
                <span className="text-slate-800 dark:text-slate-200 font-bold">
                  {hoveredStateName} {hoveredStateName === 'Uttar Pradesh' && '★ [Physical Hub Core: Varanasi · Lucknow · Prayagraj]'}
                </span>
              ) : (
                <span>Hover over any state or click cities to explore collaborations</span>
              )}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400">
              <ZoomIn className="w-3 h-3 text-slate-400" /> 36 States &amp; UTs
            </span>
          </div>

          {/* Authentic SVG Map of India (viewBox 0 0 1000 1000) */}
          <div className="relative aspect-[1/1] w-full max-w-[560px] mx-auto flex items-center justify-center">
            <svg
              viewBox="0 0 1000 1000"
              className="w-full h-full filter drop-shadow-lg select-none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {/* State gradients */}
                <linearGradient id="upStateGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#fb923c" stopOpacity="0.30" />
                  <stop offset="100%" stopColor="#ea580c" stopOpacity="0.40" />
                </linearGradient>
                <linearGradient id="otherStateGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fff7ed" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#ffedd5" stopOpacity="0.4" />
                </linearGradient>
                <linearGradient id="otherStateGradDark" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1e293b" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0.75" />
                </linearGradient>

                <filter id="hubGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="8" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* 1. All 36 Geographically Authentic States & UTs */}
              <g className="transition-all duration-300">
                {INDIA_STATES.map((state) => {
                  const isUP = state.id === 'INUP';
                  const isHovered = hoveredStateName === state.name;

                  return (
                    <path
                      key={state.id}
                      d={state.d}
                      onMouseEnter={() => setHoveredStateName(state.name)}
                      onMouseLeave={() => setHoveredStateName(null)}
                      className={`transition-all duration-200 cursor-pointer ${
                        isUP
                          ? 'fill-[url(#upStateGrad)] stroke-orange-500 stroke-[2] drop-shadow-md'
                          : isHovered
                          ? 'fill-orange-200/70 dark:fill-slate-700/90 stroke-orange-400 stroke-[1.5]'
                          : 'fill-[url(#otherStateGrad)] dark:fill-[url(#otherStateGradDark)] stroke-slate-300/80 dark:stroke-slate-700/70 stroke-[0.8] hover:fill-orange-100/80 dark:hover:fill-slate-800'
                      }`}
                    />
                  );
                })}
              </g>

              {/* 2. UP Hub Triangle Interconnect (Varanasi, Lucknow, Prayagraj) */}
              {(effectiveView === 'all' || effectiveView === 'hubs') && (
                <g className="opacity-70">
                  <path
                    d="M 442 382 L 504 436 L 552 448 Z"
                    fill="rgba(249, 115, 22, 0.12)"
                    stroke="#ea580c"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    className="animate-pulse"
                  />
                </g>
              )}

              {/* 3. Animated Connecting Light Trails (Radiating from UP Operational Core to all 12 Pan-India Metros) */}
              {(effectiveView === 'all' || effectiveView === 'pan-india') &&
                PAN_INDIA_NODES.map((node, i) => {
                  const isSelected = activePanIndiaNode?.id === node.id;
                  return (
                    <g key={`trail-${node.id}`}>
                      <line
                        x1={upCoreX}
                        y1={upCoreY}
                        x2={node.coordinates.x}
                        y2={node.coordinates.y}
                        stroke={isSelected ? '#3b82f6' : '#f97316'}
                        strokeWidth={isSelected ? '2' : '1.2'}
                        strokeDasharray={isSelected ? '6 4' : '3 5'}
                        className={`transition-all duration-300 ${
                          isSelected ? 'opacity-90' : 'opacity-40 hover:opacity-80'
                        }`}
                        style={{ animation: `dashAnimation 3s linear infinite ${i * 0.2}s` }}
                      />
                    </g>
                  );
                })}

              {/* 4. Pan-India Collaboration Nodes (Metros & Regional Tech/Creative Hubs) */}
              {(effectiveView === 'all' || effectiveView === 'pan-india') &&
                PAN_INDIA_NODES.map((node) => {
                  const nx = node.coordinates.x;
                  const ny = node.coordinates.y;
                  const isHovered = hoveredNodeId === node.id;
                  const isSelected = activePanIndiaNode?.id === node.id;

                  return (
                    <g
                      key={`node-${node.id}`}
                      className="cursor-pointer group"
                      onClick={() => setActivePanIndiaNode(node)}
                      onMouseEnter={() => {
                        setHoveredNodeId(node.id);
                        setHoveredStateName(`${node.city} (${node.state})`);
                      }}
                      onMouseLeave={() => {
                        setHoveredNodeId(null);
                        setHoveredStateName(null);
                      }}
                    >
                      {/* Pulse target ring */}
                      <circle
                        cx={nx}
                        cy={ny}
                        r={isSelected ? 16 : isHovered ? 12 : 8}
                        className={`transition-all duration-300 ${
                          isSelected
                            ? 'fill-blue-500/25 stroke-blue-500 stroke-[1.5]'
                            : 'fill-blue-500/15 group-hover:fill-blue-500/30'
                        }`}
                      />
                      {/* Center pin */}
                      <circle
                        cx={nx}
                        cy={ny}
                        r={isSelected ? 6 : 4}
                        className={`transition-all duration-200 ${
                          isSelected
                            ? 'fill-blue-600 stroke-white stroke-2 shadow-lg'
                            : 'fill-blue-500 stroke-white/80 stroke-1'
                        }`}
                      />
                      {/* City label with background tag for supreme contrast */}
                      <g transform={`translate(${nx}, ${ny - 12})`}>
                        <rect
                          x="-32"
                          y="-11"
                          width="64"
                          height="14"
                          rx="4"
                          className={
                            isSelected
                              ? 'fill-blue-600'
                              : isHovered
                              ? 'fill-slate-900/90'
                              : 'fill-white/90 dark:fill-slate-900/90 stroke stroke-slate-200 dark:stroke-slate-700'
                          }
                        />
                        <text
                          x="0"
                          y="-1"
                          textAnchor="middle"
                          className={`text-[9px] font-bold tracking-tight select-none ${
                            isSelected || isHovered
                              ? 'fill-white'
                              : 'fill-slate-700 dark:fill-slate-200'
                          }`}
                        >
                          {node.city}
                        </text>
                      </g>
                    </g>
                  );
                })}

              {/* 5. The 3 Physical Operational Hubs in Uttar Pradesh (Varanasi, Lucknow, Prayagraj) */}
              {(effectiveView === 'all' || effectiveView === 'hubs') &&
                PHYSICAL_HUBS.map((hub) => {
                  const hx = hub.coordinates.x;
                  const hy = hub.coordinates.y;
                  const isSelected = selectedHub?.id === hub.id;

                  return (
                    <g
                      key={`hub-${hub.id}`}
                      className="cursor-pointer group"
                      onClick={() => {
                        setSelectedHub(hub);
                        setActivePanIndiaNode(null);
                      }}
                      onMouseEnter={() => setHoveredStateName(`Uttar Pradesh · ${hub.name} Hub`)}
                      onMouseLeave={() => setHoveredStateName(null)}
                    >
                      {/* Outer Glowing Waves */}
                      <circle
                        cx={hx}
                        cy={hy}
                        r={isSelected ? 32 : 22}
                        className="fill-orange-500/20 animate-ping"
                      />
                      <circle
                        cx={hx}
                        cy={hy}
                        r={isSelected ? 20 : 14}
                        className="fill-orange-500/35"
                      />
                      {/* Core Hub Marker */}
                      <circle
                        cx={hx}
                        cy={hy}
                        r={isSelected ? 9 : 7}
                        className="fill-orange-600 stroke-white stroke-2 shadow-xl"
                      />
                      {/* Prominent Label Callout */}
                      <g transform={`translate(${hx}, ${hy - 22})`}>
                        <rect
                          x="-48"
                          y="-15"
                          width="96"
                          height="22"
                          rx="11"
                          className={isSelected ? 'fill-orange-600 shadow-md' : 'fill-slate-900 shadow-sm'}
                        />
                        <text
                          x="0"
                          y="1"
                          textAnchor="middle"
                          className="text-[10px] font-black fill-white tracking-wider select-none"
                        >
                          {hub.name.toUpperCase()} ★
                        </text>
                      </g>
                    </g>
                  );
                })}
            </svg>
          </div>

          {/* Bottom legend with clear operational distinction */}
          <div className="mt-4 p-3.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 font-bold text-orange-600 dark:text-orange-400">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-xs shadow-orange-500" />
                <span>★ 3 Physical Hubs (Varanasi · Lucknow · Prayagraj)</span>
              </span>
              <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-semibold">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span>● Pan-India Active Digital &amp; Creative Reach</span>
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              Active across all 28 States &amp; 8 UTs
            </span>
          </div>
        </div>

        {/* Right Column: Active Pan-India Node / Hub Details (5 cols) */}
        <div className="lg:col-span-5 flex flex-col h-full justify-between bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xl">
          <div>
            {/* Header Badge */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-orange-600 dark:text-orange-400">
                  {selectedHub
                    ? 'Physical Operational Hub'
                    : activePanIndiaNode
                    ? 'Pan-India Collaboration Node'
                    : 'Pan-India Collaboration Model'}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {selectedHub
                    ? selectedHub.name
                    : activePanIndiaNode
                    ? activePanIndiaNode.city
                    : 'Explore Our Reach Across India'}
                </h3>
                <span className="text-xs text-slate-500">
                  {selectedHub
                    ? `${selectedHub.role} · Uttar Pradesh`
                    : activePanIndiaNode
                    ? `${activePanIndiaNode.state} · ${activePanIndiaNode.zone} Zone`
                    : 'Click any hub or city beacon on the map to inspect details'}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-orange-500/10 text-orange-600">
                <Globe className="w-6 h-6" />
              </div>
            </div>

            {/* Description */}
            <div className="mt-5 space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {selectedHub ? 'Hub Capabilities:' : 'Client Collaboration Scope:'}
                </span>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 font-semibold">
                  {selectedHub
                    ? selectedHub.description
                    : activePanIndiaNode
                    ? activePanIndiaNode.highlight
                    : 'Full-scale brand building, 3D digital experiences, merchandise & event activation across all 28 States & 8 UTs.'}
                </p>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  How We Partner With You Across India:
                </h4>
                <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span><strong>Remote Creative Consultations:</strong> High-bandwidth discovery &amp; strategy video sessions.</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span><strong>3D Digital &amp; Web Development:</strong> Deployed on cloud architectures accessible anywhere.</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span><strong>Nationwide Merchandise Shipping:</strong> Custom bottles &amp; luxury kits shipped directly to your doorstep.</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span><strong>Cross-City Brand Activations:</strong> Strategic on-ground event planning &amp; creative stage production.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Trigger */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <button
              onClick={() => onSelectCityForBooking(selectedHub?.name || activePanIndiaNode?.city || 'Pan-India')}
              className="w-full py-3.5 px-6 rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 cursor-pointer"
            >
              <span>Consult from {selectedHub ? selectedHub.name : activePanIndiaNode ? activePanIndiaNode.city : 'Your City'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Available for businesses, startups &amp; brands across India</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Sub-section: "OUR ROOTS. OUR REACH." (Physical Operational Hubs) */}
      <div className="mt-20 pt-16 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-3">
            <Radio className="w-3.5 h-3.5" />
            <span>Operational Footprint</span>
          </div>
          <h3 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-display">
            OUR ROOTS. <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">OUR REACH.</span>
          </h3>
          <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            With our physical operational presence in Varanasi, Lucknow and Prayagraj, we maintain strong local connections while extending our creative services to businesses across India.
          </p>
        </div>

        {/* 3 Physical Hub Cards Grid (Unselected on load, subtle hover, orange ring when clicked) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PHYSICAL_HUBS.map((hub) => {
            const isHubSelected = selectedHub?.id === hub.id;
            return (
            <div
              key={hub.id}
              onClick={() => {
                setSelectedHub(hub);
                setActivePanIndiaNode(null);
              }}
              className={`p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border transition-all duration-300 flex flex-col justify-between cursor-pointer hover:-translate-y-1 ${
                isHubSelected
                  ? 'border-orange-500 shadow-xl shadow-orange-500/10 ring-1 ring-orange-500/40'
                  : 'border-slate-200/80 dark:border-slate-800 hover:border-orange-500/40 hover:shadow-xl'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 px-3 py-1 rounded-full bg-orange-500/10">
                    Physical Operational Hub
                  </span>
                  <MapPin className="w-5 h-5 text-orange-500" />
                </div>

                <h4 className="text-2xl font-black text-slate-900 dark:text-white font-display">
                  {hub.name} <span className="text-sm font-normal text-slate-400">({hub.hindiName})</span>
                </h4>
                <p className="text-xs font-bold text-slate-500 mt-1">{hub.role}</p>

                <p className="mt-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {hub.description}
                </p>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-orange-700 dark:text-orange-300 font-medium">
                    <Clock className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    <span>{hub.teamAvailability}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{hub.deliveryNotice}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectCityForBooking(hub.name);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-orange-500 hover:text-white text-slate-800 dark:text-slate-200 text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Connect with {hub.name} Team</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            );
          })}
        </div>

        {/* Clear Distinction Summary Card */}
        <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent border border-orange-500/20 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-slate-500">
                The Distinction
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                PHYSICAL PRESENCE: <span className="text-orange-600">Varanasi | Lucknow | Prayagraj</span> · SERVICE REACH: <span className="text-orange-600">Across India</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectCityForBooking('Pan-India')}
            className="shrink-0 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold uppercase tracking-wider hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white transition-colors"
          >
            Start Nationwide Collaboration
          </button>
        </div>
      </div>
    </section>
  );
};
