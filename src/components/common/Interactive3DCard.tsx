import React, { useRef, useState } from 'react';

interface Interactive3DCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number;
  dragRange?: number;
  elevateOnHover?: boolean;
  ariaLabel?: string;
}

export const Interactive3DCard: React.FC<Interactive3DCardProps> = ({
  children,
  className = '',
  onClick,
  maxTilt = 10,
  dragRange = 14,
  elevateOnHover = true,
  ariaLabel,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; active: boolean; moved: boolean }>({
    x: 0,
    y: 0,
    active: false,
    moved: false,
  });

  const [transformState, setTransformState] = useState({
    rotateX: 0,
    rotateY: 0,
    translateX: 0,
    translateY: 0,
    scale: 1,
    glowX: 50,
    glowY: 50,
    isInteracting: false,
  });

  const isInteractiveTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(target.closest('button, input, textarea, select, a, label'));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    let tx = (px - 0.5) * 6;
    let ty = (py - 0.5) * 6;
    let tiltMultiplier = 1;

    if (dragStartRef.current.active) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      if (Math.hypot(dx, dy) > 5) {
        dragStartRef.current.moved = true;
      }
      tx = Math.max(-dragRange, Math.min(dragRange, dx * 0.35));
      ty = Math.max(-dragRange, Math.min(dragRange, dy * 0.35));
      tiltMultiplier = 1.35;
    }

    const rotateY = (px - 0.5) * 2 * maxTilt * tiltMultiplier;
    const rotateX = -(py - 0.5) * 2 * maxTilt * tiltMultiplier;

    setTransformState({
      rotateX,
      rotateY,
      translateX: tx,
      translateY: ty - (elevateOnHover ? 4 : 0),
      scale: elevateOnHover ? 1.018 : 1,
      glowX: px * 100,
      glowY: py * 100,
      isInteracting: true,
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(e.target)) return;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      active: true,
      moved: false,
    };
  };

  const resetTransform = () => {
    dragStartRef.current.active = false;
    setTransformState({
      rotateX: 0,
      rotateY: 0,
      translateX: 0,
      translateY: 0,
      scale: 1,
      glowX: 50,
      glowY: 50,
      isInteracting: false,
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current.active = false;
    setTransformState((prev) => ({
      ...prev,
      translateX: 0,
      translateY: prev.isInteracting && elevateOnHover ? -4 : 0,
    }));
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragStartRef.current.moved) {
      dragStartRef.current.moved = false;
      return;
    }
    if (!onClick) return;
    if (isInteractiveTarget(e.target)) return;
    onClick();
  };

  return (
    <div style={{ perspective: '1000px' }} className="h-full">
      <div
        ref={cardRef}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        aria-label={ariaLabel}
        onKeyDown={
          onClick
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClick();
                }
              }
            : undefined
        }
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={resetTransform}
        onPointerLeave={resetTransform}
        onClick={handleClick}
        style={{
          transform: `translate3d(${transformState.translateX.toFixed(2)}px, ${transformState.translateY.toFixed(2)}px, 0) rotateX(${transformState.rotateX.toFixed(2)}deg) rotateY(${transformState.rotateY.toFixed(2)}deg) scale(${transformState.scale})`,
          transformStyle: 'preserve-3d',
          transition: dragStartRef.current.active
            ? 'transform 60ms linear, box-shadow 200ms ease, border-color 200ms ease'
            : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease, border-color 260ms ease',
        }}
        className={`relative h-full will-change-transform select-none ${
          onClick ? 'cursor-grab active:cursor-grabbing' : ''
        } ${className}`}
      >
        {/* Dynamic specular 3D light sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-10"
          style={{
            opacity: transformState.isInteracting ? 1 : 0,
            background: `radial-gradient(circle at ${transformState.glowX}% ${transformState.glowY}%, rgba(255, 138, 43, 0.14), transparent 60%)`,
          }}
        />
        {children}
      </div>
    </div>
  );
};
