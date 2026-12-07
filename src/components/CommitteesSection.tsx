import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import { ArrowUpRight, CheckCircle2, EyeOff, Lock, Sparkles, X } from 'lucide-react';
import { BRAND_ASSETS, COMMITTEES, Committee } from '../data/committees';
import { useIsDesktopViewport, useIsTouchDevice } from '../hooks/useIsMobileViewport';
import { MaskedLine } from './motion/EditorialPrimitives';

interface CommitteesSectionProps {
  onRegisterCommittee: (committeeId: Committee['id']) => void;
}

const LEFT_WING_IDS: Committee['id'][] = ['UNEP', 'UNCSW', 'AIPPM'];
const RIGHT_WING_IDS: Committee['id'][] = ['IPL', 'CBI', 'IPC'];

const TOTAL_ANNOUNCED_SEATS = COMMITTEES.reduce((sum, c) => sum + c.delegatesCount, 0);

function OrbitalCenterAnchor({ compact = false }: { compact?: boolean }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={`flex flex-col items-center text-center ${
        compact ? 'mb-12 py-4' : 'py-8'
      }`}
    >
      {/* Glowing Aurora Crest Inside Subtle Concentric 1px Orbital Rings */}
      <div
        className={`relative flex items-center justify-center ${
          compact ? 'h-32 w-32' : 'h-44 w-44 xl:h-48 xl:w-48'
        }`}
      >
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <circle
            cx="100"
            cy="100"
            r="96"
            fill="none"
            stroke="rgba(201, 168, 76, 0.18)"
            strokeWidth="1"
          />
          <circle
            cx="100"
            cy="100"
            r="96"
            fill="none"
            stroke="rgba(201, 168, 76, 0.58)"
            strokeWidth="1"
            strokeDasharray="48 556"
            strokeLinecap="round"
          />
          <circle
            cx="100"
            cy="100"
            r="78"
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="1"
            strokeDasharray="3 7"
          />
        </motion.svg>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-5 rounded-full bg-[#C9A84C]/12 blur-xl"
        />

        <img
          src={BRAND_ASSETS.logo}
          alt="Aurora Summit 1.0 Orbital Crest"
          referrerPolicy="no-referrer"
          className={`relative rounded-full border border-[#C9A84C]/55 object-cover shadow-[0_0_40px_-10px_rgba(201,168,76,0.45)] ${
            compact ? 'h-20 w-20' : 'h-28 w-28 xl:h-32 xl:w-32'
          }`}
        />
      </div>

      <p className="mt-5 font-mono text-[10px] font-medium tracking-[0.26em] uppercase text-[#C9A84C]">
        Chambers of Debate
      </p>

      <h3 className="mt-2 font-serif text-3xl font-medium tracking-tight text-[#F3EFE6] xl:text-4xl">
        Aurora Summit 1.0
      </h3>

      <div className="mt-3 flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] uppercase text-[#9A958C] tabular-nums">
        <span className="text-[#E6D399]">{TOTAL_ANNOUNCED_SEATS}+ Seats</span>
        <span aria-hidden="true">·</span>
        <span>Across 6+ Chambers</span>
      </div>
    </div>
  );
}

function OrbitalCommitteeCard({
  committee,
  index,
  isSelected,
  onSelect,
  staggerClass = '',
}: {
  committee: Committee;
  index: number;
  isSelected: boolean;
  onSelect: (c: Committee) => void;
  staggerClass?: string;
}) {
  const indexNum = String(index + 1).padStart(2, '0');

  if (isSelected) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none flex flex-col opacity-0 ${staggerClass}`}
      >
        <div className="aspect-[4/5] w-full rounded-xl" />
        <div className="mt-4 h-36" />
      </div>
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
      aria-label={`Expand ${committee.acronym} — ${committee.name} dossier`}
      className={`group flex cursor-pointer flex-col outline-none focus-visible:ring-1 focus-visible:ring-[#C9A84C] ${staggerClass}`}
      style={{ touchAction: 'pan-y' }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
    >
      {/* Frameless Floating Poster */}
      <motion.div
        layoutId={`chamber-poster-${committee.id}`}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-white/[0.1] bg-[#0B0B10] transition-colors duration-300 group-hover:border-[#C9A84C]/45"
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
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060608]/75 via-transparent to-[#060608]/20"
        />

        {/* Tiny Floating Frosted-Glass Corner Badge */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#0B0B10]/78 px-3 py-1 backdrop-blur-md">
            <span className="font-mono text-[10px] tracking-[0.16em] text-[#C9A84C] tabular-nums">
              {indexNum}
            </span>
            <span className="text-[10px] text-[#9A958C]" aria-hidden="true">
              ·
            </span>
            <span className="truncate text-[10px] font-medium tracking-wider uppercase text-[#F3EFE6]">
              {committee.tier}
            </span>
            <span className="text-[10px] text-[#9A958C]" aria-hidden="true">
              ·
            </span>
            <span className="shrink-0 font-mono text-[10px] text-[#E6D399] tabular-nums">
              {committee.delegatesCount} Seats
            </span>
          </div>
        </div>
      </motion.div>

      {/* Unboxed Clean Typography Directly Beneath Poster */}
      <div className="mt-4 flex flex-col">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-2xl leading-snug font-medium text-[#F3EFE6] transition-colors group-hover:text-[#E6D399] [text-wrap:balance]">
            <span className="text-[#C9A84C]">{committee.acronym}</span> — {committee.name}
          </h3>
        </div>

        {/* Official Agenda Visibly Printed Underneath */}
        <p className="mt-2.5 border-l border-[#C9A84C]/45 pl-2.5 text-xs leading-relaxed text-[#9A958C]">
          {committee.agenda}
        </p>

        <div className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.18em] uppercase text-[#C9A84C]/90 transition-colors group-hover:text-[#E6D399]">
          <span>Click to Expand</span>
          <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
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

  const leftWingY = useTransform(scrollYProgress, [0, 1], [32, -32]);
  const rightWingY = useTransform(scrollYProgress, [0, 1], [-32, 32]);
  const disableParallax = Boolean(prefersReducedMotion || isTouch || !isDesktop);

  useEffect(() => {
    if (!selectedCommittee) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCommittee(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCommittee]);

  const leftCommittees = LEFT_WING_IDS.map((id) =>
    COMMITTEES.find((c) => c.id === id)
  ).filter((c): c is Committee => Boolean(c));

  const rightCommittees = RIGHT_WING_IDS.map((id) =>
    COMMITTEES.find((c) => c.id === id)
  ).filter((c): c is Committee => Boolean(c));

  return (
    <section
      id="committees"
      className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-32"
    >
      {/* Editorial Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="mb-14 flex flex-col justify-between gap-5 border-b border-white/[0.09] pb-8 md:flex-row md:items-end"
      >
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
            02 // CHAMBERS OF DEBATE
          </p>
          <MaskedLine delay={0.06}>
            <h2 className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F3EFE6] sm:text-5xl [text-wrap:balance]">
              The Committees
            </h2>
          </MaskedLine>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#9A958C]">
          Six official councils orbiting Aurora Summit 1.0—every agenda is printed live below.
          Select any chamber to zoom into its full dossier.
        </p>
      </motion.div>

      <LayoutGroup id="orbital-committees">
        {/* Orbital Constellation Stage */}
        <div ref={stageRef} className="relative py-6 lg:py-12">
          {/* Concentric 1px Celestial Rings behind the desktop orbital constellation */}
          {isDesktop && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            >
              <motion.div
                animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
                className="h-[680px] w-[680px] rounded-full border border-[#C9A84C]/12 xl:h-[780px] xl:w-[780px]"
              />
              <motion.div
                animate={prefersReducedMotion ? undefined : { rotate: -360 }}
                transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
                className="absolute h-[460px] w-[460px] rounded-full border border-dashed border-[#C9A84C]/15 xl:h-[520px] xl:w-[520px]"
              />
            </div>
          )}

          {isDesktop ? (
            /* Desktop (>= 1024px): Left Wing + Sticky Center Anchor + Right Wing */
            <div className="relative z-10 grid grid-cols-12 items-start gap-8 xl:gap-12">
              {/* Left Orbital Wing: UNEP, UNCSW, AIPPM */}
              <motion.div
                style={disableParallax ? undefined : { y: leftWingY }}
                className="col-span-4 flex flex-col gap-16 xl:gap-20"
              >
                {leftCommittees.map((committee, idx) => (
                  <OrbitalCommitteeCard
                    key={committee.id}
                    committee={committee}
                    index={COMMITTEES.findIndex((c) => c.id === committee.id)}
                    isSelected={selectedCommittee?.id === committee.id}
                    onSelect={setSelectedCommittee}
                    staggerClass={idx === 1 ? 'xl:-translate-x-5' : 'xl:translate-x-2'}
                  />
                ))}
              </motion.div>

              {/* Center Anchor: Aurora Summit Crest */}
              <div className="sticky top-32 col-span-4 flex items-center justify-center self-start py-12">
                <OrbitalCenterAnchor />
              </div>

              {/* Right Orbital Wing: IPL, CBI, IPC */}
              <motion.div
                style={disableParallax ? undefined : { y: rightWingY }}
                className="col-span-4 mt-14 flex flex-col gap-16 xl:gap-20"
              >
                {rightCommittees.map((committee, idx) => (
                  <OrbitalCommitteeCard
                    key={committee.id}
                    committee={committee}
                    index={COMMITTEES.findIndex((c) => c.id === committee.id)}
                    isSelected={selectedCommittee?.id === committee.id}
                    onSelect={setSelectedCommittee}
                    staggerClass={idx === 1 ? 'xl:translate-x-5' : 'xl:-translate-x-2'}
                  />
                ))}
              </motion.div>
            </div>
          ) : (
            /* Mobile & Tablet (< 1024px): Compact Centerpiece + Smooth Stack */
            <div className="relative z-10">
              <OrbitalCenterAnchor compact />
              <div className="grid grid-cols-1 gap-x-7 gap-y-12 md:grid-cols-2">
                {COMMITTEES.map((committee, idx) => (
                  <OrbitalCommitteeCard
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

        {/* Classified Surprise Chambers Orbit — Bottom Center */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="mx-auto mt-16 max-w-4xl lg:mt-24"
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
            className="obsidian-surface relative flex min-h-[240px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/[0.09] p-8 text-center transition-colors duration-300 hover:border-[#C9A84C]/35 sm:min-h-[280px] sm:p-12"
          >
            <img
              src={BRAND_ASSETS.eclipseSpaceBg}
              alt=""
              referrerPolicy="no-referrer"
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
                surpriseRevealed ? 'scale-105 opacity-35 blur-0' : 'opacity-20 blur-sm'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060608]/82 via-[#060608]/68 to-[#060608]/94"
            />

            <div className="relative z-10 flex flex-col items-center">
              <div
                className={`flex h-13 w-13 items-center justify-center rounded-full border transition-all duration-300 ${
                  surpriseRevealed
                    ? 'border-[#C9A84C] bg-[#C9A84C]/15'
                    : 'border-white/[0.14] bg-[#0B0B10]/85'
                }`}
              >
                {surpriseRevealed ? (
                  <Sparkles className="h-5 w-5 text-[#E6D399]" />
                ) : (
                  <Lock className="h-5 w-5 text-[#C9A84C]" />
                )}
              </div>

              <div className="mt-5 flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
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
                      <h3 className="font-serif text-2xl font-medium text-[#E6D399] sm:text-3xl">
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
                      <h3 className="font-serif text-2xl font-medium tracking-wider text-[#F3EFE6] sm:text-3xl">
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
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#060608]/85 p-4 backdrop-blur-md"
            >
              <motion.div
                layoutId={`chamber-shell-${selectedCommittee.id}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="committee-dossier-title"
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                data-lenis-prevent
                className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#C9A84C]/30 bg-[#0B0B10]/95 p-6 backdrop-blur-2xl sm:p-8"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCommittee(null)}
                  aria-label="Close committee dossier"
                  className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.12] bg-[#060608]/85 text-[#F3EFE6] transition-colors hover:border-[#C9A84C]/60 hover:text-[#E6D399]"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="grid grid-cols-1 gap-7 md:grid-cols-12">
                  <motion.div
                    layoutId={`chamber-poster-${selectedCommittee.id}`}
                    className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#060608] md:col-span-5"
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
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium tracking-[0.18em] uppercase text-[#C9A84C]">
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
                        className="mt-2 font-serif text-2xl font-medium text-[#F3EFE6] sm:text-3xl"
                      >
                        {selectedCommittee.acronym} — {selectedCommittee.name}
                      </h3>

                      <div className="mt-5 border-t border-white/[0.09] pt-4">
                        <p className="font-mono text-[10px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                          Official Agenda
                        </p>
                        <p className="mt-1.5 font-serif text-base leading-relaxed text-[#E6D399] sm:text-lg">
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
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F3EFE6] sm:text-sm"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A84C]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-white/[0.09] pt-5">
                      <button
                        type="button"
                        onClick={() => setSelectedCommittee(null)}
                        className="min-h-[42px] rounded-full border border-white/[0.14] px-5 py-2 text-xs font-medium text-[#9A958C] transition-colors hover:border-white/[0.25] hover:text-[#F3EFE6]"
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
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gradient-to-r from-[#C9A84C] via-[#E6D399] to-[#B59238] px-6 py-2 text-xs font-semibold text-[#060608] transition-transform hover:scale-[1.02] active:scale-[0.98]"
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
