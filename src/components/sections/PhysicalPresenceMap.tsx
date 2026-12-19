import React, { useEffect, useState } from 'react';
import {
  Globe,
  Building2,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Users,
  Navigation,
  X,
} from 'lucide-react';
import {
  PHYSICAL_HUBS,
  PAN_INDIA_NODES,
  PAN_INDIA_HIGHLIGHTS,
} from '../../data/lampayaData';
import { INDIA_STATES } from '../../data/indiaMapData';
import { PhysicalHub, PanIndiaNode } from '../../types';

interface PhysicalPresenceMapProps {
  onSelectCityForBooking?: (cityName: string) => void;
}

type ViewFilter = 'all' | 'hubs' | 'reach';

const UP_CORE_ANCHOR = { x: 475.6, y: 406.3 };

const NODE_LABEL_OFFSETS: Record<string, { x: number; y: number; anchor: 'start' | 'end' | 'middle' }> = {
  delhi: { x: -10, y: -2, anchor: 'end' },
  chandigarh: { x: 9, y: -4, anchor: 'start' },
  jaipur: { x: -10, y: 4, anchor: 'end' },
  ahmedabad: { x: -10, y: 4, anchor: 'end' },
  indore: { x: -10, y: 4, anchor: 'end' },
  mumbai: { x: -10, y: 3, anchor: 'end' },
  pune: { x: 9, y: 9, anchor: 'start' },
  hyderabad: { x: 10, y: 4, anchor: 'start' },
  bengaluru: { x: -10, y: 4, anchor: 'end' },
  chennai: { x: 10, y: 4, anchor: 'start' },
  kochi: { x: -10, y: 4, anchor: 'end' },
  kolkata: { x: 10, y: 5, anchor: 'start' },
};

export const PhysicalPresenceMap: React.FC<PhysicalPresenceMapProps> = ({
  onSelectCityForBooking,
}) => {
  const [viewFilter, setViewFilter] = useState<ViewFilter>('all');
  const [selectedHub, setSelectedHub] = useState<PhysicalHub | null>(null);
  const [selectedNode, setSelectedNode] = useState<PanIndiaNode | null>(null);
  const [hoveredState, setHoveredState] = useState<string | null>(null);

  const showHubs = viewFilter === 'all' || viewFilter === 'hubs';
  const showReach = viewFilter === 'all' || viewFilter === 'reach';

  const handleCloseDetails = () => {
    setSelectedHub(null);
    setSelectedNode(null);
  };

  useEffect(() => {
    if (!selectedHub && !selectedNode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseDetails();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedHub, selectedNode]);

  const handleSelectHub = (hub: PhysicalHub) => {
    setSelectedHub(hub);
    setSelectedNode(null);
  };

  const handleSelectNode = (node: PanIndiaNode) => {
    setSelectedNode(node);
    setSelectedHub(null);
  };

  const handleFilterChange = (nextFilter: ViewFilter) => {
    setViewFilter(nextFilter);
  };

  const buildArcPath = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    const lift = Math.min(58, dist * 0.18);
    const ctrlX = midX;
    const ctrlY = midY - lift;
    return `M ${from.x} ${from.y} Q ${ctrlX} ${ctrlY} ${to.x} ${to.y}`;
  };

  return (
    <section
      id="presence"
      className="py-12 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200/80 dark:border-slate-800"
    >
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[11px] font-bold uppercase tracking-wider border border-orange-500/20 mb-2.5">
          <Globe className="w-3 h-3" />
          <span>Pan-India Presence · Nationwide Collaboration</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white font-display leading-tight">
          ONE NATION. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
            ENDLESS POSSIBILITIES.
          </span>
        </h2>

        {/* Highlight Badges */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {PAN_INDIA_HIGHLIGHTS.map((highlight) => (
            <span
              key={highlight}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold tracking-wide text-slate-700 dark:text-slate-300 shadow-xs"
            >
              <Sparkles className="w-3 h-3 text-orange-500" />
              {highlight}
            </span>
          ))}
        </div>
      </div>

      {/* View Filter Toggles */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
        <button
          type="button"
          onClick={() => handleFilterChange('all')}
          className={`px-3.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
            viewFilter === 'all'
              ? 'bg-slate-900 dark:bg-orange-500 text-white border-slate-900 dark:border-orange-500 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-orange-500/50'
          }`}
        >
          All (Hubs &amp; Reach)
        </button>
        <button
          type="button"
          onClick={() => handleFilterChange('hubs')}
          className={`px-3.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
            viewFilter === 'hubs'
              ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-orange-500/50'
          }`}
        >
          UP Physical Hubs (3)
        </button>
        <button
          type="button"
          onClick={() => handleFilterChange('reach')}
          className={`px-3.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
            viewFilter === 'reach'
              ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-amber-500/50'
          }`}
        >
          Pan-India Reach ({PAN_INDIA_NODES.length})
        </button>
      </div>

      {/* Main Centered Interactive Map */}
      <div className="max-w-3xl mx-auto">
        {/* Interactive India SVG Map */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-orange-50/35 to-amber-50/25 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-slate-200/80 dark:border-slate-800 shadow-md p-3.5 sm:p-5 flex flex-col justify-between">
          {/* Top Map Legend Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2 relative z-10">
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 ring-4 ring-orange-500/20" />
                UP Physical Office
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-amber-600" />
                Collaboration Node
              </span>
            </div>

            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 min-h-[18px]">
              {hoveredState ? (
                <span className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 font-semibold">
                  <Navigation className="w-3 h-3" />
                  {hoveredState}
                </span>
              ) : (
                'Hover states · Click pins for details'
              )}
            </div>
          </div>

          <div className="relative w-full aspect-square max-h-[450px] mx-auto">
            <svg
              viewBox="75 25 850 950"
              className="w-full h-full drop-shadow-xs select-none"
              role="img"
              aria-label="Interactive Map of India showing LAMPAYA physical offices in Varanasi, Lucknow, and Prayagraj and Pan-India collaboration nodes"
            >
              <defs>
                <radialGradient id="upCoreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.45" />
                  <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="lampayaTrailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.4" />
                </linearGradient>
              </defs>

              {/* All 36 Indian States & UTs */}
              <g>
                {INDIA_STATES.map((state) => {
                  const isUP = state.id === 'INUP';
                  const isHovered = hoveredState === state.name;
                  return (
                    <path
                      key={state.id}
                      d={state.d}
                      onMouseEnter={() => setHoveredState(state.name)}
                      onMouseLeave={() => setHoveredState(null)}
                      className={
                        isUP
                          ? 'fill-orange-500/25 dark:fill-orange-500/30 stroke-orange-500 dark:stroke-orange-400 transition-colors duration-200 cursor-pointer'
                          : isHovered
                          ? 'fill-amber-200/80 dark:fill-amber-500/25 stroke-amber-500 dark:stroke-amber-400 transition-colors duration-200 cursor-pointer'
                          : 'fill-slate-100/95 dark:fill-slate-800/85 stroke-slate-300 dark:stroke-slate-700 hover:fill-orange-100 dark:hover:fill-slate-700 transition-colors duration-200 cursor-pointer'
                      }
                      strokeWidth={isUP ? 1.8 : 0.9}
                    >
                      <title>{state.name}</title>
                    </path>
                  );
                })}
              </g>

              {/* Ambient glow behind Uttar Pradesh operational core */}
              {showHubs && (
                <circle
                  cx={UP_CORE_ANCHOR.x}
                  cy={UP_CORE_ANCHOR.y}
                  r="86"
                  fill="url(#upCoreGlow)"
                  className="pointer-events-none"
                />
              )}

              {/* Animated Light Trails from UP Core to Pan-India Nodes */}
              {showReach &&
                PAN_INDIA_NODES.map((node) => {
                  const isActive = selectedNode?.id === node.id;
                  return (
                    <path
                      key={`trail-${node.id}`}
                      d={buildArcPath(UP_CORE_ANCHOR, node.coordinates)}
                      fill="none"
                      stroke={isActive ? '#ea580c' : 'url(#lampayaTrailGrad)'}
                      strokeWidth={isActive ? 2.4 : 1.35}
                      strokeDasharray="5 5"
                      strokeLinecap="round"
                      opacity={isActive ? 0.95 : 0.6}
                      className="pointer-events-none"
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from="20"
                        to="0"
                        dur={isActive ? '1.2s' : '2.6s'}
                        repeatCount="indefinite"
                      />
                    </path>
                  );
                })}

              {/* Pan-India Collaboration Nodes */}
              {showReach &&
                PAN_INDIA_NODES.map((node) => {
                  const isSelected = selectedNode?.id === node.id;
                  const labelOffset = NODE_LABEL_OFFSETS[node.id] || {
                    x: 10,
                    y: 4,
                    anchor: 'start' as const,
                  };
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.coordinates.x}, ${node.coordinates.y})`}
                      onClick={() => handleSelectNode(node)}
                      className="cursor-pointer group"
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${node.city} collaboration node`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectNode(node);
                        }
                      }}
                    >
                      {isSelected && (
                        <circle
                          r="16"
                          fill="#f59e0b"
                          fillOpacity="0.24"
                          className="animate-ping"
                        />
                      )}
                      <circle
                        r={isSelected ? 7.5 : 5.5}
                        className={
                          isSelected
                            ? 'fill-amber-400 stroke-slate-900 dark:stroke-white'
                            : 'fill-amber-400 stroke-amber-700 group-hover:fill-orange-500 transition-colors'
                        }
                        strokeWidth={isSelected ? 2 : 1.4}
                      />
                      <text
                        x={labelOffset.x}
                        y={labelOffset.y}
                        textAnchor={labelOffset.anchor}
                        strokeWidth={3.2}
                        strokeLinejoin="round"
                        className="text-[11px] font-bold fill-slate-800 dark:fill-slate-100 stroke-white/95 dark:stroke-slate-950/95 [paint-order:stroke] pointer-events-none"
                      >
                        {node.city}
                      </text>
                    </g>
                  );
                })}

              {/* Three UP Physical Hubs (Varanasi, Lucknow, Prayagraj) */}
              {showHubs &&
                PHYSICAL_HUBS.map((hub) => {
                  const isSelected = selectedHub?.id === hub.id;
                  const labelOffset =
                    hub.id === 'lucknow'
                      ? { x: 0, y: -15, anchor: 'middle' as const }
                      : hub.id === 'prayagraj'
                      ? { x: -10, y: 21, anchor: 'end' as const }
                      : { x: 14, y: 4, anchor: 'start' as const };
                  return (
                    <g
                      key={hub.id}
                      transform={`translate(${hub.coordinates.x}, ${hub.coordinates.y})`}
                      onClick={() => handleSelectHub(hub)}
                      className="cursor-pointer group"
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${hub.name} physical office`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectHub(hub);
                        }
                      }}
                    >
                      <circle
                        r={isSelected ? 20 : 14}
                        fill="#f97316"
                        fillOpacity={isSelected ? 0.28 : 0.16}
                        className="animate-ping"
                      />
                      <circle
                        r={isSelected ? 10 : 8}
                        className="fill-orange-600 stroke-white dark:stroke-slate-950 transition-all"
                        strokeWidth="2.5"
                      />
                      <circle r="3" fill="#fef3c7" />
                      <text
                        x={labelOffset.x}
                        y={labelOffset.y}
                        textAnchor={labelOffset.anchor}
                        strokeWidth={3.6}
                        strokeLinejoin="round"
                        className="text-[12px] font-black fill-slate-950 dark:fill-white stroke-white/95 dark:stroke-slate-950/95 [paint-order:stroke] pointer-events-none"
                      >
                        {hub.name}
                      </text>
                    </g>
                  );
                })}
            </svg>
          </div>
          {/* Quick Jump to Physical Hubs (click any option to open its details) */}
          <div className="mt-4 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Quick Jump to Physical Hubs
            </div>
            <div className="grid grid-cols-3 gap-2 sm:w-auto">
              {PHYSICAL_HUBS.map((hub) => {
                const active = selectedHub?.id === hub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => handleSelectHub(hub)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border text-center ${
                      active
                        ? 'bg-orange-500 text-white border-orange-500 shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-orange-500 hover:text-orange-600 dark:hover:text-orange-400'
                    }`}
                  >
                    {hub.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Physical Office / Node Details Modal (only shown after clicking a Quick Jump button or map pin) */}
      {(selectedHub || selectedNode) && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={selectedHub ? `${selectedHub.name} physical office details` : `${selectedNode?.city} collaboration node details`}
          onClick={handleCloseDetails}
        >
          <div
            className="relative w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleCloseDetails}
              aria-label="Close details"
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {selectedHub ? (
              <div>
                <div className="flex items-center gap-2 mb-4 pr-10">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 text-[11px] font-bold uppercase tracking-wider border border-orange-500/20">
                    <Building2 className="w-3.5 h-3.5" />
                    Physical Office Hub
                  </span>
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                    Uttar Pradesh
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display flex items-baseline gap-2.5 flex-wrap">
                  <span>{selectedHub.name}</span>
                  <span className="text-base font-bold text-orange-500 dark:text-orange-400">
                    {selectedHub.hindiName}
                  </span>
                </h3>

                <p className="mt-1.5 text-sm font-semibold text-amber-600 dark:text-amber-400">
                  {selectedHub.role}
                </p>

                <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedHub.description}
                </p>

                <div className="mt-5 p-3.5 rounded-2xl bg-orange-50/70 dark:bg-orange-500/10 border border-orange-200/70 dark:border-orange-500/20 flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {selectedHub.teamAvailability}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {selectedHub.deliveryNotice}
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    Key Capabilities
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedHub.featuredCapabilities.map((cap) => (
                      <li
                        key={cap}
                        className="flex items-start gap-2 text-xs font-medium text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-5 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      const city = selectedHub.name;
                      handleCloseDetails();
                      onSelectCityForBooking?.(city);
                    }}
                    className="w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer group"
                  >
                    <span>Book Consultation in {selectedHub.name}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            ) : selectedNode ? (
              <div>
                <div className="flex items-center gap-2 mb-4 pr-10">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[11px] font-bold uppercase tracking-wider border border-amber-500/25">
                    <Globe className="w-3.5 h-3.5" />
                    Pan-India Collaboration Node
                  </span>
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                    {selectedNode.zone} Zone
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-display">
                  {selectedNode.city}
                </h3>
                <p className="mt-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
                  {selectedNode.state}
                </p>

                <p className="mt-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  LAMPAYA collaborates with ambitious brands and organisations in{' '}
                  <strong className="text-slate-900 dark:text-white">{selectedNode.city}</strong>{' '}
                  through remote creative direction, digital product delivery, nationwide custom
                  merchandise dispatch, and on-ground event teams.
                </p>

                <div className="mt-5 p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1">
                    Collaboration Focus
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {selectedNode.highlight}
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Note: Physical offices are located in Varanasi, Lucknow, and Prayagraj. This city
                  is part of our nationwide remote and on-ground execution network.
                </p>

                <div className="mt-7 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const city = selectedNode.city;
                      handleCloseDetails();
                      onSelectCityForBooking?.(city);
                    }}
                    className="w-full py-3 px-5 rounded-2xl bg-slate-900 dark:bg-amber-500 hover:bg-orange-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer group"
                  >
                    <span>Start a Project in {selectedNode.city}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectHub(PHYSICAL_HUBS[0])}
                    className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer text-center py-1"
                  >
                    View UP Physical Offices →
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Distinction Banner: Physical Offices vs Pan-India Network */}
      <div className="mt-5 rounded-xl bg-slate-900 dark:bg-slate-900/90 text-white p-4 sm:p-5 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0 mt-0.5">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
              Rooted Locally · Connected Nationwide
            </div>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              Our 3 physical operational offices are in{' '}
              <strong className="text-white">Varanasi, Lucknow, and Prayagraj</strong> (Uttar
              Pradesh), complemented by remote creative collaboration, digital delivery, and
              on-ground execution across all 28 states &amp; 8 union territories of India.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSelectCityForBooking?.('Pan-India Project')}
          className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          Collaborate Nationwide
        </button>
      </div>
    </section>
  );
};
