import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MagneticInteractive, MaskedLine } from './motion/EditorialPrimitives';
import { useIsTouchDevice } from '../hooks/useIsMobileViewport';

/** Toggle to false to hide the live searchlight reveal under the drone. */
export const APPLICATIONS_LIVE = true;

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
  const [searchlightLit, setSearchlightLit] = useState(Boolean(prefersReducedMotion));

  useEffect(() => {
    if (!APPLICATIONS_LIVE) return;
    if (prefersReducedMotion) {
      setSearchlightLit(true);
      return;
    }

    const handleSearchlight = (e: Event) => {
      const detail = (e as CustomEvent<{ lit?: boolean }>).detail;
      if (detail?.lit) setSearchlightLit(true);
    };
    window.addEventListener('aurora:drone-searchlight', handleSearchlight);

    // Failsafe timer in case WebGL takes longer or is unavailable
    const fallbackTimer = window.setTimeout(() => setSearchlightLit(true), 1250);
    return () => {
      window.removeEventListener('aurora:drone-searchlight', handleSearchlight);
      window.clearTimeout(fallbackTimer);
    };
  }, [prefersReducedMotion]);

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
      className="relative flex w-full flex-col items-center overflow-hidden px-4 pt-[128px] pb-8 text-center sm:px-6 sm:pt-[156px] sm:pb-12 lg:px-8 lg:pt-[172px] lg:pb-14"
    >
      {/* Drone Searchlight Reveal Zone Directly Below the Hovering Drone */}
      {APPLICATIONS_LIVE ? (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={searchlightLit ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 mb-4 flex min-h-[54px] items-center justify-center sm:mb-6"
        >
          {/* Soft Gold Searchlight Pool (no box, no border, no pill) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-16 -inset-y-6"
            style={{
              background:
                'radial-gradient(ellipse 68% 68% at 50% 45%, rgba(244, 233, 210, 0.16) 0%, rgba(201, 168, 76, 0.11) 42%, transparent 74%)',
            }}
          />

          <a
            href="/apply"
            onClick={(e) => {
              e.preventDefault();
              onRegisterClick();
            }}
            className="group relative inline-flex flex-col items-center gap-0.5 px-4 py-1 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]"
          >
            <span className="font-serif text-base font-medium tracking-wide text-[#E6D399] sm:text-lg">
              Delegate Applications are LIVE
            </span>
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#C9A84C] transition-colors group-hover:text-[#F4E9D2] sm:text-xs">
              Open your file &rarr;
            </span>
          </a>
        </motion.div>
      ) : (
        <div aria-hidden="true" className="h-8 sm:h-10" />
      )}

      {/* Subtle Warm Brown-Gold Floor Glow fading fully into #080604 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64"
        style={{
          background:
            'radial-gradient(ellipse 62% 72% at 50% 88%, rgba(132, 92, 42, 0.14), rgba(62, 38, 18, 0.05) 45%, transparent 74%)',
        }}
      />

      <motion.div
        style={disableScrub ? undefined : { opacity: heroOpacity, y: textY }}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center will-change-transform"
      >
        <p className="font-mono text-[10px] font-medium tracking-[0.22em] uppercase text-[#C9A84C] sm:text-[11px]">
          Aurora Summit 1.0 · Model United Nations
        </p>

        {/* "The Aurora Summit —" in cream + "A Constellation of Voices" in large gold italic */}
        <h1 className="mt-2.5 max-w-5xl font-serif text-[clamp(2.25rem,7vw,6rem)] leading-[0.98] font-medium tracking-[-0.025em] text-[#F4E9D2] [text-wrap:balance]">
          <MaskedLine delay={0.08}>The Aurora Summit —</MaskedLine>
          <MaskedLine delay={0.18} className="mt-1">
            <span className="hero-gold-shimmer inline-block italic font-normal">
              A Constellation of Voices
            </span>
          </MaskedLine>
        </h1>

        <p className="mt-4 font-mono text-[11px] tracking-[0.16em] text-[#F4E9D2]/72 sm:mt-5 sm:text-xs">
          Date and venue: to be announced
        </p>

        <div className="mt-5 sm:mt-6">
          <MagneticInteractive>
            <button
              type="button"
              onClick={onRegisterClick}
              className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#C9A84C] via-[#F4E9D2] to-[#C9A84C] px-8 py-3 text-sm font-semibold tracking-wide text-[#080604] whitespace-nowrap shrink-0 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4E9D2]"
            >
              <span>Delegate Registration</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </MagneticInteractive>
        </div>

        <button
          type="button"
          onClick={onPlayGameClick}
          className="mt-3.5 inline-flex min-h-[36px] items-center font-mono text-[11px] font-medium tracking-[0.18em] uppercase text-[#C9A84C]/90 transition-colors hover:text-[#F4E9D2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]"
        >
          Play Aurora Ascent
        </button>
      </motion.div>
    </section>
  );
}
