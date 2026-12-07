import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { OdometerNumber, ScrollIlluminatedLineup } from './aceternity/TextGenerateEffect';

const AuroraAstrolabe3D = lazy(() => import('./three/AuroraAstrolabe3D'));

const STARRING_CHAMBERS = ['UNEP', 'UNCSW', 'IPL', 'CBI', 'IPC', 'AIPPM', 'SURPRISE'];

export const AboutSection = React.memo(function AboutSection() {
  const globeContainerRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoadGlobe, setShouldLoadGlobe] = useState(false);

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

  return (
    <section
      id="about"
      className="relative z-10 mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-32"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14"
      >
        {/* Left 7 Columns: Unboxed Architectural Split */}
        <div className="lg:col-span-7">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
            01 · The Diplomatic Mandate
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-[1.12] font-medium tracking-tight text-[#F3EFE6] sm:text-4xl lg:text-5xl [text-wrap:balance]">
            About Aurora Summit 1.0
          </h2>

          <div className="mt-7 space-y-5">
            <p className="font-serif text-xl leading-relaxed text-[#F3EFE6] sm:text-2xl">
              Built around the theme{' '}
              <span className="italic text-[#E6D399]">A Constellation of Voices</span>, Aurora Summit
              1.0 unites bold speakers, investigative journalists, and crisis strategists under one
              celestial roof.
            </p>
            <p className="max-w-2xl text-sm leading-relaxed text-[#9A958C] sm:text-base">
              Across two days of rigorous committee debate, live forensic mystery solving, franchise
              auction war-rooms, and parliamentary negotiation, delegates move beyond scripted
              speeches to craft real consensus. Every chamber is backed by curated background
              guides, seasoned executive boards, and unforgettable social nights.
            </p>
          </div>

          {/* 3-Column Numbered Hairline Stats */}
          <div className="mt-10 grid grid-cols-3 border-t border-white/[0.08] pt-7">
            <div className="pr-4">
              <div className="font-serif text-3xl font-medium text-[#E6D399] sm:text-4xl">
                <OdometerNumber target={6} suffix="+" />
              </div>
              <div className="mt-1.5 text-[11px] leading-snug text-[#9A958C] sm:text-xs">
                6 Chambers &amp; Surprise Committees
              </div>
            </div>

            <div className="border-l border-white/[0.08] px-4 sm:px-6">
              <div className="font-serif text-3xl font-medium text-[#F3EFE6] sm:text-4xl">
                <OdometerNumber target={260} suffix="+" />
              </div>
              <div className="mt-1.5 text-[11px] leading-snug text-[#9A958C] sm:text-xs">
                Delegate Seats
              </div>
            </div>

            <div className="border-l border-white/[0.08] pl-4 sm:pl-6">
              <div className="font-serif text-3xl font-medium text-[#F3EFE6] sm:text-4xl">
                <OdometerNumber target={1} decimals={1} />
              </div>
              <div className="mt-1.5 text-[11px] leading-snug text-[#9A958C] sm:text-xs">
                Inaugural Edition
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Frameless 3D Astrolabe Viewport */}
        <div
          ref={globeContainerRef}
          className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#09090D]/60 lg:col-span-5"
        >
          {shouldLoadGlobe ? (
            <Suspense
              fallback={
                <div className="flex h-[320px] items-center justify-center text-[11px] tracking-[0.22em] uppercase text-[#9A958C] sm:h-[380px]">
                  Loading 3D Astrolabe
                </div>
              }
            >
              <AuroraAstrolabe3D />
            </Suspense>
          ) : (
            <div className="flex h-[320px] items-center justify-center text-[11px] tracking-[0.22em] uppercase text-[#9A958C] sm:h-[380px]">
              Initializing 3D Astrolabe
            </div>
          )}
        </div>
      </motion.div>

      {/* Hairline Chamber Index Strip */}
      <div className="mt-16 border-y border-white/[0.08] py-4 text-center">
        <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#9A958C]">
          Featuring Chambers
        </p>
        <ScrollIlluminatedLineup items={STARRING_CHAMBERS} />
      </div>
    </section>
  );
});
