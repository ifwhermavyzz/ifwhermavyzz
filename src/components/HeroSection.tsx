import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { BRAND_ASSETS } from '../data/committees';
import type { Committee } from '../data/committees';
import { EVENT_INFO } from '../eventInfo';
import { MagneticInteractive, MaskedLine } from './motion/EditorialPrimitives';
import ConstellationOfVoices from './three/ConstellationOfVoices';

interface CountdownRemaining {
  days: number;
  hours: number;
  minutes: number;
  isLive: boolean;
}

function getCountdownRemaining(targetIso: string): CountdownRemaining {
  const targetMs = Date.parse(targetIso);
  if (!Number.isFinite(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, isLive: false };
  }
  const diffMs = Math.max(0, targetMs - Date.now());
  if (diffMs === 0) {
    return { days: 0, hours: 0, minutes: 0, isLive: true };
  }
  const totalMinutes = Math.floor(diffMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return { days, hours, minutes, isLive: false };
}

interface HeroSectionProps {
  onRegisterClick: () => void;
  onPlayGameClick?: () => void;
  onExploreAbout?: () => void;
  onSelectCommittee?: (committeeId: Committee['id']) => void;
  paused?: boolean;
  introReady?: boolean;
}

export function HeroSection({
  onRegisterClick,
  paused = false,
  introReady = true,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [countdown, setCountdown] = useState<CountdownRemaining>(() =>
    getCountdownRemaining(EVENT_INFO.startIsoIst)
  );

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const constellationOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [0.2, 0.04, 0]);

  useEffect(() => {
    const updateCountdown = () => {
      setCountdown(getCountdownRemaining(EVENT_INFO.startIsoIst));
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsHeroInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setIsHeroInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const crestTapRef = useRef<{ count: number; lastTap: number }>({
    count: 0,
    lastTap: 0,
  });

  const handleCrestTap = () => {
    const now = Date.now();
    if (now - crestTapRef.current.lastTap > 2000) {
      crestTapRef.current.count = 1;
    } else {
      crestTapRef.current.count += 1;
    }
    crestTapRef.current.lastTap = now;

    if (crestTapRef.current.count >= 5) {
      crestTapRef.current.count = 0;
      crestTapRef.current.lastTap = 0;
      window.dispatchEvent(new CustomEvent('aurora:open-easter-egg'));
    }
  };

  const handleOpenMiniAi = () => {
    window.dispatchEvent(new CustomEvent('aurora:open-mini-ai'));
  };

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative flex min-h-[680px] w-full flex-col items-center justify-center overflow-hidden bg-black px-4 pt-20 pb-14 sm:min-h-[100svh] sm:px-6 sm:pt-28 sm:pb-20"
    >
      {/* Very faint ConstellationOfVoices background layer (0.2 opacity fading to 0 on scroll) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{ opacity: constellationOpacity }}
      >
        <ConstellationOfVoices
          paused={paused || !isHeroInView}
          heroRef={heroRef}
          baseOpacity={1}
          fadeOnScroll={false}
          disablePointerEffects
        />
      </motion.div>

      {/* Ambient Drifting Golden Cloud / Nebula Mist (pure GPU CSS gradients, zero lag) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        <div
          className="aurora-cloud-drift-a absolute -top-24 -left-1/4 h-[68%] w-[85%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse 65% 58% at 50% 50%, rgba(201, 148, 62, 0.14) 0%, rgba(112, 66, 24, 0.06) 46%, transparent 74%)',
          }}
        />
        <div
          className="aurora-cloud-drift-b absolute -right-1/4 bottom-[-12%] h-[62%] w-[82%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(224, 176, 74, 0.11) 0%, rgba(92, 52, 18, 0.05) 48%, transparent 76%)',
          }}
        />
      </div>

      {/* Centered Editorial MUN Hero */}
      <motion.div
        initial={false}
        animate={
          prefersReducedMotion || introReady
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0.12, y: 18, scale: 0.97 }
        }
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center will-change-transform"
      >
        {/* Large Centred Aurora Summit Crest with Rotating Concentric Rings */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0.85, scale: 0.94 }}
          animate={{ opacity: 1, scale: introReady ? 1 : 0.96 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          onClick={handleCrestTap}
          className="relative flex h-28 w-28 select-none touch-manipulation items-center justify-center sm:h-36 sm:w-36 md:h-40 md:w-40"
        >
          {/* Ambient gold glow behind crest */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(201, 168, 76, 0.22) 0%, rgba(90, 55, 23, 0.09) 48%, transparent 74%)',
            }}
          />

          {/* Outer slowly rotating ring */}
          <motion.div
            aria-hidden="true"
            animate={prefersReducedMotion ? undefined : { rotate: 360 }}
            transition={
              prefersReducedMotion
                ? undefined
                : { duration: 38, repeat: Infinity, ease: 'linear' }
            }
            className="pointer-events-none absolute inset-0 rounded-full border border-dashed border-[#C9A84C]/35 will-change-transform"
          />

          {/* Inner counter-rotating orbital ring */}
          <motion.div
            aria-hidden="true"
            animate={prefersReducedMotion ? undefined : { rotate: -360 }}
            transition={
              prefersReducedMotion
                ? undefined
                : { duration: 26, repeat: Infinity, ease: 'linear' }
            }
            className="pointer-events-none absolute inset-2.5 rounded-full border border-[#F4E9D2]/22 sm:inset-3 will-change-transform"
          >
            <span className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#C9A84C]/80" />
            <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#F4E9D2]/60" />
          </motion.div>

          {!imgFailed ? (
            <img
              src={BRAND_ASSETS.logo}
              alt="Aurora Summit 1.0 Crest"
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImgFailed(true)}
              className="relative h-20 w-20 select-none rounded-full object-cover shadow-[0_18px_55px_rgba(0,0,0,0.92)] ring-1 ring-[#C9A84C]/35 sm:h-24 sm:w-24 md:h-28 md:w-28"
            />
          ) : (
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#C9A84C]/45 bg-[#120D08] font-serif text-2xl font-medium text-[#F4E9D2] sm:h-24 sm:w-24 md:h-28 md:w-28">
              AS
            </div>
          )}
        </motion.div>

        {/* 3-line Spaced Mono Eyebrow */}
        <p className="mt-6 font-mono text-[10px] leading-[1.9] font-medium tracking-[0.24em] uppercase text-[#C9A84C] sm:mt-7 sm:text-[11px]">
          AURORA SUMMIT 1.0
          <br />
          MODEL UNITED NATIONS
          <br />
          6 CHAMBERS &amp; SURPRISE COMMITTEES
        </p>

        {/* Main Display Title */}
        <h1 className="mt-4 font-serif text-[clamp(2.25rem,5.4vw,4.4rem)] leading-[1.05] font-medium tracking-[-0.02em] text-[#F4E9D2] sm:mt-5">
          <MaskedLine delay={prefersReducedMotion ? 0 : 0.05}>
            The Aurora
          </MaskedLine>
          <MaskedLine delay={prefersReducedMotion ? 0 : 0.1}>
            Summit —
          </MaskedLine>
          <MaskedLine delay={prefersReducedMotion ? 0 : 0.16}>
            <span className="hero-gold-shimmer italic">A Constellation of Voices</span>
          </MaskedLine>
        </h1>

        {/* Editorial Event Date & City Display */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: prefersReducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 flex flex-col items-center sm:mt-7"
        >
          <div
            aria-hidden="true"
            className="h-px w-24 bg-gradient-to-r from-transparent via-[#C9A84C]/45 to-transparent sm:w-32"
          />

          <div className="px-2 py-3 text-center sm:py-3.5">
            <p className="font-display-tall text-[clamp(1.75rem,6.4vw,2.7rem)] leading-none font-normal tracking-[0.06em] uppercase text-[#E6D399] whitespace-nowrap drop-shadow-[0_0_18px_rgba(201,168,76,0.28)]">
              {EVENT_INFO.datesDisplay}
            </p>
            <p className="mt-2 flex flex-wrap items-baseline justify-center gap-x-2 text-base leading-snug sm:text-lg">
              <span className="font-serif font-medium tracking-[0.05em] text-[#F4E9D2]/95">
                {EVENT_INFO.city}
              </span>
              <span aria-hidden="true" className="text-[#C9A84C]/55">
                ·
              </span>
              <span className="font-serif italic text-[#B6A38C]">
                {EVENT_INFO.venueStatus === 'TBD'
                  ? 'Venue to be announced'
                  : EVENT_INFO.venueStatus}
              </span>
            </p>
          </div>

          <div
            aria-hidden="true"
            className="h-px w-24 bg-gradient-to-r from-transparent via-[#C9A84C]/45 to-transparent sm:w-32"
          />
        </motion.div>

        {/* Editorial Lead Copy */}
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#B6A38C] sm:mt-6 sm:text-base">
          Convene beneath celestial gold across UNEP, UNCSW, IPL, CBI, IPC, and AIPPM — where
          diplomacy, crisis strategy, and editorial storytelling meet.
        </p>

        {/* Primary & Secondary Action Row */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5 sm:mt-8 sm:gap-4">
          <MagneticInteractive>
            <button
              type="button"
              onClick={onRegisterClick}
              className="group relative inline-flex min-h-[46px] items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#C9A84C] via-[#F4E9D2] to-[#C9A84C] px-7 py-2.5 text-xs font-semibold tracking-wide text-black whitespace-nowrap shrink-0 transition-transform duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4E9D2] sm:min-h-[48px] sm:px-8 sm:text-sm"
            >
              <span
                aria-hidden="true"
                className="shimmer-sweep-bar pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
              />
              <span className="relative">Delegate Registration</span>
              <ArrowUpRight className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </MagneticInteractive>

          <MagneticInteractive>
            <button
              type="button"
              onClick={handleOpenMiniAi}
              className="group inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#C9A84C]/40 bg-black/55 px-6 py-2.5 text-xs font-medium tracking-wide text-[#F4E9D2] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#C9A84C] hover:bg-[#16100B] hover:text-[#E6D399] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:min-h-[48px] sm:px-7 sm:text-sm"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-[#C9A84C] transition-transform duration-200 group-hover:rotate-12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M12 3L14.2 9.8L21 12L14.2 14.2L12 21L9.8 14.2L3 12L9.8 9.8L12 3Z" />
              </svg>
              <span>Mini Aura AI</span>
            </button>
          </MagneticInteractive>
        </div>

        {/* Understated IST Countdown */}
        <p className="mt-5 font-serif text-sm italic tracking-[0.04em] text-[#B6A38C]/85 tabular-nums sm:mt-6">
          {countdown.isLive
            ? 'Opening Session · IST'
            : `${countdown.days} days · ${String(countdown.hours).padStart(2, '0')} hrs · ${String(countdown.minutes).padStart(2, '0')} mins to gavel`}
        </p>
      </motion.div>
    </section>
  );
}
