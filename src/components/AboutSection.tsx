import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { OdometerNumber, ScrollIlluminatedLineup } from './aceternity/TextGenerateEffect';
import { MaskedLine } from './motion/EditorialPrimitives';
import { useIsTouchDevice } from '../hooks/useIsMobileViewport';

const AuroraAstrolabe3D = lazy(() => import('./three/AuroraAstrolabe3D'));

const STARRING_CHAMBERS = ['UNEP', 'UNCSW', 'IPL', 'CBI', 'IPC', 'AIPPM', 'SURPRISE'];

const MANDATE_STATS: {
  index: string;
  target: number;
  suffix?: string;
  decimals?: number;
  label: string;
  caption: string;
  accent?: boolean;
}[] = [
  {
    index: '01',
    target: 6,
    suffix: '+',
    label: 'Chambers & Surprise Committees',
    caption: 'Six announced councils plus mystery expansions',
    accent: true,
  },
  {
    index: '02',
    target: 260,
    suffix: '+',
    label: 'Delegate Seats',
    caption: 'Across UN, parliamentary, crisis, press, and auction floors',
  },
  {
    index: '03',
    target: 1,
    decimals: 1,
    label: 'Inaugural Edition',
    caption: 'A Constellation of Voices · 2026 Conclave',
  },
];

export const AboutSection = React.memo(function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const globeContainerRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoadGlobe, setShouldLoadGlobe] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const leftCopyY = useTransform(sectionProgress, [0, 1], [18, -18]);

  const { scrollYProgress: globeProgress } = useScroll({
    target: globeContainerRef,
    offset: ['start end', 'center center'],
  });
  const globeScale = useTransform(globeProgress, [0, 1], [0.88, 1]);

  useEffect(() => {
    const el = globeContainerRef.current;
    if (!el || shouldLoadGlobe) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadGlobe(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoadGlobe]);

  const disableScrub = Boolean(prefersReducedMotion || isTouch);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative z-10 mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-32"
    >
      {/* Open Two-Column Boxless Architectural Mandate */}
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left 6 Columns: Editorial Mandate with Subtle Scroll Parallax */}
        <motion.div
          style={disableScrub ? undefined : { y: leftCopyY }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
            01 // THE DIPLOMATIC MANDATE
          </p>
          <MaskedLine delay={0.08}>
            <h2 className="mt-4 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F3EFE6] sm:text-5xl [text-wrap:balance]">
              About Aurora Summit 1.0
            </h2>
          </MaskedLine>

          <div className="mt-7 space-y-5">
            <p className="font-serif text-xl leading-relaxed text-[#F3EFE6] sm:text-2xl">
              Built around the theme{' '}
              <span className="italic text-[#E6D399]">A Constellation of Voices</span>, Aurora Summit
              1.0 unites bold speakers, investigative journalists, and crisis strategists under one
              celestial roof.
            </p>
            <p className="text-sm leading-relaxed text-[#9A958C] sm:text-base">
              Across two days of rigorous committee debate, live forensic mystery solving, franchise
              auction war-rooms, and parliamentary negotiation, delegates move beyond scripted
              speeches to craft real consensus. Every chamber is backed by curated background
              guides, seasoned executive boards, and unforgettable social nights.
            </p>
          </div>
        </motion.div>

        {/* Right 6 Columns: Numbered 1px Hairline Rows (Zero Box Backgrounds) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 lg:pt-8"
        >
          <div>
            {MANDATE_STATS.map((stat) => (
              <div
                key={stat.index}
                className="flex items-baseline justify-between gap-6 border-t border-white/[0.1] py-6 last:border-b sm:py-7"
              >
                <div className="flex items-baseline gap-4 sm:gap-6">
                  <span className="font-mono text-xs tracking-[0.18em] text-[#C9A84C]">
                    {stat.index}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium tracking-wide text-[#F3EFE6] sm:text-base">
                      {stat.label}
                    </h3>
                    <p className="mt-1 text-xs text-[#9A958C]">{stat.caption}</p>
                  </div>
                </div>

                <div
                  className={`shrink-0 font-serif text-3xl font-medium sm:text-4xl lg:text-5xl ${
                    stat.accent ? 'text-[#E6D399]' : 'text-[#F3EFE6]'
                  }`}
                >
                  <OdometerNumber
                    target={stat.target}
                    suffix={stat.suffix}
                    decimals={stat.decimals}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Frameless 3D Astrolabe with Scroll-Scrubbed Scale Entrance */}
      <motion.div
        ref={globeContainerRef}
        style={disableScrub ? undefined : { scale: globeScale }}
        className="mx-auto mt-14 max-w-4xl will-change-transform sm:mt-16"
      >
        {shouldLoadGlobe ? (
          <Suspense
            fallback={
              <div className="flex h-[320px] items-center justify-center font-mono text-[11px] tracking-[0.22em] uppercase text-[#9A958C] sm:h-[380px]">
                Loading 3D Astrolabe
              </div>
            }
          >
            <AuroraAstrolabe3D />
          </Suspense>
        ) : (
          <div className="flex h-[320px] items-center justify-center font-mono text-[11px] tracking-[0.22em] uppercase text-[#9A958C] sm:h-[380px]">
            Initializing 3D Astrolabe
          </div>
        )}
      </motion.div>

      {/* Hairline Chamber Index Strip */}
      <div className="mt-12 border-y border-white/[0.09] py-4 text-center">
        <p className="font-mono text-[11px] font-medium tracking-[0.24em] uppercase text-[#9A958C]">
          Featuring Chambers
        </p>
        <ScrollIlluminatedLineup items={STARRING_CHAMBERS} />
      </div>
    </section>
  );
});
