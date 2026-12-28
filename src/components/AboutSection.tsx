import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { OdometerNumber, ScrollIlluminatedLineup } from './aceternity/TextGenerateEffect';
import { WordRevealHeading } from './motion/EditorialPrimitives';
import { ParticleChamberMorph } from './ParticleChamberMorph';
import { useIsTouchDevice } from '../hooks/useIsMobileViewport';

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
  const prefersReducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const leftCopyY = useTransform(sectionProgress, [0, 1], [14, -14]);

  const disableScrub = Boolean(prefersReducedMotion || isTouch);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative z-10 mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* Soft brown-gold radial glow behind stats, fading fully to black */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-0 h-80 w-80 sm:h-96 sm:w-96"
        style={{
          background:
            'radial-gradient(circle, rgba(132, 92, 42, 0.11) 0%, transparent 70%)',
        }}
      />

      {/* Open Two-Column Boxless Editorial Mandate (Zero divider lines, Zero borders) */}
      <div className="relative grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
        <motion.div
          style={disableScrub ? undefined : { y: leftCopyY }}
          className="lg:col-span-6"
        >
          <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
            01 // THE DIPLOMATIC MANDATE
          </p>
          <WordRevealHeading
            text="About Aurora Summit 1.0"
            as="h2"
            className="mt-4 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F4E9D2] sm:text-5xl [text-wrap:balance]"
          />

          <div className="mt-7 space-y-5">
            <p className="font-serif text-xl leading-relaxed text-[#F4E9D2] sm:text-2xl">
              Built around the theme{' '}
              <span className="italic text-[#C9A84C]">A Constellation of Voices</span>, Aurora Summit
              1.0 unites bold speakers, investigative journalists, and crisis strategists under one
              celestial roof.
            </p>
            <p className="text-sm leading-relaxed text-[#B6A38C] sm:text-base">
              Across two days of rigorous committee debate, live forensic mystery solving, franchise
              auction war-rooms, and parliamentary negotiation, delegates move beyond scripted
              speeches to craft real consensus. Every chamber is backed by curated background
              guides, seasoned executive boards, and unforgettable social nights.
            </p>
          </div>
        </motion.div>

        <div className="space-y-8 lg:col-span-6 lg:pt-8 sm:space-y-10">
          {MANDATE_STATS.map((stat) => (
            <div
              key={stat.index}
              className="flex items-baseline justify-between gap-6"
            >
              <div className="flex items-baseline gap-4 sm:gap-6">
                <span className="font-mono text-xs tracking-[0.18em] text-[#C9A84C]">
                  {stat.index}
                </span>
                <div>
                  <h3 className="text-sm font-medium tracking-wide text-[#F4E9D2] sm:text-base">
                    {stat.label}
                  </h3>
                  <p className="mt-1 text-xs text-[#B6A38C]">{stat.caption}</p>
                </div>
              </div>

              <div
                className={`shrink-0 font-serif text-4xl font-medium sm:text-5xl lg:text-6xl ${
                  stat.accent ? 'text-[#C9A84C]' : 'text-[#F4E9D2]'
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
      </div>

      {/* Open Chamber Lineup Strip (Separated by spacing & type scale, zero lines) */}
      <div className="mt-14 pt-6 text-center sm:mt-16">
        <p className="font-mono text-[11px] font-medium tracking-[0.24em] uppercase text-[#B6A38C]">
          Featuring Chambers
        </p>
        <ParticleChamberMorph />
        <ScrollIlluminatedLineup items={STARRING_CHAMBERS} />
      </div>
    </section>
  );
});
