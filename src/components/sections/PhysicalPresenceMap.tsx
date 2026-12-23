import React, { useEffect, useRef, useState } from 'react';
import { ModalBackdrop } from '../common/ModalBackdrop';
import {
  Globe,
  Building2,
  CheckCircle2,
  ArrowRight,
  Users,
  Navigation,
  X,
  Box,
} from 'lucide-react';
import {
  PHYSICAL_HUBS,
  PAN_INDIA_NODES,
} from '../../data/lampayaData';
import { INDIA_STATES } from '../../data/indiaMapData';
import { PhysicalHub, PanIndiaNode } from '../../types';

interface PhysicalPresenceMapProps {
  onSelectCityForBooking?: (cityName: string) => void;
}

type ViewFilter = 'all' | 'hubs' | 'reach';

const VB_X = 65;
const VB_Y = 25;
const VB_W = 870;
const VB_H = 955;

const UP_CORE_ANCHOR = { x: 475.6, y: 406.3 };

// Multi-layer extrusion steps for authentic sculpted 3D relief depth
const EXTRUSION_LAYERS = [
  {
    dx: 18,
    dy: 30,
    fillClass: 'fill-[#0E0F11] dark:fill-black',
    opacity: 0.14,
  },
  {
    dx: 12,
    dy: 21,
    fillClass:
      'fill-[#5E4229] stroke-[#5E4229] dark:fill-[#090705] dark:stroke-[#090705]',
    opacity: 0.94,
  },
  {
    dx: 9,
    dy: 16,
    fillClass:
      'fill-[#7D5734] stroke-[#7D5734] dark:fill-[#16110C] dark:stroke-[#16110C]',
    opacity: 0.96,
  },
  {
    dx: 6,
    dy: 11,
    fillClass:
      'fill-[#9E7144] stroke-[#9E7144] dark:fill-[#241B12] dark:stroke-[#241B12]',
    opacity: 0.98,
  },
  {
    dx: 3,
    dy: 6,
    fillClass:
      'fill-[#C2915D] stroke-[#C2915D] dark:fill-[#342619] dark:stroke-[#342619]',
    opacity: 1,
  },
];

// UP physical hub sits visibly raised above surrounding states for focal 3D hierarchy
const UP_EXTRUSION_LAYERS = [
  { dx: 5, dy: 9, fillClass: 'fill-[#7A2F05] dark:fill-[#4A1D03]' },
  { dx: 2, dy: 4, fillClass: 'fill-[#A84708] dark:fill-[#6E2D06]' },
  { dx: -1, dy: -1, fillClass: 'fill-[#C95A0C] dark:fill-[#933F09]' },
];

const UP_LIFT = { dx: -3, dy: -6 };

const DISPLAY_STATE_NAMES: Record<string, string> = {
  INOR: 'Odisha',
  INUT: 'Uttarakhand',
  INDH: 'Dadra & Nagar Haveli and Daman & Diu',
  INAN: 'Andaman & Nicobar Islands',
};

const getStateDisplayName = (state: { id: string; name: string }) =>
  DISPLAY_STATE_NAMES[state.id] || state.name;

// Careful desktop + mobile-safe label placements with leader anchor coordinates
const NODE_LABEL_CONFIG: Record<
  string,
  {
    shortName: string;
    showOnMobile: boolean;
    desktop: { dx: number; dy: number; align: 'left' | 'right' | 'center' };
    mobile?: { dx: number; dy: number; align: 'left' | 'right' | 'center' };
  }
> = {
  chandigarh: {
    shortName: 'Chandigarh',
    showOnMobile: false,
    desktop: { dx: 18, dy: -16, align: 'left' },
  },
  delhi: {
    shortName: 'Delhi',
    showOnMobile: true,
    desktop: { dx: -20, dy: -4, align: 'right' },
    mobile: { dx: -18, dy: -16, align: 'right' },
  },
  jaipur: {
    shortName: 'Jaipur',
    showOnMobile: true,
    desktop: { dx: -20, dy: 4, align: 'right' },
    mobile: { dx: -20, dy: 6, align: 'right' },
  },
  ahmedabad: {
    shortName: 'Ahmedabad',
    showOnMobile: true,
    desktop: { dx: -20, dy: 4, align: 'right' },
    mobile: { dx: -4, dy: 44, align: 'center' },
  },
  indore: {
    shortName: 'Indore',
    showOnMobile: false,
    desktop: { dx: -20, dy: 8, align: 'right' },
  },
  mumbai: {
    shortName: 'Mumbai',
    showOnMobile: true,
    desktop: { dx: -20, dy: -2, align: 'right' },
    mobile: { dx: -18, dy: 4, align: 'right' },
  },
  pune: {
    shortName: 'Pune',
    showOnMobile: false,
    desktop: { dx: 22, dy: 22, align: 'left' },
  },
  hyderabad: {
    shortName: 'Hyderabad',
    showOnMobile: true,
    desktop: { dx: 22, dy: 2, align: 'left' },
    mobile: { dx: 22, dy: -4, align: 'left' },
  },
  bengaluru: {
    shortName: 'Bengaluru',
    showOnMobile: true,
    desktop: { dx: -20, dy: 2, align: 'right' },
    mobile: { dx: -20, dy: 0, align: 'right' },
  },
  chennai: {
    shortName: 'Chennai',
    showOnMobile: true,
    desktop: { dx: 20, dy: 4, align: 'left' },
    mobile: { dx: 20, dy: 6, align: 'left' },
  },
  kochi: {
    shortName: 'Kochi',
    showOnMobile: true,
    desktop: { dx: -20, dy: 4, align: 'right' },
    mobile: { dx: -20, dy: 6, align: 'right' },
  },
  kolkata: {
    shortName: 'Kolkata',
    showOnMobile: true,
    desktop: { dx: 18, dy: 4, align: 'left' },
    mobile: { dx: 14, dy: 24, align: 'left' },
  },
};

// Fanned offsets for the 3 UP Physical Hubs so zero labels collide even on narrow phones
const HUB_LABEL_CONFIG: Record<
  string,
  {
    desktop: { dx: number; dy: number; align: 'left' | 'right' | 'center' };
    mobile: { dx: number; dy: number; align: 'left' | 'right' | 'center' };
  }
> = {
  lucknow: {
    desktop: { dx: 0, dy: -52, align: 'center' },
    mobile: { dx: 16, dy: -66, align: 'center' },
  },
  prayagraj: {
    desktop: { dx: -22, dy: 42, align: 'right' },
    mobile: { dx: -20, dy: 56, align: 'right' },
  },
  varanasi: {
    desktop: { dx: 42, dy: 0, align: 'left' },
    mobile: { dx: 48, dy: -4, align: 'left' },
  },
};

const toPctX = (svgX: number) => ((svgX - VB_X) / VB_W) * 100;
const toPctY = (svgY: number) => ((svgY - VB_Y) / VB_H) * 100;

export const PhysicalPresenceMap: React.FC<PhysicalPresenceMapProps> = ({
  onSelectCityForBooking,
}) => {
  const [viewFilter, setViewFilter] = useState<ViewFilter>('all');
  const [selectedHub, setSelectedHub] = useState<PhysicalHub | null>(null);
  const [selectedNode, setSelectedNode] = useState<PanIndiaNode | null>(null);
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [tappedState, setTappedState] = useState<string | null>(null);
  const [is3DMode, setIs3DMode] = useState<boolean>(true);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const showHubs = viewFilter === 'all' || viewFilter === 'hubs';
  const showReach = viewFilter === 'all' || viewFilter === 'reach';
  const activeStateLabel = hoveredState || tappedState;
  const upState = INDIA_STATES.find((s) => s.id === 'INUP');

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

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!is3DMode || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -py * 10,
      ry: px * 12,
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const buildArcPath = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    liftScale = 0.24
  ) => {
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const lift = Math.min(82, dist * liftScale);
    return `M ${from.x} ${from.y} Q ${midX} ${midY - lift} ${to.x} ${to.y}`;
  };

  // Renders crisp HTML pill labels positioned accurately over the SVG so text never shrinks unreadably on phones
  const renderPinLabel = (
    key: string,
    text: string,
    svgX: number,
    svgY: number,
    offset: { dx: number; dy: number; align: 'left' | 'right' | 'center' },
    variant: 'hub' | 'node',
    isSelected: boolean,
    onClick: () => void,
    visibilityClass: string
  ) => {
    const targetX = svgX + offset.dx;
    const targetY = svgY + offset.dy;
    const alignTransform =
      offset.align === 'right'
        ? 'translate(-100%, -50%)'
        : offset.align === 'center'
        ? 'translate(-50%, -50%)'
        : 'translate(0%, -50%)';

    const baseClasses =
      variant === 'hub'
        ? isSelected
          ? 'bg-[#DC6D10] text-white border-[#FDE68A] shadow-lg shadow-[#DC6D10]/35 ring-2 ring-[#F6B042]/60'
          : 'bg-[#0E0F11]/95 dark:bg-[#F6B042] text-white dark:text-[#0E0F11] border-[#F6B042]/80 dark:border-[#0E0F11]/30 shadow-md shadow-[#0E0F11]/25 hover:bg-[#DC6D10] dark:hover:bg-[#FBBF24]'
        : isSelected
        ? 'bg-[#F6B042] text-[#0E0F11] border-[#0E0F11] shadow-md ring-2 ring-[#DC6D10]/40'
        : 'bg-white/95 dark:bg-[#191C22]/95 text-[#0E0F11] dark:text-[#F5F2EA] border-[#D8D1C0] dark:border-[#343842] shadow-sm shadow-[#0E0F11]/12 hover:border-[#DC6D10] hover:text-[#DC6D10] dark:hover:text-[#F6B042]';

    return (
      <button
        key={key}
        type="button"
        onClick={onClick}
        style={{
          left: `${toPctX(targetX).toFixed(2)}%`,
          top: `${toPctY(targetY).toFixed(2)}%`,
          transform: alignTransform,
        }}
        className={`${visibilityClass} absolute z-20 items-center gap-1 rounded-full border backdrop-blur-xs transition-all duration-150 cursor-pointer whitespace-nowrap leading-none ${
          variant === 'hub'
            ? 'px-2 py-[3px] sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-extrabold tracking-tight'
            : 'px-1.5 py-[2.5px] sm:px-2 sm:py-[3px] text-[9px] sm:text-[10px] font-bold'
        } ${baseClasses}`}
      >
        {variant === 'hub' && (
          <span className="w-1.5 h-1.5 rounded-full bg-[#F6B042] dark:bg-[#0E0F11] shrink-0" />
        )}
        <span>{text}</span>
      </button>
    );
  };

  const map3DStyle: React.CSSProperties = is3DMode
    ? {
        transform: `perspective(1200px) rotateX(${(13 + tilt.rx).toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(1.02)`,
        transition:
          tilt.rx === 0 && tilt.ry === 0
            ? 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 120ms ease-out',
      }
    : {
        transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)',
        transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
      };

  return (
    <section
      id="presence"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#E4DFD2] dark:border-[#26282E]"
    >
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DC6D10] dark:text-[#F6B042] mb-2">
          Pan-India Presence · Nationwide Collaboration
        </p>

        <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#0E0F11] dark:text-[#F5F2EA] font-display text-balance">
          One nation.{' '}
          <span className="text-[#DC6D10] dark:text-[#F6B042]">
            Endless possibilities.
          </span>
        </h2>
      </div>

      {/* View Filter Toggles + 3D Relief Toggle */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
        <button
          type="button"
          onClick={() => setViewFilter('all')}
          className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
            viewFilter === 'all'
              ? 'bg-[#0E0F11] dark:bg-[#F6B042] text-white dark:text-[#0E0F11] border-[#0E0F11] dark:border-[#F6B042]'
              : 'bg-white dark:bg-[#14161A] text-[#4A4842] dark:text-[#B6B2A8] border-[#E4DFD2] dark:border-[#26282E] hover:border-[#DC6D10]'
          }`}
        >
          All (Hubs &amp; Reach)
        </button>
        <button
          type="button"
          onClick={() => setViewFilter('hubs')}
          className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
            viewFilter === 'hubs'
              ? 'bg-[#DC6D10] text-white border-[#DC6D10]'
              : 'bg-white dark:bg-[#14161A] text-[#4A4842] dark:text-[#B6B2A8] border-[#E4DFD2] dark:border-[#26282E] hover:border-[#DC6D10]'
          }`}
        >
          UP Physical Hubs (3)
        </button>
        <button
          type="button"
          onClick={() => setViewFilter('reach')}
          className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
            viewFilter === 'reach'
              ? 'bg-[#F6B042] text-[#0E0F11] border-[#F6B042]'
              : 'bg-white dark:bg-[#14161A] text-[#4A4842] dark:text-[#B6B2A8] border-[#E4DFD2] dark:border-[#26282E] hover:border-[#F6B042]'
          }`}
        >
          Pan-India Reach ({PAN_INDIA_NODES.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setIs3DMode((prev) => !prev);
            setTilt({ rx: 0, ry: 0 });
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
            is3DMode
              ? 'bg-[#DCD0FA] text-[#2F1D64] border-[#C6B4F4] dark:bg-[#2F2157] dark:text-[#E5DCFC] dark:border-[#533F94]'
              : 'bg-white dark:bg-[#14161A] text-[#4A4842] dark:text-[#B6B2A8] border-[#E4DFD2] dark:border-[#26282E]'
          }`}
          aria-pressed={is3DMode}
          title="Toggle 3D relief tilt"
        >
          <Box className="w-3.5 h-3.5" />
          <span>{is3DMode ? '3D Relief' : 'Flat View'}</span>
        </button>
      </div>

      {/* Main Centered Interactive 3D Map Card */}
      <div className="max-w-4xl mx-auto">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-b from-[#EDE8DA] via-[#F4EFE4] to-[#E6DECE] dark:from-[#16181E] dark:via-[#111318] dark:to-[#0C0D10] border border-[#DFD8C6] dark:border-[#26282E] shadow-xl shadow-[#0E0F11]/6 dark:shadow-black/40 p-3.5 sm:p-6">
          {/* Subtle Ambient Radial Backdrop Glow */}
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[320px] rounded-full bg-[#F6B042]/18 dark:bg-[#F6B042]/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 right-1/4 w-[360px] h-[240px] rounded-full bg-[#DCD0FA]/35 dark:bg-[#6D4CC9]/15 blur-3xl"
            aria-hidden="true"
          />

          {/* Top Map Legend Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5 sm:mb-3 relative z-10">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-[11px] font-semibold text-[#3C3A34] dark:text-[#CFCAC0]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC6D10] ring-3 ring-[#DC6D10]/25" />
                UP Physical Office
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F6B042] border border-[#9E4606]" />
                Collaboration Node
              </span>
            </div>

            <div className="text-[11px] font-medium text-[#4A4842] dark:text-[#B6B2A8] min-h-[20px]">
              {activeStateLabel ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/85 dark:bg-[#1E2128] border border-[#DC6D10]/30 text-[#DC6D10] dark:text-[#F6B042] font-bold">
                  <Navigation className="w-3 h-3" />
                  {activeStateLabel}
                </span>
              ) : (
                <span>Tap states or city pins for details</span>
              )}
            </div>
          </div>

          {/* 3D Interactive Map Stage */}
          <div
            ref={stageRef}
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            className="relative w-full max-w-[600px] mx-auto pt-2 pb-1 sm:py-3"
          >
            {/* Outer wrapper matching exact SVG viewBox aspect ratio so HTML pill labels lock onto pins at every screen size */}
            <div
              className="relative w-full mx-auto will-change-transform"
              style={{
                aspectRatio: `${VB_W} / ${VB_H}`,
                ...map3DStyle,
              }}
            >
              <svg
                viewBox={`${VB_X} ${VB_Y} ${VB_W} ${VB_H}`}
                className="w-full h-full select-none overflow-visible"
                role="img"
                aria-label="3D geographically accurate Map of India showing all 36 states and union territories, LAMPAYA physical offices in Varanasi, Lucknow, and Prayagraj, and Pan-India collaboration nodes"
              >
                <defs>
                  {/* Sunlit top-left to warm sand diagonal landmass surface */}
                  <linearGradient id="indiaLandLight" x1="12%" y1="4%" x2="88%" y2="96%">
                    <stop offset="0%" stopColor="#FFFBF2" />
                    <stop offset="38%" stopColor="#F8EDD6" />
                    <stop offset="72%" stopColor="#ECD8B6" />
                    <stop offset="100%" stopColor="#DEC296" />
                  </linearGradient>
                  <linearGradient id="indiaLandDark" x1="12%" y1="4%" x2="88%" y2="96%">
                    <stop offset="0%" stopColor="#3B362D" />
                    <stop offset="45%" stopColor="#2A2620" />
                    <stop offset="100%" stopColor="#1B1814" />
                  </linearGradient>

                  {/* Raised Uttar Pradesh burnt-orange to marigold gradient */}
                  <linearGradient id="upSurfaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFC154" />
                    <stop offset="48%" stopColor="#F08A1C" />
                    <stop offset="100%" stopColor="#C9560A" />
                  </linearGradient>

                  {/* Hovered state golden accent */}
                  <linearGradient id="hoverStateGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFE0A3" />
                    <stop offset="100%" stopColor="#F6B042" />
                  </linearGradient>

                  {/* Ambient radial aura behind UP operational core */}
                  <radialGradient id="upCoreGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#F6B042" stopOpacity="0.62" />
                    <stop offset="52%" stopColor="#DC6D10" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#DC6D10" stopOpacity="0" />
                  </radialGradient>

                  {/* Elevated 3D arc trail gradient */}
                  <linearGradient id="lampayaTrailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#DC6D10" stopOpacity="0.98" />
                    <stop offset="55%" stopColor="#F6B042" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#B45309" stopOpacity="0.55" />
                  </linearGradient>

                  {/* Specular 3D dome pin gradients */}
                  <radialGradient id="hubPinDome" cx="35%" cy="30%" r="68%">
                    <stop offset="0%" stopColor="#FFD280" />
                    <stop offset="38%" stopColor="#EE7A13" />
                    <stop offset="100%" stopColor="#8F3404" />
                  </radialGradient>
                  <radialGradient id="nodePinDome" cx="35%" cy="30%" r="68%">
                    <stop offset="0%" stopColor="#FFF0B8" />
                    <stop offset="45%" stopColor="#F6B042" />
                    <stop offset="100%" stopColor="#A65A0A" />
                  </radialGradient>

                  {/* Soft ground shadow filter for the sculpted relief slab */}
                  <filter id="slabShadow" x="-15%" y="-10%" width="140%" height="130%">
                    <feGaussianBlur stdDeviation="14" />
                  </filter>
                  <filter id="arcGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="2.2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter id="pinShadow" x="-40%" y="-40%" width="180%" height="180%">
                    <feDropShadow dx="1" dy="4" stdDeviation="3" floodColor="#0E0F11" floodOpacity="0.35" />
                  </filter>
                </defs>

                {/* Subtle Geographic Graticule (Latitude / Longitude Lines) */}
                <g
                  className="stroke-[#0E0F11]/[0.06] dark:stroke-white/[0.06] pointer-events-none"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                >
                  <line x1="80" y1="220" x2="915" y2="220" />
                  <line x1="80" y1="420" x2="915" y2="420" />
                  <line x1="80" y1="620" x2="915" y2="620" />
                  <line x1="80" y1="820" x2="915" y2="820" />
                  <line x1="250" y1="45" x2="250" y2="950" />
                  <line x1="450" y1="45" x2="450" y2="950" />
                  <line x1="650" y1="45" x2="650" y2="950" />
                  <line x1="850" y1="45" x2="850" y2="950" />
                </g>

                {/* Ocean Watermark Names (Crisp & Appropriately Placed) */}
                <g className="pointer-events-none select-none fill-[#7D715E]/60 dark:fill-[#B6B2A8]/40 font-semibold italic tracking-[0.14em] uppercase">
                  <text x="115" y="705" fontSize="21">
                    Arabian
                  </text>
                  <text x="135" y="730" fontSize="21">
                    Sea
                  </text>
                  <text x="580" y="705" fontSize="21">
                    Bay of
                  </text>
                  <text x="580" y="730" fontSize="21">
                    Bengal
                  </text>
                  <text x="365" y="958" fontSize="19" textAnchor="middle">
                    Indian Ocean
                  </text>
                </g>

                {/* LAYER 1: Ambient Soft Drop Shadow under entire India landmass */}
                <g
                  transform={`translate(${EXTRUSION_LAYERS[0].dx}, ${EXTRUSION_LAYERS[0].dy})`}
                  filter="url(#slabShadow)"
                  className="pointer-events-none"
                >
                  {INDIA_STATES.map((state) => (
                    <path
                      key={`shadow-${state.id}`}
                      d={state.d}
                      fill="#0E0F11"
                      fillOpacity="0.22"
                    />
                  ))}
                </g>

                {/* LAYER 2: Multi-tier 3D Extruded Bevel Walls (carved relief block thickness) */}
                {EXTRUSION_LAYERS.slice(1).map((layer, idx) => (
                  <g
                    key={`extrude-${idx}`}
                    transform={`translate(${layer.dx}, ${layer.dy})`}
                    className="pointer-events-none"
                  >
                    {INDIA_STATES.map((state) => (
                      <path
                        key={`ext-${idx}-${state.id}`}
                        d={state.d}
                        opacity={layer.opacity}
                        className={layer.fillClass}
                        strokeWidth="1.2"
                      />
                    ))}
                  </g>
                ))}

                {/* LAYER 3: Sculpted Top Landmass (All 36 States & Union Territories) */}
                <g>
                  {INDIA_STATES.map((state) => {
                    if (state.id === 'INUP') return null; // Rendered raised in Layer 5
                    const displayName = getStateDisplayName(state);
                    const isActive = activeStateLabel === displayName;
                    return (
                      <path
                        key={state.id}
                        d={state.d}
                        onMouseEnter={() => setHoveredState(displayName)}
                        onMouseLeave={() => setHoveredState(null)}
                        onClick={() =>
                          setTappedState((prev) => (prev === displayName ? null : displayName))
                        }
                        fill={isActive ? 'url(#hoverStateGrad)' : 'url(#indiaLandLight)'}
                        className={`transition-all duration-200 cursor-pointer ${
                          isActive
                            ? 'stroke-[#B85208] dark:stroke-[#FDE68A]'
                            : 'dark:[fill:url(#indiaLandDark)] stroke-[#9C8668]/55 dark:stroke-[#524B3F]/80 hover:[fill:url(#hoverStateGrad)]'
                        }`}
                        strokeWidth={isActive ? 2.2 : 1.05}
                        strokeLinejoin="round"
                      >
                        <title>{displayName}</title>
                      </path>
                    );
                  })}
                </g>

                {/* LAYER 4: Subtle Sunlit Top-Left Rim Light across all 36 states */}
                <g
                  transform="translate(-1, -1.5)"
                  className="pointer-events-none stroke-white/40 dark:stroke-white/15"
                  fill="none"
                  strokeWidth="1.1"
                >
                  {INDIA_STATES.map((state) => (
                    <path key={`rim-${state.id}`} d={state.d} />
                  ))}
                </g>

                {/* LAYER 5: Physically Raised 3D Uttar Pradesh (Operational Core) */}
                {upState && (
                  <g
                    onMouseEnter={() => setHoveredState(upState.name)}
                    onMouseLeave={() => setHoveredState(null)}
                    onClick={() =>
                      setTappedState((prev) => (prev === upState.name ? null : upState.name))
                    }
                    className="cursor-pointer"
                  >
                    {/* Raised UP ambient glow */}
                    {showHubs && (
                      <circle
                        cx={UP_CORE_ANCHOR.x + UP_LIFT.dx}
                        cy={UP_CORE_ANCHOR.y + UP_LIFT.dy}
                        r="108"
                        fill="url(#upCoreGlow)"
                        className="pointer-events-none"
                      />
                    )}
                    {/* UP miniature extrusion wall */}
                    {UP_EXTRUSION_LAYERS.map((layer, i) => (
                      <path
                        key={`up-ext-${i}`}
                        d={upState.d}
                        transform={`translate(${layer.dx}, ${layer.dy})`}
                        className={`pointer-events-none ${layer.fillClass}`}
                      />
                    ))}
                    {/* UP sunlit top surface */}
                    <path
                      d={upState.d}
                      transform={`translate(${UP_LIFT.dx}, ${UP_LIFT.dy})`}
                      fill="url(#upSurfaceGrad)"
                      stroke="#FFF6DF"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    >
                      <title>{upState.name} — LAMPAYA Operational Core</title>
                    </path>
                  </g>
                )}

                {/* LAYER 6: Surface Shadow Arcs + Elevated Glowing 3D Connection Arcs */}
                {showReach &&
                  PAN_INDIA_NODES.map((node) => {
                    const isActive = selectedNode?.id === node.id;
                    const from = {
                      x: UP_CORE_ANCHOR.x + UP_LIFT.dx,
                      y: UP_CORE_ANCHOR.y + UP_LIFT.dy,
                    };
                    return (
                      <g key={`trail-group-${node.id}`} className="pointer-events-none">
                        {/* Ground shadow curve directly on India surface */}
                        <path
                          d={buildArcPath(from, node.coordinates, 0.08)}
                          fill="none"
                          stroke="#0E0F11"
                          strokeOpacity={isActive ? 0.25 : 0.11}
                          strokeWidth={isActive ? 3.5 : 2}
                          strokeLinecap="round"
                        />
                        {/* Elevated illuminated light trail */}
                        <path
                          d={buildArcPath(from, node.coordinates, 0.26)}
                          fill="none"
                          stroke={isActive ? '#DC6D10' : 'url(#lampayaTrailGrad)'}
                          strokeWidth={isActive ? 4 : 2.3}
                          strokeDasharray={isActive ? '10 7' : '7 8'}
                          strokeLinecap="round"
                          opacity={isActive ? 1 : 0.78}
                          filter="url(#arcGlow)"
                        >
                          <animate
                            attributeName="stroke-dashoffset"
                            from="30"
                            to="0"
                            dur={isActive ? '1.1s' : '2.4s'}
                            repeatCount="indefinite"
                          />
                        </path>
                      </g>
                    );
                  })}

                {/* LAYER 7: Crisp Leader Lines connecting labels cleanly to pins (zero overlap) */}
                <g className="pointer-events-none">
                  {showReach &&
                    PAN_INDIA_NODES.map((node) => {
                      const cfg = NODE_LABEL_CONFIG[node.id];
                      if (!cfg) return null;
                      return (
                        <React.Fragment key={`leader-${node.id}`}>
                          {/* Desktop leader */}
                          <line
                            x1={node.coordinates.x}
                            y1={node.coordinates.y}
                            x2={node.coordinates.x + cfg.desktop.dx}
                            y2={node.coordinates.y + cfg.desktop.dy}
                            className="hidden sm:block stroke-[#0E0F11]/30 dark:stroke-white/35"
                            strokeWidth="1.4"
                          />
                          {/* Mobile leader (only shown for selected non-colliding nodes) */}
                          {cfg.showOnMobile && cfg.mobile && (
                            <line
                              x1={node.coordinates.x}
                              y1={node.coordinates.y}
                              x2={node.coordinates.x + cfg.mobile.dx}
                              y2={node.coordinates.y + cfg.mobile.dy}
                              className="sm:hidden stroke-[#0E0F11]/45 dark:stroke-white/45"
                              strokeWidth="1.8"
                            />
                          )}
                        </React.Fragment>
                      );
                    })}

                  {showHubs &&
                    PHYSICAL_HUBS.map((hub) => {
                      const cfg = HUB_LABEL_CONFIG[hub.id];
                      if (!cfg) return null;
                      const hx = hub.coordinates.x + UP_LIFT.dx;
                      const hy = hub.coordinates.y + UP_LIFT.dy;
                      return (
                        <React.Fragment key={`hub-leader-${hub.id}`}>
                          <line
                            x1={hx}
                            y1={hy}
                            x2={hx + cfg.desktop.dx}
                            y2={hy + cfg.desktop.dy}
                            className="hidden sm:block stroke-[#DC6D10]/85 dark:stroke-[#F6B042]/85"
                            strokeWidth="2.2"
                          />
                          <line
                            x1={hx}
                            y1={hy}
                            x2={hx + cfg.mobile.dx}
                            y2={hy + cfg.mobile.dy}
                            className="sm:hidden stroke-[#0E0F11]/75 dark:stroke-[#F6B042]"
                            strokeWidth="2.4"
                          />
                        </React.Fragment>
                      );
                    })}
                </g>

                {/* LAYER 8: 3D Glossy Pan-India Collaboration Node Pins */}
                {showReach &&
                  PAN_INDIA_NODES.map((node) => {
                    const isSelected = selectedNode?.id === node.id;
                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.coordinates.x}, ${node.coordinates.y})`}
                        onClick={() => handleSelectNode(node)}
                        className="cursor-pointer"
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
                        {/* Invisible generous touch target for mobile fingers */}
                        <circle r="22" fill="transparent" />
                        {/* Contact shadow */}
                        <ellipse cx="2" cy="7" rx="9" ry="4" fill="#0E0F11" fillOpacity="0.28" />
                        {isSelected && (
                          <circle
                            r="24"
                            fill="#F6B042"
                            fillOpacity="0.32"
                            className="animate-ping"
                          />
                        )}
                        {/* 3D dome pin */}
                        <circle
                          r={isSelected ? 12 : 9.5}
                          fill="url(#nodePinDome)"
                          stroke={isSelected ? '#0E0F11' : '#FFFFFF'}
                          strokeWidth={isSelected ? 3 : 2.2}
                          filter="url(#pinShadow)"
                        />
                        {/* Specular glass dot */}
                        <circle cx="-2.8" cy="-2.8" r="2.6" fill="#FFFFFF" fillOpacity="0.88" />
                      </g>
                    );
                  })}

                {/* LAYER 9: 3D Raised UP Physical Hub Beacon Pins */}
                {showHubs &&
                  PHYSICAL_HUBS.map((hub) => {
                    const isSelected = selectedHub?.id === hub.id;
                    const hx = hub.coordinates.x + UP_LIFT.dx;
                    const hy = hub.coordinates.y + UP_LIFT.dy;
                    return (
                      <g
                        key={hub.id}
                        transform={`translate(${hx}, ${hy})`}
                        onClick={() => handleSelectHub(hub)}
                        className="cursor-pointer"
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
                        {/* Generous mobile tap target */}
                        <circle r="22" fill="transparent" />
                        <ellipse cx="2" cy="9" rx="12" ry="5" fill="#4A1A03" fillOpacity="0.38" />
                        <circle
                          r={isSelected ? 28 : 20}
                          fill="#F6B042"
                          fillOpacity={isSelected ? 0.35 : 0.22}
                          className="animate-ping"
                        />
                        <circle
                          r={isSelected ? 14 : 11.5}
                          fill="url(#hubPinDome)"
                          stroke="#FFFFFF"
                          strokeWidth="2.8"
                          filter="url(#pinShadow)"
                        />
                        {/* Bright specular beacon highlight */}
                        <circle cx="-3.5" cy="-3.5" r="3" fill="#FFF8DC" fillOpacity="0.95" />
                      </g>
                    );
                  })}
              </svg>

              {/* RAZOR-SHARP HTML PILL LABEL OVERLAYS (always real CSS px — crystal clear on mobile & desktop!) */}
              <div className="pointer-events-none absolute inset-0 [&>button]:pointer-events-auto">
                {/* Pan-India Node Labels */}
                {showReach &&
                  PAN_INDIA_NODES.map((node) => {
                    const cfg = NODE_LABEL_CONFIG[node.id];
                    if (!cfg) return null;
                    const isSelected = selectedNode?.id === node.id;
                    return (
                      <React.Fragment key={`lbl-wrap-${node.id}`}>
                        {renderPinLabel(
                          `desk-${node.id}`,
                          node.city,
                          node.coordinates.x,
                          node.coordinates.y,
                          cfg.desktop,
                          'node',
                          isSelected,
                          () => handleSelectNode(node),
                          'hidden sm:inline-flex'
                        )}
                        {cfg.showOnMobile &&
                          cfg.mobile &&
                          renderPinLabel(
                            `mob-${node.id}`,
                            cfg.shortName,
                            node.coordinates.x,
                            node.coordinates.y,
                            cfg.mobile,
                            'node',
                            isSelected,
                            () => handleSelectNode(node),
                            'inline-flex sm:hidden'
                          )}
                      </React.Fragment>
                    );
                  })}

                {/* UP Physical Hub Labels */}
                {showHubs &&
                  PHYSICAL_HUBS.map((hub) => {
                    const cfg = HUB_LABEL_CONFIG[hub.id];
                    if (!cfg) return null;
                    const isSelected = selectedHub?.id === hub.id;
                    const hx = hub.coordinates.x + UP_LIFT.dx;
                    const hy = hub.coordinates.y + UP_LIFT.dy;
                    return (
                      <React.Fragment key={`hub-lbl-wrap-${hub.id}`}>
                        {renderPinLabel(
                          `hub-desk-${hub.id}`,
                          hub.name,
                          hx,
                          hy,
                          cfg.desktop,
                          'hub',
                          isSelected,
                          () => handleSelectHub(hub),
                          'hidden sm:inline-flex'
                        )}
                        {renderPinLabel(
                          `hub-mob-${hub.id}`,
                          hub.name,
                          hx,
                          hy,
                          cfg.mobile,
                          'hub',
                          isSelected,
                          () => handleSelectHub(hub),
                          'inline-flex sm:hidden'
                        )}
                      </React.Fragment>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Mobile-Friendly Scrollable All-Cities Chip Strip (ensures every city name is effortlessly readable & tappable on phones) */}
          {showReach && (
            <div className="sm:hidden mt-3 pt-3 border-t border-[#DFD8C6] dark:border-[#26282E]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6A6458] dark:text-[#9E988B] mb-2">
                All Collaboration Cities
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {PAN_INDIA_NODES.map((node) => {
                  const active = selectedNode?.id === node.id;
                  return (
                    <button
                      key={`chip-${node.id}`}
                      type="button"
                      onClick={() => handleSelectNode(node)}
                      className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F6B042] text-[#0E0F11] border-[#0E0F11]'
                          : 'bg-white/90 dark:bg-[#191C22] text-[#2F2D28] dark:text-[#E5E1D8] border-[#DED7C6] dark:border-[#2E323B]'
                      }`}
                    >
                      {node.city}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Jump to Physical Hubs */}
          <div className="mt-4 pt-4 border-t border-[#DFD8C6] dark:border-[#26282E] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 relative z-10">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5B564B] dark:text-[#B6B2A8]">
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
                    className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border text-center ${
                      active
                        ? 'bg-[#DC6D10] text-white border-[#DC6D10] shadow-xs'
                        : 'bg-white dark:bg-[#191C22] text-[#0E0F11] dark:text-[#F5F2EA] border-[#DFD8C6] dark:border-[#2E323B] hover:border-[#DC6D10] hover:text-[#DC6D10] dark:hover:text-[#F6B042]'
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

      {/* Physical Office / Node Details Modal */}
      <ModalBackdrop
        isOpen={Boolean(selectedHub || selectedNode)}
        onClose={handleCloseDetails}
        zIndexClass="z-[80]"
        className="p-4 bg-[#0E0F11]/70 backdrop-blur-sm"
        ariaLabel={
          selectedHub
            ? `${selectedHub.name} physical office details`
            : `${selectedNode?.city} collaboration node details`
        }
      >
        {(selectedHub || selectedNode) && (
          <div className="relative w-full max-w-lg max-h-[88vh] overflow-y-auto overscroll-contain cursor-auto rounded-3xl bg-[#F7F4EC] dark:bg-[#14161A] border border-[#E4DFD2] dark:border-[#26282E] shadow-2xl p-6 sm:p-8">
            <button
              type="button"
              onClick={handleCloseDetails}
              aria-label="Close details"
              className="absolute top-4 right-4 p-2 rounded-full bg-white dark:bg-[#22252C] text-[#4A4842] dark:text-[#B6B2A8] hover:text-[#0E0F11] dark:hover:text-white border border-[#E4DFD2] dark:border-[#323640] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {selectedHub ? (
              <div>
                <div className="flex items-center gap-2 mb-4 pr-10">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DC6D10]/12 text-[#DC6D10] dark:text-[#F6B042] text-[11px] font-bold uppercase tracking-wider border border-[#DC6D10]/25">
                    <Building2 className="w-3.5 h-3.5" />
                    Physical Office Hub
                  </span>
                  <span className="text-xs font-semibold text-[#6A6458] dark:text-[#9E988B]">
                    Uttar Pradesh
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-[#0E0F11] dark:text-[#F5F2EA] font-display flex items-baseline gap-2.5 flex-wrap">
                  <span>{selectedHub.name}</span>
                  <span className="text-base font-bold text-[#DC6D10] dark:text-[#F6B042]">
                    {selectedHub.hindiName}
                  </span>
                </h3>

                <p className="mt-1.5 text-sm font-semibold text-[#B45309] dark:text-[#F6B042]">
                  {selectedHub.role}
                </p>

                <p className="mt-4 text-sm text-[#4A4842] dark:text-[#CFCAC0] leading-relaxed">
                  {selectedHub.description}
                </p>

                <div className="mt-5 p-3.5 rounded-2xl bg-[#F6B042]/18 dark:bg-[#F6B042]/10 border border-[#F6B042]/40 dark:border-[#F6B042]/25 flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-[#DC6D10] dark:text-[#F6B042] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-[#0E0F11] dark:text-[#F5F2EA]">
                      {selectedHub.teamAvailability}
                    </div>
                    <div className="text-xs text-[#4A4842] dark:text-[#CFCAC0] mt-0.5">
                      {selectedHub.deliveryNotice}
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#6A6458] dark:text-[#9E988B] mb-3">
                    Key Capabilities
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedHub.featuredCapabilities.map((cap) => (
                      <li
                        key={cap}
                        className="flex items-start gap-2 text-xs font-medium text-[#2F2D28] dark:text-[#E5E1D8]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#DC6D10] dark:text-[#F6B042] shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-5 border-t border-[#E4DFD2] dark:border-[#26282E]">
                  <button
                    type="button"
                    onClick={() => {
                      const city = selectedHub.name;
                      handleCloseDetails();
                      onSelectCityForBooking?.(city);
                    }}
                    className="w-full py-3 px-5 rounded-2xl bg-[#0E0F11] dark:bg-[#F6B042] hover:bg-[#DC6D10] dark:hover:bg-[#DC6D10] text-white dark:text-[#0E0F11] dark:hover:text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer group"
                  >
                    <span>Book Consultation in {selectedHub.name}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            ) : selectedNode ? (
              <div>
                <div className="flex items-center gap-2 mb-4 pr-10">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCD0FA] text-[#3B2575] dark:bg-[#31235C] dark:text-[#E6DCFF] text-[11px] font-bold uppercase tracking-wider border border-[#C6B4F4] dark:border-[#533F94]">
                    <Globe className="w-3.5 h-3.5" />
                    Pan-India Collaboration Node
                  </span>
                  <span className="text-xs font-semibold text-[#6A6458] dark:text-[#9E988B]">
                    {selectedNode.zone} Zone
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-[#0E0F11] dark:text-[#F5F2EA] font-display">
                  {selectedNode.city}
                </h3>
                <p className="mt-1 text-sm font-semibold text-[#DC6D10] dark:text-[#F6B042]">
                  {selectedNode.state}
                </p>

                <p className="mt-4 text-sm text-[#4A4842] dark:text-[#CFCAC0] leading-relaxed">
                  LAMPAYA collaborates with ambitious brands and organisations in{' '}
                  <strong className="text-[#0E0F11] dark:text-white">{selectedNode.city}</strong>{' '}
                  through remote creative direction, digital product delivery, nationwide custom
                  merchandise dispatch, and on-ground event teams.
                </p>

                <div className="mt-5 p-4 rounded-2xl bg-[#F6B042]/18 dark:bg-[#F6B042]/10 border border-[#F6B042]/40 dark:border-[#F6B042]/25">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] dark:text-[#F6B042] mb-1">
                    Collaboration Focus
                  </div>
                  <div className="text-sm font-bold text-[#0E0F11] dark:text-[#F5F2EA]">
                    {selectedNode.highlight}
                  </div>
                </div>

                <p className="mt-4 text-xs text-[#6A6458] dark:text-[#9E988B] leading-relaxed">
                  Note: Physical offices are located in Varanasi, Lucknow, and Prayagraj. This city
                  is part of our nationwide remote and on-ground execution network.
                </p>

                <div className="mt-7 pt-5 border-t border-[#E4DFD2] dark:border-[#26282E] flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const city = selectedNode.city;
                      handleCloseDetails();
                      onSelectCityForBooking?.(city);
                    }}
                    className="w-full py-3 px-5 rounded-2xl bg-[#0E0F11] dark:bg-[#F6B042] hover:bg-[#DC6D10] dark:hover:bg-[#DC6D10] text-white dark:text-[#0E0F11] dark:hover:text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer group"
                  >
                    <span>Start a Project in {selectedNode.city}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectHub(PHYSICAL_HUBS[0])}
                    className="text-xs font-semibold text-[#DC6D10] dark:text-[#F6B042] hover:underline cursor-pointer text-center py-1"
                  >
                    View UP Physical Offices →
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </ModalBackdrop>

      {/* Distinction Banner: Physical Offices vs Pan-India Network */}
      <div className="mt-5 rounded-2xl bg-[#0E0F11] dark:bg-[#14161A] text-white p-4 sm:p-5 border border-[#26282E] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 max-w-4xl mx-auto">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F6B042]/18 text-[#F6B042] flex items-center justify-center shrink-0 mt-0.5">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#F6B042]">
              Rooted Locally · Connected Nationwide
            </div>
            <p className="text-xs text-[#D6D2C9] mt-0.5 leading-relaxed">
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
          className="px-4 py-2.5 rounded-xl bg-[#F6B042] hover:bg-[#DC6D10] text-[#0E0F11] hover:text-white text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          Collaborate Nationwide
        </button>
      </div>
    </section>
  );
};
