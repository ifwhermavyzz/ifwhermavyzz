import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useIsTouchDevice } from '../../hooks/useIsMobileViewport';

/**
 * Skiper UI-inspired masked editorial typography line reveal.
 */
export function MaskedLine({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span className="block overflow-hidden">
      <motion.span
        initial={{ y: '100%', clipPath: 'inset(0 0 100% 0)' }}
        animate={{ y: '0%', clipPath: 'inset(0 0 0% 0)' }}
        transition={{ duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] }}
        className={`block will-change-transform ${className}`}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Spatial Frosted-Glass Floating HUD Pill inspired by architectural showcases.
 */
export function SpatialHudPill({
  index,
  label,
  meta,
  className = '',
}: {
  index?: string;
  label: string;
  meta?: string;
  className?: string;
}) {
  return (
    <div
      className={`obsidian-hud inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-[11px] text-[#F3EFE6] ${className}`}
    >
      {index && (
        <span className="font-medium tracking-[0.18em] text-[#C9A84C] tabular-nums">
          {index}
        </span>
      )}
      <span className="flex items-center gap-1 opacity-55" aria-hidden="true">
        <span className="h-1 w-1 rounded-full bg-[#E6D399]" />
        <span className="h-1 w-1 rounded-full bg-white/40" />
        <span className="h-1 w-1 rounded-full bg-white/40" />
      </span>
      <span className="truncate font-medium tracking-wide text-[#F3EFE6]">{label}</span>
      {meta && (
        <>
          <span className="text-white/25" aria-hidden="true">
            ·
          </span>
          <span className="whitespace-nowrap text-[#9A958C] tabular-nums">{meta}</span>
        </>
      )}
    </div>
  );
}

/**
 * Magic UI architectural 1px Bento Cell with subtle cursor corner light-trace
 * updated directly via CSS variables (zero React re-renders, disabled on touch).
 */
export function ArchitecturalBentoCell({
  children,
  className = '',
  activeAccent = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: {
  children: React.ReactNode;
  className?: string;
  activeAccent?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}) {
  const cellRef = useRef<HTMLDivElement | null>(null);
  const isTouch = useIsTouchDevice();

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isTouch || e.pointerType === 'touch' || !cellRef.current) return;
    const rect = cellRef.current.getBoundingClientRect();
    cellRef.current.style.setProperty('--cell-mx', `${e.clientX - rect.left}px`);
    cellRef.current.style.setProperty('--cell-my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cellRef}
      onPointerMove={handlePointerMove}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`group relative overflow-hidden rounded-2xl bg-[#0B0B0F]/75 backdrop-blur-md transition-colors duration-300 ${
        activeAccent
          ? 'border border-[#C9A84C]/45'
          : 'border border-white/[0.08] hover:border-white/[0.16]'
      } ${className}`}
    >
      {!isTouch && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(280px circle at var(--cell-mx, 50%) var(--cell-my, 50%), rgba(201, 168, 76, 0.11), transparent 70%)',
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
