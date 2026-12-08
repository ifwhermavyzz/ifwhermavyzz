import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { useIsTouchDevice } from '../../hooks/useIsMobileViewport';

/**
 * Masked editorial typography line reveal (fires on mount or viewport).
 */
export function MaskedLine({
  children,
  delay = 0,
  className = '',
  trigger = 'mount',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  trigger?: 'mount' | 'inView';
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span className="block overflow-hidden">
      <motion.span
        initial={{ y: '105%', opacity: 0 }}
        {...(trigger === 'inView'
          ? {
              whileInView: { y: '0%', opacity: 1 },
              viewport: { once: true, amount: 0.25 },
            }
          : {
              animate: { y: '0%', opacity: 1 },
            })}
        transition={{ duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] }}
        className={`block will-change-transform ${className}`}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Word-by-word masked reveal for section headings (compositor transform + opacity only).
 */
export function WordRevealHeading({
  text,
  as = 'h2',
  id,
  className = '',
  delay = 0,
  stagger = 0.055,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(' ');
  const Tag = as;

  if (prefersReducedMotion) {
    return (
      <Tag id={id} className={className}>
        {text}
      </Tag>
    );
  }

  return (
    <Tag id={id} aria-label={text} className={className}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom pb-[0.06em]"
        >
          <motion.span
            initial={{ y: '110%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.72,
              delay: delay + idx * stagger,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block will-change-transform"
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Magnetic & tactile press wrapper for interactive buttons/links.
 * Pulls gently toward cursor on desktop hover and presses in on tap.
 */
export function MagneticInteractive({
  children,
  className = '',
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.4 });

  if (prefersReducedMotion) {
    return <div className={`inline-flex ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={isTouch ? undefined : { x, y }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
      onPointerMove={(e) => {
        if (isTouch || e.pointerType === 'touch' || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        rawX.set(Math.max(-9, Math.min(9, dx * strength)));
        rawY.set(Math.max(-7, Math.min(7, dy * strength)));
      }}
      onPointerLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
      className={`inline-flex will-change-transform ${className}`}
    >
      {children}
    </motion.div>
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
 * Architectural 1px Bento Cell with cursor corner light-trace (compositor-safe).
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
