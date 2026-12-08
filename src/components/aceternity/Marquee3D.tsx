import { useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

interface Marquee3DProps {
  text?: string;
}

function MarqueeTrack({
  text,
  primary = true,
  prefix,
}: {
  text: string;
  primary?: boolean;
  prefix: string;
}) {
  const copies = [0, 1, 2, 3];

  return (
    <div className="flex shrink-0 items-center">
      {copies.map((idx) => (
        <span
          key={`${prefix}-${idx}`}
          className={
            primary
              ? 'mx-6 inline-flex items-center font-serif text-xl font-medium tracking-[0.18em] text-[#F3EFE6]/75 whitespace-nowrap sm:text-3xl'
              : 'mx-6 inline-flex items-center font-serif text-sm font-medium tracking-[0.24em] text-[#C9A84C]/65 whitespace-nowrap sm:text-lg'
          }
        >
          <span>{text}</span>
          <span
            aria-hidden="true"
            className={primary ? 'ml-10 text-[#C9A84C]/70' : 'ml-10 text-white/30'}
          >
            ✦
          </span>
        </span>
      ))}
    </div>
  );
}

/**
 * Low-contrast editorial marquee band that pauses off-screen and respects reduced motion.
 */
export function Marquee3D({
  text = 'AURORA SUMMIT 1.0 • A CONSTELLATION OF VOICES',
}: Marquee3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { amount: 0.01 });
  const prefersReducedMotion = useReducedMotion();
  const playState = !isInView || prefersReducedMotion ? 'paused' : 'running';

  return (
    <div
      ref={containerRef}
      aria-label={text}
      className="marquee-group relative w-full overflow-hidden border-y border-white/[0.08] bg-[#060608]/90 py-5 sm:py-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#060608] to-transparent sm:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#060608] to-transparent sm:w-28"
      />

      <div className="space-y-2.5">
        <div style={{ animationPlayState: playState }} className="animate-marquee-3d">
          <MarqueeTrack text={text} primary prefix="r1-a" />
          <MarqueeTrack text={text} primary prefix="r1-b" />
        </div>

        <div
          style={{ animationPlayState: playState }}
          className="animate-marquee-3d-reverse opacity-45"
        >
          <MarqueeTrack text={text} primary={false} prefix="r2-a" />
          <MarqueeTrack text={text} primary={false} prefix="r2-b" />
        </div>
      </div>
    </div>
  );
}
