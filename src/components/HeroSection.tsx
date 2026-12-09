import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { BRAND_ASSETS } from '../data/committees';
import { MagneticInteractive, MaskedLine } from './motion/EditorialPrimitives';
import { useIsTouchDevice } from '../hooks/useIsMobileViewport';

interface HeroSectionProps {
  onRegisterClick: () => void;
  onPlayGameClick: () => void;
  onExploreAbout?: () => void;
}

export function HeroSection({
  onRegisterClick,
  onPlayGameClick,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const textY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.2]);
  const disableScrub = Boolean(prefersReducedMotion || isTouch);

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative flex min-h-[88svh] w-full flex-col items-center justify-center overflow-hidden bg-black/40 px-4 pt-20 pb-10 text-center sm:px-6 sm:pt-24 sm:pb-12 lg:px-8"
    >
      <motion.div
        style={disableScrub ? undefined : { opacity: heroOpacity, y: textY }}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center will-change-transform"
      >
        {/* Large Centred Crest Logo with Rotating Concentric Rings */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, scale: 0.9, rotate: -10 }
          }
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex h-36 w-36 items-center justify-center sm:h-52 sm:w-52 lg:h-60 lg:w-60"
        >
          {/* Soft Gold Orbital Glow behind Logo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(201, 168, 76, 0.22) 0%, rgba(201, 168, 76, 0.06) 44%, transparent 72%)',
            }}
          />

          {/* Outer Orbital Ring (Clockwise) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-full border border-[#C9A84C]/35 ${
              prefersReducedMotion ? '' : 'animate-[spin_32s_linear_infinite]'
            }`}
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#E6D399] shadow-[0_0_10px_rgba(230,211,153,0.9)]" />
            <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#C9A84C]" />
          </div>

          {/* Middle Dashed Orbital Ring (Counter-Clockwise) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-3 rounded-full border border-dashed border-[#E6D399]/35 sm:inset-4 ${
              prefersReducedMotion ? '' : 'animate-[spin_22s_linear_infinite_reverse]'
            }`}
          />

          {/* Inner Precision Hairline Ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-5 rounded-full border border-[#C9A84C]/45 sm:inset-7"
          />

          {/* Centred Aurora Summit Circular Logo */}
          <img
            src={BRAND_ASSETS.logo}
            alt="The Aurora Summit 1.0 Crest"
            referrerPolicy="no-referrer"
            className="relative h-24 w-24 rounded-full object-cover shadow-[0_0_50px_rgba(201,168,76,0.22)] sm:h-34 sm:w-34 lg:h-40 lg:w-40"
          />
        </motion.div>

        <p className="mt-5 font-mono text-[10px] font-medium tracking-[0.24em] uppercase text-[#C9A84C] sm:mt-7 sm:text-[11px]">
          Aurora Summit 1.0 · Model United Nations
        </p>

        {/* "The Aurora Summit —" in cream + "A Constellation of Voices" in large gold italic */}
        <h1 className="mt-2.5 max-w-5xl font-serif text-[clamp(2.2rem,6.6vw,5.5rem)] leading-[1.02] font-medium tracking-[-0.02em] text-[#F3EFE6] [text-wrap:balance]">
          <MaskedLine delay={0.08}>The Aurora Summit —</MaskedLine>
          <MaskedLine delay={0.18} className="mt-1">
            <span className="hero-gold-shimmer inline-block italic font-normal">
              A Constellation of Voices
            </span>
          </MaskedLine>
        </h1>

        <p className="mt-4 font-mono text-[11px] tracking-[0.16em] text-[#F3EFE6]/72 sm:mt-5 sm:text-xs">
          Date and venue: to be announced
        </p>

        <div className="mt-5 sm:mt-7">
          <MagneticInteractive>
            <button
              type="button"
              onClick={onRegisterClick}
              className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#C9A84C] via-[#F4E9D2] to-[#C9A84C] px-8 py-3 text-sm font-semibold tracking-wide text-black whitespace-nowrap shrink-0 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4E9D2]"
            >
              <span>Delegate Registration</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </MagneticInteractive>
        </div>

        <button
          type="button"
          onClick={onPlayGameClick}
          className="mt-3 inline-flex min-h-[36px] items-center font-mono text-[11px] font-medium tracking-[0.18em] uppercase text-[#C9A84C]/90 transition-colors hover:text-[#F4E9D2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]"
        >
          Play Aurora Ascent
        </button>
      </motion.div>
    </section>
  );
}
