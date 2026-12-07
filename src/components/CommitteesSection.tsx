import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, EyeOff, Lock, Sparkles, X } from 'lucide-react';
import { BRAND_ASSETS, COMMITTEES, Committee } from '../data/committees';
import { SpatialHudPill } from './motion/EditorialPrimitives';
import { useIsTouchDevice } from '../hooks/useIsMobileViewport';

interface CommitteesSectionProps {
  onRegisterCommittee: (committeeId: Committee['id']) => void;
}

function FloatingCommitteeShowcaseItem({
  committee,
  index,
  onSelect,
}: {
  committee: Committee;
  index: number;
  onSelect: (c: Committee) => void;
}) {
  const itemRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const { scrollYProgress } = useScroll({
    target: itemRef,
    offset: ['start end', 'end start'],
  });

  // Subtle staggered vertical parallax on desktop middle column only (index % 3 === 1)
  const isMiddleCol = index % 3 === 1;
  const parallaxY = useTransform(scrollYProgress, [0, 1], isMiddleCol ? [24, -24] : [0, 0]);

  const indexNum = String(index + 1).padStart(2, '0');

  return (
    <motion.article
      ref={itemRef}
      style={
        prefersReducedMotion || isTouch || !isMiddleCol
          ? undefined
          : { y: parallaxY }
      }
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className={`group flex flex-col ${isMiddleCol ? 'lg:mt-8' : ''}`}
    >
      {/* Frameless Floating Poster with Spatial Frosted-Glass HUD Pill */}
      <div
        onClick={() => onSelect(committee)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(committee);
          }
        }}
        aria-label={`Inspect ${committee.acronym} dossier`}
        className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0B0F] transition-colors duration-300 group-hover:border-[#C9A84C]/35"
        style={{ touchAction: 'pan-y' }}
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
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060608]/80 via-transparent to-[#060608]/25"
        />

        {/* Floating Spatial HUD Overlay */}
        <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2">
          <SpatialHudPill
            index={indexNum}
            label={committee.tier}
            meta={`${committee.delegatesCount} Seats`}
            className="max-w-full"
          />
        </div>
      </div>

      {/* Unboxed Typographic Block Directly Below */}
      <div className="mt-5 flex flex-1 flex-col justify-between">
        <div>
          <h3 className="font-serif text-2xl leading-snug font-medium text-[#F3EFE6] [text-wrap:balance]">
            {committee.acronym} — {committee.name}
          </h3>

          {/* Official Agenda / Topic Always Visible Directly on Main Page */}
          <div className="mt-3.5 border-t border-white/[0.08] pt-3">
            <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
              Agenda
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#E6D399]/95">
              {committee.agenda}
            </p>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#9A958C] sm:text-sm">
            {committee.summary}
          </p>
        </div>

        <div className="mt-5 border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={() => onSelect(committee)}
            className="group/btn inline-flex min-h-[42px] items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#F3EFE6] whitespace-nowrap transition-colors hover:text-[#E6D399] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]"
          >
            <span>Inspect Dossier</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#C9A84C] transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export const CommitteesSection = React.memo(function CommitteesSection({
  onRegisterCommittee,
}: CommitteesSectionProps) {
  const [selectedCommittee, setSelectedCommittee] = useState<Committee | null>(null);
  const [surpriseRevealed, setSurpriseRevealed] = useState(false);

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
      className="relative z-10 mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-32"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="mb-14 flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-8 md:flex-row md:items-end"
      >
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
            02 · Chambers of Debate
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-tight font-medium tracking-tight text-[#F3EFE6] sm:text-4xl lg:text-5xl [text-wrap:balance]">
            The Committees
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#9A958C]">
          Six official councils with live agendas displayed below—select any dossier to review its
          mandate or register directly.
        </p>
      </motion.div>

      {/* Floating Editorial Gallery */}
      <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {COMMITTEES.map((committee, idx) => (
          <FloatingCommitteeShowcaseItem
            key={committee.id}
            committee={committee}
            index={idx}
            onSelect={setSelectedCommittee}
          />
        ))}
      </div>

      {/* Full-Width Frosted Obsidian Classified / Surprise Chambers Panel */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55 }}
        className="mt-20"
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
          className="obsidian-surface relative flex min-h-[250px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] p-8 text-center transition-colors duration-300 hover:border-[#C9A84C]/35 sm:min-h-[290px] sm:p-12"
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
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060608]/80 via-[#060608]/65 to-[#060608]/92"
          />

          <div className="relative z-10 flex flex-col items-center">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-full border transition-all duration-300 ${
                surpriseRevealed
                  ? 'border-[#C9A84C] bg-[#C9A84C]/15'
                  : 'border-white/[0.14] bg-[#0B0B0F]/85'
              }`}
            >
              {surpriseRevealed ? (
                <Sparkles className="h-6 w-6 text-[#E6D399]" />
              ) : (
                <Lock className="h-6 w-6 text-[#C9A84C]" />
              )}
            </div>

            <div className="mt-5 flex items-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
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

      {/* Poster & Dossier Inspection Modal */}
      <AnimatePresence>
        {selectedCommittee && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCommittee(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#060608]/85 p-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="committee-dossier-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#0B0B0F]/95 p-6 backdrop-blur-xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedCommittee(null)}
                aria-label="Close committee dossier"
                className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.12] bg-[#060608]/85 text-[#F3EFE6] transition-colors hover:border-[#C9A84C]/60 hover:text-[#E6D399]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-1 gap-7 md:grid-cols-12">
                <div className="md:col-span-5">
                  <img
                    src={selectedCommittee.posterUrl}
                    alt={`${selectedCommittee.acronym} Poster`}
                    referrerPolicy="no-referrer"
                    className="w-full rounded-xl border border-white/[0.08] object-cover"
                  />
                </div>

                <div className="flex flex-col justify-between md:col-span-7">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] uppercase text-[#C9A84C]">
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

                    <div className="mt-5 border-t border-white/[0.08] pt-4">
                      <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                        Official Agenda
                      </p>
                      <p className="mt-1.5 font-serif text-base leading-relaxed text-[#E6D399]">
                        {selectedCommittee.agenda}
                      </p>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#9A958C]">
                      {selectedCommittee.mandate}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-4">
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

                  <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-white/[0.08] pt-5">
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
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#C9A84C] px-6 py-2 text-xs font-semibold text-[#060608] transition-colors hover:bg-[#E6D399]"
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
    </section>
  );
});
