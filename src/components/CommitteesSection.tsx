import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from 'motion/react';
import { ArrowUpRight, CheckCircle2, EyeOff, Lock, Sparkles, X } from 'lucide-react';
import { BRAND_ASSETS, COMMITTEES, Committee } from '../data/committees';
import { useIsDesktopViewport, useIsTouchDevice } from '../hooks/useIsMobileViewport';
import { MaskedLine } from './motion/EditorialPrimitives';

interface CommitteesSectionProps {
  onRegisterCommittee: (committeeId: Committee['id']) => void;
}

type WingRole = 'outer' | 'middle' | 'inner';

interface WingSlotConfig {
  id: Committee['id'];
  side: 'left' | 'right';
  role: WingRole;
  sizeClass: string;
  offsetClass: string;
  overlapClass: string;
  zClass: string;
  restRotateY: number;
  hudInsetClass: string;
}

const LEFT_WING_CONFIG: WingSlotConfig[] = [
  {
    id: 'IPL',
    side: 'left',
    role: 'outer',
    sizeClass: 'w-[210px] xl:w-[248px] h-[335px] xl:h-[395px]',
    offsetClass: '-mt-10',
    overlapClass: '',
    zClass: 'z-10',
    restRotateY: 10,
    hudInsetClass: 'bottom-3 left-3 right-11 xl:right-14',
  },
  {
    id: 'UNCSW',
    side: 'left',
    role: 'middle',
    sizeClass: 'w-[192px] xl:w-[224px] h-[300px] xl:h-[350px]',
    offsetClass: 'mt-10',
    overlapClass: '-ml-12 xl:-ml-16',
    zClass: 'z-20',
    restRotateY: 5,
    hudInsetClass: 'bottom-3 left-3 right-11 xl:right-14',
  },
  {
    id: 'UNEP',
    side: 'left',
    role: 'inner',
    sizeClass: 'w-[178px] xl:w-[204px] h-[272px] xl:h-[315px]',
    offsetClass: '-mt-2',
    overlapClass: '-ml-12 xl:-ml-16',
    zClass: 'z-30',
    restRotateY: 2,
    hudInsetClass: 'inset-x-3 bottom-3',
  },
];

const RIGHT_WING_CONFIG: WingSlotConfig[] = [
  {
    id: 'CBI',
    side: 'right',
    role: 'inner',
    sizeClass: 'w-[178px] xl:w-[204px] h-[272px] xl:h-[315px]',
    offsetClass: '-mt-2',
    overlapClass: '',
    zClass: 'z-30',
    restRotateY: -2,
    hudInsetClass: 'inset-x-3 bottom-3',
  },
  {
    id: 'IPC',
    side: 'right',
    role: 'middle',
    sizeClass: 'w-[192px] xl:w-[224px] h-[300px] xl:h-[350px]',
    offsetClass: 'mt-10',
    overlapClass: '-ml-12 xl:-ml-16',
    zClass: 'z-20',
    restRotateY: -5,
    hudInsetClass: 'bottom-3 right-3 left-11 xl:left-14',
  },
  {
    id: 'AIPPM',
    side: 'right',
    role: 'outer',
    sizeClass: 'w-[210px] xl:w-[248px] h-[335px] xl:h-[395px]',
    offsetClass: '-mt-10',
    overlapClass: '-ml-12 xl:-ml-16',
    zClass: 'z-10',
    restRotateY: -10,
    hudInsetClass: 'bottom-3 right-3 left-11 xl:left-14',
  },
];

const TOTAL_ANNOUNCED_SEATS = COMMITTEES.reduce((sum, c) => sum + c.delegatesCount, 0);

function ConstellationCenterpiece({ compact = false }: { compact?: boolean }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={`relative z-40 flex flex-col items-center text-center ${
        compact ? 'mb-8 px-4 pt-2' : 'mx-3 shrink-0 px-2 xl:mx-5'
      }`}
    >
      {/* Official Logo Inside Rotating 1px Brushed Gold Halo */}
      <div
        className={`relative flex items-center justify-center ${
          compact ? 'h-24 w-24' : 'h-32 w-32 xl:h-36 xl:w-36'
        }`}
      >
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 160 160"
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <circle
            cx="80"
            cy="80"
            r="76"
            fill="none"
            stroke="rgba(203, 162, 88, 0.40)"
            strokeWidth="1"
          />
          <circle
            cx="80"
            cy="80"
            r="76"
            fill="none"
            stroke="#cba258"
            strokeWidth="1"
            strokeDasharray="42 436"
            strokeLinecap="round"
          />
          <circle
            cx="80"
            cy="80"
            r="64"
            fill="none"
            stroke="rgba(203, 162, 88, 0.16)"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
        </motion.svg>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-full bg-[#cba258]/15 blur-xl"
        />

        <img
          src={BRAND_ASSETS.logo}
          alt="Aurora Summit Official Crest"
          referrerPolicy="no-referrer"
          className={`relative rounded-full border border-[#cba258]/45 object-cover shadow-[0_0_40px_-8px_rgba(203,162,88,0.45)] ${
            compact ? 'h-16 w-16' : 'h-20 w-20 xl:h-24 xl:w-24'
          }`}
        />
      </div>

      <h3
        className={`mt-4 font-serif font-medium tracking-tight text-[#f5f0e6] ${
          compact ? 'text-2xl sm:text-3xl' : 'text-2xl xl:text-[2rem]'
        }`}
      >
        Aurora Summit
      </h3>
      <p
        className={`font-serif italic text-[#cba258] ${
          compact ? 'text-base sm:text-lg' : 'text-sm xl:text-base'
        }`}
      >
        A Constellation of Voices
      </p>

      <p className="mt-2 font-mono text-[10px] tracking-[0.2em] uppercase text-[#9A958C] tabular-nums">
        {TOTAL_ANNOUNCED_SEATS}+ Seats · 6+ Chambers
      </p>
    </div>
  );
}

function DesktopWingCard({
  committee,
  config,
  parallaxY,
  isSelected,
  onSelect,
}: {
  committee: Committee;
  config: WingSlotConfig;
  parallaxY?: MotionValue<number>;
  isSelected: boolean;
  onSelect: (c: Committee) => void;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      style={prefersReducedMotion || !parallaxY ? undefined : { y: parallaxY }}
      className={`relative shrink-0 ${config.sizeClass} ${config.offsetClass} ${config.overlapClass} ${config.zClass} hover:z-50`}
    >
      {isSelected ? (
        <div aria-hidden="true" className="pointer-events-none h-full w-full opacity-0" />
      ) : (
        <motion.article
          layoutId={`chamber-shell-${committee.id}`}
          onClick={() => onSelect(committee)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(committee);
            }
          }}
          aria-label={`Inspect ${committee.acronym} — ${committee.name} dossier`}
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, y: 24, rotateY: config.restRotateY }
          }
          whileInView={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: 0, rotateY: config.restRotateY }
          }
          viewport={{ once: true, amount: 0.15 }}
          whileHover={
            prefersReducedMotion
              ? undefined
              : {
                  rotateY: 0,
                  scale: 1.06,
                  y: -12,
                }
          }
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="group relative h-full w-full cursor-pointer border-0 bg-transparent outline-none focus-visible:ring-1 focus-visible:ring-[#cba258]"
        >
          {/* Brushed Metallic Gold Hover Ambient Spotlight Behind Poster */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 -z-10 rounded-full bg-[radial-gradient(circle,rgba(203,162,88,0.34)_0%,transparent_70%)] opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
          />

          {/* Frameless 3D Poster Surface */}
          <motion.div
            layoutId={`chamber-poster-${committee.id}`}
            className="relative h-full w-full overflow-hidden rounded-2xl border-0 bg-transparent shadow-[0_28px_70px_-12px_rgba(0,0,0,0.95)]"
          >
            <img
              src={committee.posterUrl}
              alt={`${committee.acronym} - ${committee.name} Poster`}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060608]/80 via-transparent to-transparent"
            />

            {/* Minimal Frameless Glassmorphism HUD (Acronym + Seats + 2-Line Agenda) */}
            <div
              className={`pointer-events-none absolute ${config.hudInsetClass} rounded-xl bg-[#0a0806]/72 px-3.5 py-2.5 backdrop-blur-md transition-all duration-300 group-hover:inset-x-3`}
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-medium tracking-[0.16em] uppercase text-[#cba258] tabular-nums">
                <span>
                  {committee.acronym} · {committee.delegatesCount} Seats
                </span>
                <ArrowUpRight className="h-3 w-3 shrink-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
              </div>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#f5f0e6]">
                {committee.agenda}
              </p>
            </div>
          </motion.div>
        </motion.article>
      )}
    </motion.div>
  );
}

function MobileCarouselCard({
  committee,
  index,
  isSelected,
  onSelect,
}: {
  committee: Committee;
  index: number;
  isSelected: boolean;
  onSelect: (c: Committee) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const tiltClass = index % 2 === 0 ? '-rotate-2' : 'rotate-2';

  if (isSelected) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none h-[360px] w-[72vw] max-w-[270px] shrink-0 snap-center opacity-0 sm:w-[260px]"
      />
    );
  }

  return (
    <motion.article
      layoutId={`chamber-shell-${committee.id}`}
      onClick={() => onSelect(committee)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(committee);
        }
      }}
      aria-label={`Inspect ${committee.acronym} — ${committee.name} dossier`}
      whileTap={prefersReducedMotion ? undefined : { rotate: 0, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      className={`group relative h-[360px] w-[72vw] max-w-[270px] shrink-0 snap-center cursor-pointer border-0 bg-transparent outline-none transition-transform duration-300 focus-visible:rotate-0 focus-visible:ring-1 focus-visible:ring-[#cba258] sm:w-[260px] ${tiltClass}`}
    >
      <motion.div
        layoutId={`chamber-poster-${committee.id}`}
        className="relative h-full w-full overflow-hidden rounded-2xl border-0 bg-transparent shadow-[0_28px_70px_-12px_rgba(0,0,0,0.95)]"
      >
        <img
          src={committee.posterUrl}
          alt={`${committee.acronym} - ${committee.name} Poster`}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="h-full w-full object-cover object-center"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060608]/80 via-transparent to-transparent"
        />

        {/* Minimal Frameless Glassmorphism HUD */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-xl bg-[#0a0806]/72 px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-medium tracking-[0.16em] uppercase text-[#cba258] tabular-nums">
            <span>
              {committee.acronym} · {committee.delegatesCount} Seats
            </span>
            <ArrowUpRight className="h-3 w-3 shrink-0" />
          </div>
          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#f5f0e6]">
            {committee.agenda}
          </p>
        </div>
      </motion.div>
    </motion.article>
  );
}

export const CommitteesSection = React.memo(function CommitteesSection({
  onRegisterCommittee,
}: CommitteesSectionProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [selectedCommittee, setSelectedCommittee] = useState<Committee | null>(null);
  const [surpriseRevealed, setSurpriseRevealed] = useState(false);

  const isDesktop = useIsDesktopViewport();
  const isTouch = useIsTouchDevice();
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });

  const outerParallaxY = useTransform(scrollYProgress, [0, 1], [-28, 28]);
  const middleParallaxY = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const innerParallaxY = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  const getParallaxForRole = (role: WingRole): MotionValue<number> | undefined => {
    if (prefersReducedMotion || isTouch || !isDesktop) return undefined;
    if (role === 'outer') return outerParallaxY;
    if (role === 'middle') return middleParallaxY;
    return innerParallaxY;
  };

  useEffect(() => {
    if (!selectedCommittee) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCommittee(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCommittee]);

  return (
    <section
      id="committees"
      className="relative z-10 mx-auto w-full max-w-7xl overflow-x-clip px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      {/* Editorial Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="mb-10 flex flex-col justify-between gap-5 border-b border-white/[0.09] pb-8 md:flex-row md:items-end lg:mb-12"
      >
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#cba258]">
            02 // CHAMBERS OF DEBATE
          </p>
          <MaskedLine delay={0.06}>
            <h2 className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#f5f0e6] sm:text-5xl [text-wrap:balance]">
              The Committees
            </h2>
          </MaskedLine>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#9A958C]">
          Six official councils fanned in spatial orbit around Aurora Summit 1.0. Select any
          floating poster to inspect its full mandate and register.
        </p>
      </motion.div>

      <LayoutGroup id="spatial-constellation-committees">
        {/* Spatial Constellation Stage */}
        <div ref={stageRef} className="relative">
          {isDesktop ? (
            /* Desktop (>= 1024px): Overlapping Staggered Wings + Centerpiece */
            <div className="relative mx-auto flex min-h-[720px] max-w-7xl items-center justify-between px-6 [perspective:1400px]">
              {/* Huge Centered 1px Orbital Ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <motion.div
                  animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                  transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
                  className="h-[620px] w-[620px] rounded-full border border-[#cba258]/15 xl:h-[740px] xl:w-[740px]"
                />
                <motion.div
                  animate={prefersReducedMotion ? undefined : { rotate: -360 }}
                  transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
                  className="absolute h-[420px] w-[420px] rounded-full border border-dashed border-[#cba258]/12 xl:h-[490px] xl:w-[490px]"
                />
              </div>

              {/* Left Overlapping Wing (Outer -> Inner): IPL -> UNCSW -> UNEP */}
              <div className="relative flex items-center [perspective:1400px]">
                {LEFT_WING_CONFIG.map((config) => {
                  const committee = COMMITTEES.find((c) => c.id === config.id);
                  if (!committee) return null;
                  return (
                    <DesktopWingCard
                      key={committee.id}
                      committee={committee}
                      config={config}
                      parallaxY={getParallaxForRole(config.role)}
                      isSelected={selectedCommittee?.id === committee.id}
                      onSelect={setSelectedCommittee}
                    />
                  );
                })}
              </div>

              {/* Centerpiece Anchor */}
              <ConstellationCenterpiece />

              {/* Right Overlapping Wing (Mirrored Inner -> Outer): CBI -> IPC -> AIPPM */}
              <div className="relative flex items-center [perspective:1400px]">
                {RIGHT_WING_CONFIG.map((config) => {
                  const committee = COMMITTEES.find((c) => c.id === config.id);
                  if (!committee) return null;
                  return (
                    <DesktopWingCard
                      key={committee.id}
                      committee={committee}
                      config={config}
                      parallaxY={getParallaxForRole(config.role)}
                      isSelected={selectedCommittee?.id === committee.id}
                      onSelect={setSelectedCommittee}
                    />
                  );
                })}
              </div>
            </div>
          ) : (
            /* Mobile & Tablet (< 1024px): Centerpiece + Smooth Horizontal Snap-Scroll Carousel */
            <div className="relative">
              <ConstellationCenterpiece compact />

              <div
                className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
                {COMMITTEES.map((committee, idx) => (
                  <MobileCarouselCard
                    key={committee.id}
                    committee={committee}
                    index={idx}
                    isSelected={selectedCommittee?.id === committee.id}
                    onSelect={setSelectedCommittee}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Frameless Floating Classified Surprise Teaser */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="mx-auto mt-10 max-w-4xl lg:mt-16"
        >
          <div
            onMouseEnter={() => setSurpriseRevealed(true)}
            onMouseLeave={() => setSurpriseRevealed(false)}
            onClick={() => setSurpriseRevealed((v) => !v)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSurpriseRevealed((v) => !v);
              }
            }}
            aria-label="Classified Committee Surprise — Hover or tap to inspect"
            className="relative flex min-h-[220px] cursor-pointer flex-col items-center justify-center overflow-hidden border-0 bg-transparent p-8 text-center shadow-none sm:min-h-[260px] sm:p-12"
          >
            <img
              src={BRAND_ASSETS.eclipseSpaceBg}
              alt=""
              referrerPolicy="no-referrer"
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
                surpriseRevealed ? 'scale-105 opacity-35 blur-0' : 'opacity-20 blur-sm'
              }`}
              style={{
                maskImage:
                  'radial-gradient(ellipse 75% 70% at 50% 50%, black 30%, transparent 100%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 75% 70% at 50% 50%, black 30%, transparent 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060608]/80 via-[#060608]/45 to-[#060608]/90"
            />

            <div className="relative z-10 flex flex-col items-center">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition-all duration-300 ${
                  surpriseRevealed
                    ? 'border-[#cba258]/70 bg-transparent'
                    : 'border-white/[0.14] bg-transparent'
                }`}
              >
                {surpriseRevealed ? (
                  <Sparkles className="h-5 w-5 text-[#cba258]" />
                ) : (
                  <Lock className="h-5 w-5 text-[#cba258]" />
                )}
              </div>

              <div className="mt-5 flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#cba258]">
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Classified Chamber Dossier</span>
              </div>

              <div className="mt-3 flex min-h-[72px] flex-col items-center justify-center">
                <AnimatePresence mode="wait">
                  {surpriseRevealed ? (
                    <motion.div
                      key="revealed"
                      initial={{ opacity: 0, y: 6, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: -4, filter: 'blur(6px)' }}
                      transition={{ duration: 0.25 }}
                      className="space-y-1.5"
                    >
                      <h3 className="font-serif text-2xl font-medium text-[#cba258] sm:text-3xl">
                        Multiple Surprise Chambers (Based on Delegates)
                      </h3>
                      <p className="text-xs text-[#9A958C] sm:text-sm">
                        1 confirmed mystery chamber + 3–4 more unlocked based on delegate count!
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="locked"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-2"
                    >
                      <h3 className="font-serif text-2xl font-medium tracking-wider text-[#f5f0e6] sm:text-3xl">
                        [ ACCESS RESTRICTED · SURPRISE ]
                      </h3>
                      <p className="text-xs text-[#9A958C] sm:text-sm">
                        Multiple Surprise Chambers (Based on Delegates) — Hover or tap to inspect
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Shared-Element Click-to-Zoom Spatial Dossier Modal */}
        <AnimatePresence>
          {selectedCommittee && (
            <motion.div
              key="committee-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setSelectedCommittee(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#060608]/88 p-4 backdrop-blur-md"
            >
              <motion.div
                layoutId={`chamber-shell-${selectedCommittee.id}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="committee-dossier-title"
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                data-lenis-prevent
                className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#cba258]/30 bg-[#0a0806]/95 p-6 backdrop-blur-2xl sm:p-8"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCommittee(null)}
                  aria-label="Close committee dossier"
                  className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.12] bg-[#060608]/85 text-[#f5f0e6] transition-colors hover:border-[#cba258]/60 hover:text-[#cba258]"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="grid grid-cols-1 gap-7 md:grid-cols-12">
                  <motion.div
                    layoutId={`chamber-poster-${selectedCommittee.id}`}
                    className="overflow-hidden rounded-xl border-0 bg-transparent shadow-[0_24px_60px_-12px_rgba(0,0,0,0.95)] md:col-span-5"
                  >
                    <img
                      src={selectedCommittee.posterUrl}
                      alt={`${selectedCommittee.acronym} Poster`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </motion.div>

                  <div className="flex flex-col justify-between md:col-span-7">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium tracking-[0.18em] uppercase text-[#cba258]">
                        <span>{selectedCommittee.tier}</span>
                        <span className="text-[#9A958C]" aria-hidden="true">
                          ·
                        </span>
                        <span className="tabular-nums text-[#9A958C]">
                          {selectedCommittee.delegatesCount} Seats
                        </span>
                      </div>

                      <h3
                        id="committee-dossier-title"
                        className="mt-2 font-serif text-2xl font-medium text-[#f5f0e6] sm:text-3xl"
                      >
                        {selectedCommittee.acronym} — {selectedCommittee.name}
                      </h3>

                      <div className="mt-5 border-t border-white/[0.09] pt-4">
                        <p className="font-mono text-[10px] font-medium tracking-[0.22em] uppercase text-[#cba258]">
                          Official Agenda
                        </p>
                        <p className="mt-1.5 font-serif text-base leading-relaxed text-[#f5f0e6] sm:text-lg">
                          {selectedCommittee.agenda}
                        </p>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#9A958C]">
                        {selectedCommittee.mandate}
                      </p>

                      <ul className="mt-5 space-y-2.5 border-t border-white/[0.09] pt-4">
                        {selectedCommittee.focusPoints.map((pt) => (
                          <li
                            key={pt}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-[#f5f0e6] sm:text-sm"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#cba258]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-white/[0.09] pt-5">
                      <button
                        type="button"
                        onClick={() => setSelectedCommittee(null)}
                        className="min-h-[42px] rounded-full border border-white/[0.14] px-5 py-2 text-xs font-medium text-[#9A958C] transition-colors hover:border-white/[0.25] hover:text-[#f5f0e6]"
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const chosenId = selectedCommittee.id;
                          setSelectedCommittee(null);
                          onRegisterCommittee(chosenId);
                        }}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#cba258] px-6 py-2 text-xs font-semibold text-[#0a0806] transition-colors hover:bg-[#d8b46e]"
                      >
                        <span>Register for Chamber</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </section>
  );
});
