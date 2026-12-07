import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, Lock, X } from 'lucide-react';
import { BRAND_ASSETS, COMMITTEES, Committee } from '../data/committees';
import { MaskedLine } from './motion/EditorialPrimitives';

interface CommitteesSectionProps {
  onRegisterCommittee: (committeeId: Committee['id']) => void;
}

function ConstellationCenterpiece() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative z-10 mx-auto mb-10 flex max-w-md flex-col items-center py-4 text-center">
      {/* Subtle 1px Orbital Rings behind Centerpiece */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <motion.div
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
          className="h-56 w-56 rounded-full border border-[#cba258]/15 sm:h-64 sm:w-64"
        />
        <motion.div
          animate={prefersReducedMotion ? undefined : { rotate: -360 }}
          transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
          className="absolute h-40 w-40 rounded-full border border-dashed border-[#cba258]/15 sm:h-48 sm:w-48"
        />
      </div>

      {/* Official Logo Inside Rotating 1px Brushed Gold Halo */}
      <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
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
          className="relative h-16 w-16 rounded-full border border-[#cba258]/45 object-cover shadow-[0_0_40px_-8px_rgba(203,162,88,0.45)] sm:h-20 sm:w-20"
        />
      </div>

      <h3 className="mt-4 font-serif text-2xl font-medium tracking-tight text-[#f5f0e6] sm:text-3xl">
        Aurora Summit
      </h3>
      <p className="font-serif italic text-sm text-[#cba258] sm:text-base">
        A Constellation of Voices
      </p>

      <p className="mt-2 font-mono text-[10px] tracking-[0.2em] uppercase text-[#9A958C] tabular-nums">
        260+ Seats · 6+ Chambers
      </p>
    </div>
  );
}

function CommitteeGridCard({
  committee,
  isSelected,
  onSelect,
}: {
  committee: Committee;
  isSelected: boolean;
  onSelect: (c: Committee) => void;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (isSelected) {
    return <div aria-hidden="true" className="pointer-events-none min-h-[420px] opacity-0" />;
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
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex h-full cursor-pointer flex-col border-0 bg-transparent outline-none focus-visible:ring-1 focus-visible:ring-[#cba258]"
    >
      {/* Frameless Poster Surface (clean, no agenda text overlaid) */}
      <motion.div
        layoutId={`chamber-poster-${committee.id}`}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border-0 bg-transparent shadow-[0_24px_60px_-12px_rgba(0,0,0,0.95)]"
      >
        <img
          src={committee.posterUrl}
          alt={`${committee.acronym} - ${committee.name} Poster`}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </motion.div>

      {/* Agenda Box Below the Poster (Full Agenda Visible) */}
      <div className="mt-3 flex flex-1 flex-col justify-between rounded-xl border border-white/[0.09] bg-[#0B0B10]/94 p-4 transition-colors duration-200 group-hover:border-[#cba258]/45">
        <div>
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-medium tracking-[0.16em] uppercase text-[#cba258] tabular-nums">
            <span>
              {committee.acronym} · {committee.delegatesCount} Seats
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <h4 className="mt-1 font-serif text-lg font-medium text-[#f5f0e6]">
            {committee.name}
          </h4>
          <p className="mt-2 text-xs leading-relaxed text-[#9A958C]">{committee.agenda}</p>
        </div>

        <p className="mt-3 border-t border-white/[0.07] pt-2.5 font-mono text-[10px] tracking-[0.16em] uppercase text-[#cba258]">
          Tap to Inspect &amp; Register
        </p>
      </div>
    </motion.article>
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
  const tiltClass = index % 2 === 0 ? '-rotate-1' : 'rotate-1';

  if (isSelected) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none h-[440px] w-[78vw] max-w-[290px] shrink-0 snap-center opacity-0"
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
      className={`group relative flex w-[78vw] max-w-[290px] shrink-0 snap-center cursor-pointer flex-col border-0 bg-transparent outline-none transition-transform duration-300 focus-visible:rotate-0 focus-visible:ring-1 focus-visible:ring-[#cba258] ${tiltClass}`}
    >
      {/* Clean Poster Surface (no text overlay) */}
      <motion.div
        layoutId={`chamber-poster-${committee.id}`}
        className="relative h-[300px] w-full overflow-hidden rounded-2xl border-0 bg-transparent shadow-[0_24px_60px_-12px_rgba(0,0,0,0.95)]"
      >
        <img
          src={committee.posterUrl}
          alt={`${committee.acronym} - ${committee.name} Poster`}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="h-full w-full object-cover object-center"
        />
      </motion.div>

      {/* Agenda Box Below the Poster (Full Agenda Visible) */}
      <div className="mt-2.5 rounded-xl border border-white/[0.09] bg-[#0B0B10]/94 px-3.5 py-3">
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-medium tracking-[0.16em] uppercase text-[#cba258] tabular-nums">
          <span>
            {committee.acronym} · {committee.delegatesCount} Seats
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </div>
        <h4 className="mt-1 font-serif text-base font-medium text-[#f5f0e6]">
          {committee.name}
        </h4>
        <p className="mt-1.5 text-xs leading-relaxed text-[#9A958C]">{committee.agenda}</p>
      </div>
    </motion.article>
  );
}

export const CommitteesSection = React.memo(function CommitteesSection({
  onRegisterCommittee,
}: CommitteesSectionProps) {
  const [selectedCommittee, setSelectedCommittee] = useState<Committee | null>(null);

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
      className="relative z-10 mx-auto w-full max-w-6xl overflow-x-clip px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* Editorial Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="mb-8 flex flex-col justify-between gap-5 border-b border-white/[0.09] pb-7 md:flex-row md:items-end lg:mb-10"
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
          Six official councils orbiting Aurora Summit 1.0. Select any committee to inspect its full
          mandate and register.
        </p>
      </motion.div>

      <LayoutGroup id="spatial-constellation-committees">
        <ConstellationCenterpiece />

        {/* Mobile (< 768px): Horizontal Snap-Scroll Carousel */}
        <div
          className="flex snap-x snap-mandatory items-start gap-5 overflow-x-auto px-2 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden"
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

        {/* Tablet & Desktop (>= 768px): Clean 2/3-Column Constellation Grid */}
        <div className="hidden grid-cols-2 gap-6 md:grid lg:grid-cols-3 lg:gap-7">
          {COMMITTEES.map((committee) => (
            <CommitteeGridCard
              key={committee.id}
              committee={committee}
              isSelected={selectedCommittee?.id === committee.id}
              onSelect={setSelectedCommittee}
            />
          ))}
        </div>

        {/* Locked Surprise Committee Card (Black Redaction Bars + CLASSIFIED Stamp, No Name Revealed) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mt-10 max-w-2xl"
        >
          <div
            aria-label="Locked Surprise Committee — Classified"
            className="relative overflow-hidden rounded-2xl border border-[#cba258]/30 bg-[#0B0B10]/94 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.09] pb-4">
              <div className="flex items-center gap-2.5 font-mono text-[11px] font-medium tracking-[0.2em] uppercase text-[#cba258]">
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Surprise Committee</span>
              </div>

              <div
                aria-label="Classified Stamp"
                className="inline-block -rotate-6 border-2 border-[#8E2A1E] px-3.5 py-1 font-typewriter text-sm font-bold tracking-[0.24em] uppercase text-[#8E2A1E] shadow-[inset_0_0_0_1px_rgba(142,42,30,0.22)] sm:text-base"
              >
                CLASSIFIED
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#9A958C]">
                  Chamber:
                </span>
                <span
                  aria-label="Redacted chamber name"
                  className="inline-block h-6 w-44 border border-white/[0.14] bg-black sm:w-64"
                />
              </div>

              <div className="space-y-2">
                <span className="block font-mono text-[11px] tracking-[0.16em] uppercase text-[#9A958C]">
                  Agenda Briefing:
                </span>
                <div
                  aria-label="Redacted agenda line 1"
                  className="h-4 w-full border border-white/[0.12] bg-black"
                />
                <div
                  aria-label="Redacted agenda line 2"
                  className="h-4 w-4/5 border border-white/[0.12] bg-black"
                />
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs text-[#9A958C]">
                <span>Identity &amp; mandate locked until official reveal.</span>
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#cba258]">
                  Locked
                </span>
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
