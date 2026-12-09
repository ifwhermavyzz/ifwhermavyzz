import { useReducedMotion } from 'motion/react';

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
              ? 'mx-6 inline-flex items-center font-serif text-xl font-medium tracking-[0.18em] text-[#C9A84C]/78 whitespace-nowrap sm:text-3xl'
              : 'mx-6 inline-flex items-center font-serif text-sm font-medium tracking-[0.24em] text-[#F4E9D2]/42 whitespace-nowrap sm:text-lg'
          }
        >
          <span>{text}</span>
          <span
            aria-hidden="true"
            className={primary ? 'ml-10 text-[#F4E9D2]/50' : 'ml-10 text-[#C9A84C]/35'}
          >
            ✦
          </span>
        </span>
      ))}
    </div>
  );
}

/**
 * Borderless warm gold marquee band using continuous CSS animation on all devices,
 * running at half speed when prefers-reduced-motion is set.
 */
export function Marquee3D({
  text = 'AURORA SUMMIT 1.0 • A CONSTELLATION OF VOICES',
}: Marquee3DProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div
      aria-label={text}
      className="marquee-group relative w-full overflow-hidden bg-transparent py-5 sm:py-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-black to-transparent sm:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-black to-transparent sm:w-28"
      />

      <div className="space-y-2">
        <div
          style={{
            animationPlayState: 'running',
            animationDuration: prefersReducedMotion ? '60s' : '30s',
          }}
          className="animate-marquee-3d"
        >
          <MarqueeTrack text={text} primary prefix="r1-a" />
          <MarqueeTrack text={text} primary prefix="r1-b" />
        </div>

        <div
          style={{
            animationPlayState: 'running',
            animationDuration: prefersReducedMotion ? '76s' : '38s',
          }}
          className="animate-marquee-3d-reverse opacity-50"
        >
          <MarqueeTrack text={text} primary={false} prefix="r2-a" />
          <MarqueeTrack text={text} primary={false} prefix="r2-b" />
        </div>
      </div>
    </div>
  );
}
