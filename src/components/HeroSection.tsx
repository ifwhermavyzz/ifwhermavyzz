import { useRef } from 'react';
import { ArrowDown, ArrowUpRight, Gamepad2 } from 'lucide-react';
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import { BRAND_ASSETS, type Committee } from '../data/committees';
import { MagneticInteractive, MaskedLine } from './motion/EditorialPrimitives';
import { useIsTouchDevice } from '../hooks/useIsMobileViewport';
import ConstellationOfVoices from './three/ConstellationOfVoices';

interface HeroSectionProps {
  onRegisterClick: () => void;
  onPlayGameClick: () => void;
  onExploreAbout: () => void;
  onSelectCommittee?: (id: Committee['id']) => void;
  paused?: boolean;
}

export function HeroSection({
  onRegisterClick,
  onPlayGameClick,
  onExploreAbout,
  paused = false,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();
  const isHeroInView = useInView(heroRef, { amount: 0.05 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const crestY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -32]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.88], [1, 0.14]);

  const bgOpacity = useTransform(scrollYProgress, [0, 0.7], [0.2, 0]);

  const disableScrub = Boolean(prefersReducedMotion || isTouch);

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative flex min-h-[calc(100dvh-5rem)] w-full flex-col items-center justify-center overflow-hidden px-4 pt-2 pb-6 sm:min-h-[calc(100dvh-6rem)] sm:px-6 sm:pt-4 sm:pb-10 lg:px-8"
    >
      {/* Very faint neural network layer behind the classic hero */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: disableScrub ? 0.2 : bgOpacity }}
        className="pointer-events-none absolute inset-0 z-0"
      >
        <ConstellationOfVoices paused={paused || !isHeroInView} heroRef={heroRef} />
      </motion.div>

      <motion.div
        style={disableScrub ? undefined : { opacity: heroOpacity }}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center text-center"
      >
        {/* Crest centered inside subtle 1px halo — fades and rotates in once on load */}
        <motion.div
          style={disableScrub ? undefined : { y: crestY }}
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, rotate: -32, scale: 0.88 }
          }
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          transition={{ duration: 0.95, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-3 flex h-18 w-18 items-center justify-center will-change-transform sm:mb-5 sm:h-32 sm:w-32"
        >
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 180 180"
            animate={
              prefersReducedMotion || !isHeroInView ? undefined : { rotate: 360 }
            }
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <circle
              cx="90"
              cy="90"
              r="86"
              fill="none"
              stroke="rgba(255, 255, 255, 0.10)"
              strokeWidth="1"
            />
            <circle
              cx="90"
              cy="90"
              r="86"
              fill="none"
              stroke="rgba(201, 168, 76, 0.55)"
              strokeWidth="1"
              strokeDasharray="72 468"
              strokeLinecap="round"
            />
            <circle
              cx="90"
              cy="90"
              r="74"
              fill="none"
              stroke="rgba(201, 168, 76, 0.22)"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
            <line x1="90" y1="0" x2="90" y2="8" stroke="#C9A84C" strokeWidth="1" />
            <line x1="90" y1="172" x2="90" y2="180" stroke="#C9A84C" strokeWidth="1" />
            <line x1="0" y1="90" x2="8" y2="90" stroke="#C9A84C" strokeWidth="1" />
            <line x1="172" y1="90" x2="180" y2="90" stroke="#C9A84C" strokeWidth="1" />
          </motion.svg>

          <img
            src={BRAND_ASSETS.logo}
            alt="Aurora Summit 1.0 Official Crest"
            referrerPolicy="no-referrer"
            className="relative h-14 w-14 rounded-full border border-[#C9A84C]/50 object-cover sm:h-24 sm:w-24"
          />
        </motion.div>

        <motion.div
          style={disableScrub ? undefined : { y: textY }}
          className="flex flex-col items-center"
        >
          {/* Mono Micro Metadata */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="mb-2.5 flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#C9A84C] sm:mb-4 sm:gap-2.5 sm:text-[11px] sm:tracking-[0.22em]"
          >
            <span>Aurora Summit 1.0</span>
            <span className="text-[#9A958C]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#9A958C]">Model United Nations</span>
            <span className="text-[#9A958C]" aria-hidden="true">
              ·
            </span>
            <span>6 Chambers &amp; Surprise Committees</span>
          </motion.div>

          {/* Oversized Editorial Display Headline rising line by line from mask */}
          <h1 className="max-w-5xl font-serif text-[clamp(2.35rem,6.8vw,5.75rem)] leading-[0.98] font-medium tracking-[-0.03em] text-[#F3EFE6] [text-wrap:balance]">
            <MaskedLine delay={0.22}>The Aurora Summit —</MaskedLine>
            <MaskedLine delay={0.36} className="mt-1">
              <span className="hero-gold-shimmer inline-block italic font-normal">
                A Constellation
              </span>
            </MaskedLine>
            <MaskedLine delay={0.5} className="mt-0.5">
              <span className="hero-gold-shimmer inline-block italic font-normal">
                of Voices
              </span>
            </MaskedLine>
          </h1>

          <motion.p
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3.5 max-w-xl text-xs leading-relaxed text-[#9A958C] sm:mt-5 sm:text-base"
          >
            Convene beneath celestial gold across UNEP, UNCSW, IPL, CBI, IPC, and AIPPM—where
            diplomacy, crisis strategy, and editorial storytelling meet.
          </motion.p>

          <motion.p
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-2 font-mono text-[11px] tracking-[0.16em] text-[#C9A84C]/90 sm:mt-3"
          >
            Date and venue: to be announced
          </motion.p>

          {/* Primary & Secondary Actions */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.78, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:mt-7 sm:gap-4"
          >
            <MagneticInteractive>
              <button
                type="button"
                onClick={onRegisterClick}
                className="group inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A84C] via-[#E6D399] to-[#B59238] px-7 py-3 text-sm font-semibold text-[#060608] whitespace-nowrap shrink-0 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D399]"
              >
                <span>Delegate Registration</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </MagneticInteractive>

            <MagneticInteractive>
              <button
                type="button"
                onClick={onPlayGameClick}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/[0.14] bg-[#0B0B10]/80 px-6 py-3 text-sm font-medium text-[#F3EFE6] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#C9A84C]/60 hover:text-[#E6D399] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
              >
                <Gamepad2 className="h-4 w-4 text-[#C9A84C]" />
                <span>Play Aurora Ascent</span>
              </button>
            </MagneticInteractive>
          </motion.div>

          <MagneticInteractive strength={0.14}>
            <motion.button
              type="button"
              onClick={onExploreAbout}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.98 }}
              aria-label="Scroll to About section"
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 px-4 py-2 font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#9A958C] transition-colors hover:text-[#E6D399] sm:mt-7"
            >
              <span>Scroll to Explore</span>
              <ArrowDown className="h-3.5 w-3.5 text-[#C9A84C]" />
            </motion.button>
          </MagneticInteractive>
        </motion.div>
      </motion.div>
    </section>
  );
}
