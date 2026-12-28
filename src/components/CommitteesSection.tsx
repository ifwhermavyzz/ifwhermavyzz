import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowUpRight, CheckCircle2, Lock, X } from 'lucide-react';
import { BRAND_ASSETS, COMMITTEES, Committee } from '../data/committees';
import { MagneticInteractive, WordRevealHeading } from './motion/EditorialPrimitives';

interface CommitteesSectionProps {
  onRegisterCommittee: (committeeId: Committee['id']) => void;
}

function ConstellationCenterpiece() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative z-10 mx-auto mb-10 flex max-w-md flex-col items-center py-4 text-center sm:mb-14">
      <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(201, 168, 76, 0.2) 0%, rgba(90, 55, 23, 0.08) 48%, transparent 74%)',
          }}
        />

        {/* Video 3 Inspired Watch-Dial Ticked Orbital Rings */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 42, repeat: Infinity, ease: 'linear' }
          }
          className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
        >
          <circle
            cx="60"
            cy="60"
            r="56"
            fill="none"
            stroke="rgba(224, 176, 74, 0.42)"
            strokeWidth="1.2"
            strokeDasharray="1.8 6.2"
          />
        </motion.svg>
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          animate={prefersReducedMotion ? undefined : { rotate: -360 }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 28, repeat: Infinity, ease: 'linear' }
          }
          className="pointer-events-none absolute inset-1.5 h-[calc(100%-12px)] w-[calc(100%-12px)] will-change-transform"
        >
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="rgba(244, 233, 210, 0.24)"
            strokeWidth="0.9"
            strokeDasharray="14 26"
          />
        </motion.svg>

        <img
          src={BRAND_ASSETS.logo}
          alt="Aurora Summit Official Crest"
          referrerPolicy="no-referrer"
          className="relative h-16 w-16 rounded-full object-cover shadow-[0_18px_45px_rgba(0,0,0,0.92)] ring-1 ring-[#C9A84C]/35 sm:h-20 sm:w-20"
        />
      </div>

      <h3 className="mt-4 font-serif text-2xl font-medium tracking-tight text-[#F4E9D2] sm:text-3xl">
        Aurora Summit
      </h3>
      <p className="font-serif text-sm italic text-[#C9A84C] sm:text-base">
        A Constellation of Voices
      </p>
      <p className="mt-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#B6A38C] tabular-nums">
        260+ Seats · 6+ Chambers
      </p>
    </div>
  );
}

function StickyCommitteeCard({
  committee,
  index,
  hasDwellSpacer,
  onSelect,
  onRegister,
}: {
  committee: Committee;
  index: number;
  hasDwellSpacer: boolean;
  onSelect: (c: Committee) => void;
  onRegister: (id: Committee['id']) => void;
}) {
  const dwellRef = useRef<HTMLDivElement | null>(null);
  const dustRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const idxNum = String(index + 1).padStart(2, '0');

  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = dustRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    el.style.setProperty('--card-spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--card-spot-y', `${e.clientY - rect.top}px`);
    el.style.opacity = '1';
  };

  const handleCardPointerLeave = () => {
    if (dustRef.current) {
      dustRef.current.style.opacity = '0';
    }
  };

  const { scrollYProgress } = useScroll({
    target: dwellRef,
    offset: ['end 82%', 'end 16%'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.22]);

  return (
    <>
      <span
        id={`committee-${committee.id}`}
        aria-hidden="true"
        className="pointer-events-none block h-0 w-full scroll-mt-20"
      />
      <div
        style={{
          position: 'sticky',
          zIndex: index + 1,
        }}
        className="top-16 sm:top-20"
      >
        <motion.article
          style={prefersReducedMotion || !hasDwellSpacer ? undefined : { scale, opacity }}
          onPointerMove={handleCardPointerMove}
          onPointerLeave={handleCardPointerLeave}
          className="group relative flex max-h-[calc(100dvh-4.75rem)] flex-col overflow-hidden rounded-3xl bg-[#0C0906]/98 p-3.5 shadow-[0_-28px_70px_rgba(8,6,4,0.96),0_32px_90px_rgba(0,0,0,0.98)] transition-transform duration-300 will-change-transform sm:max-h-[calc(100dvh-5.75rem)] sm:p-5"
        >
          {/* Cursor-Reactive Golden Dust Spotlight (zero React re-renders) */}
          <div
            ref={dustRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] opacity-0 transition-opacity duration-500"
            style={{
              background:
                'radial-gradient(300px circle at var(--card-spot-x, 50%) var(--card-spot-y, 50%), rgba(230, 184, 90, 0.14) 0%, rgba(154, 94, 32, 0.04) 48%, transparent 72%)',
            }}
          />

          {/* Soft Warm Eclipse Rim & Ambient Glow behind card (Video 4 inspired) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#E6B85A]/55 to-transparent transition-opacity duration-300 group-hover:via-[#F7DDA0]/85"
          />
          {!prefersReducedMotion && (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-[22%] z-10 h-1 w-1 rounded-full bg-[#F7DDA0]/75 opacity-0 shadow-[0_0_8px_rgba(224,176,74,0.9)] transition-all duration-700 group-hover:-translate-y-1.5 group-hover:opacity-100"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-[20%] z-10 h-1 w-1 rounded-full bg-[#E0B04A]/80 opacity-0 shadow-[0_0_8px_rgba(224,176,74,0.9)] transition-all delay-100 duration-700 group-hover:-translate-y-2 group-hover:opacity-100"
              />
            </>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/2 h-48 w-4/5 -translate-x-1/2"
            style={{
              background:
                'radial-gradient(ellipse, rgba(201, 148, 62, 0.2) 0%, rgba(132, 92, 42, 0.09) 42%, transparent 74%)',
            }}
          />

          {/* Full Uncropped Poster (object-contain) */}
          <button
            type="button"
            onClick={() => onSelect(committee)}
            aria-label={`Inspect ${committee.acronym} — ${committee.name} dossier`}
            className="relative z-10 block w-full shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-[#080604] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
          >
            <div className="relative flex h-[27dvh] min-h-[155px] max-h-[250px] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#080604] sm:h-[31dvh] sm:max-h-[290px]">
              <img
                src={committee.posterUrl}
                alt={`${committee.acronym} - ${committee.name} Poster`}
                referrerPolicy="no-referrer"
                loading={index < 2 ? 'eager' : 'lazy'}
                className="h-full w-full object-contain object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
            </div>
          </button>

          {/* Open Typography Below Poster (Zero borders / Zero dividers) */}
          <div className="relative mt-2.5 flex flex-col px-0.5 sm:mt-4 sm:px-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-medium tracking-[0.16em] uppercase text-[#C9A84C] tabular-nums sm:text-[11px]">
              <span>
                {idxNum} · {committee.acronym} · {committee.tier}
              </span>
              <span className="text-[#B6A38C]">{committee.delegatesCount} Seats</span>
            </div>

            <h3 className="mt-1 font-serif text-[19px] font-medium leading-[1.18] text-[#F4E9D2] sm:mt-1.5 sm:text-2xl lg:text-[28px]">
              {committee.name}
            </h3>

            <p className="mt-1.5 text-xs leading-[1.42] text-[#B6A38C] sm:mt-2 sm:text-sm sm:leading-relaxed">
              {committee.agenda}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-4 sm:mt-4 sm:gap-5">
              <button
                type="button"
                onClick={() => onRegister(committee.id)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#C9A84C] px-5 py-2 text-xs font-semibold tracking-wide text-[#080604] transition-colors hover:bg-[#F4E9D2] sm:min-h-[42px] sm:px-6"
              >
                <span>Register</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onSelect(committee)}
                className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-[#F4E9D2]/85 transition-colors hover:text-[#C9A84C] sm:min-h-[42px]"
              >
                <span>Inspect Dossier</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.article>
      </div>

      {/* Scroll Dwell Spacer: keeps card fully readable before the next card starts covering it */}
      {hasDwellSpacer && <div ref={dwellRef} aria-hidden="true" className="h-[58dvh]" />}
    </>
  );
}

function StickySurpriseCard({ index }: { index: number }) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isIlluminated = useInView(cardRef, { once: false, amount: 0.35 });

  return (
    <div
      ref={cardRef}
      style={{
        position: 'sticky',
        zIndex: index + 1,
      }}
      className="top-16 pb-2 sm:top-20 sm:pb-4"
    >
      <div
        aria-label="Locked Surprise Committee — Classified"
        className="relative flex max-h-[calc(100dvh-4.75rem)] flex-col justify-between overflow-hidden rounded-3xl bg-[#0A0705]/98 p-4 shadow-[0_-28px_70px_rgba(8,6,4,0.96),0_32px_90px_rgba(0,0,0,0.98)] sm:max-h-[calc(100dvh-5.75rem)] sm:p-7"
      >
        {/* Drone Searchlight Reveal Sweep */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.15 }}
          animate={
            prefersReducedMotion
              ? { opacity: 0.45 }
              : isIlluminated
                ? { opacity: 0.9 }
                : { opacity: 0.15 }
          }
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 72% at 68% 12%, rgba(244, 233, 210, 0.16) 0%, rgba(201, 168, 76, 0.10) 36%, transparent 72%)',
          }}
        />

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 sm:pb-4">
            <div className="flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#C9A84C] sm:text-[11px]">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>07 · Surprise Committee</span>
            </div>

            <div
              aria-label="Classified Stamp"
              className="inline-block -rotate-6 font-typewriter text-sm font-bold tracking-[0.26em] uppercase text-[#B3392B] sm:text-base"
            >
              CLASSIFIED
            </div>
          </div>

          {/* Redacted Dossier Silhouette (Pure dark bars, no borders) */}
          <div className="mt-1 flex h-[135px] flex-col justify-center gap-3 rounded-2xl bg-[#040302]/95 p-4 sm:h-[195px] sm:gap-3.5 sm:p-6">
            <p className="font-typewriter text-[10px] tracking-[0.22em] uppercase text-[#B6A38C]">
              DOSSIER // EYES ONLY
            </p>
            <div aria-label="Redacted chamber line 1" className="h-4 w-4/5 bg-[#0A0806] sm:h-5" />
            <div aria-label="Redacted chamber line 2" className="h-4 w-3/5 bg-[#0A0806] sm:h-5" />
            <div aria-label="Redacted chamber line 3" className="h-3.5 w-full bg-[#0A0806] sm:h-4" />
          </div>

          <div className="mt-4 space-y-2.5 sm:mt-5 sm:space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#B6A38C]">
                Chamber:
              </span>
              <span
                aria-label="Redacted chamber name"
                className="inline-block h-4 w-40 bg-[#040302] sm:h-5 sm:w-52"
              />
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#B6A38C]">
                Agenda Briefing:
              </span>
              <div aria-label="Redacted agenda line 1" className="h-3 w-full bg-[#040302] sm:h-3.5" />
              <div aria-label="Redacted agenda line 2" className="h-3 w-4/5 bg-[#040302] sm:h-3.5" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#B6A38C] sm:mt-6">
            <span>Identity &amp; mandate locked until official reveal.</span>
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9A84C]">
              {isIlluminated ? 'Searchlight Sweep Active' : 'Locked'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export const CommitteesSection = React.memo(function CommitteesSection({
  onRegisterCommittee,
}: CommitteesSectionProps) {
  const [selectedCommittee, setSelectedCommittee] = useState<Committee | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!selectedCommittee) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCommittee(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCommittee]);

  return (
    <section id="committees" className="relative z-10 w-full py-12 sm:py-16">
      {/* Header & Frameless Crest Centerpiece */}
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
              02 // CHAMBERS OF DEBATE
            </p>
            <WordRevealHeading
              text="The Committees"
              as="h2"
              className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F4E9D2] sm:text-5xl [text-wrap:balance]"
            />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#B6A38C]">
            Six official councils orbiting Aurora Summit 1.0. Select any committee to inspect its
            full mandate and register.
          </p>
        </div>

        <ConstellationCenterpiece />
      </div>

      {/* Native Sticky Stacked Committee Cards (Zero GSAP pin, Zero boxes/borders) */}
      <div className="relative mx-auto w-full max-w-3xl px-4 sm:px-6">
        {COMMITTEES.map((committee, idx) => (
          <StickyCommitteeCard
            key={committee.id}
            committee={committee}
            index={idx}
            hasDwellSpacer
            onSelect={setSelectedCommittee}
            onRegister={onRegisterCommittee}
          />
        ))}

        {/* Final Card: Surprise Redacted Card lit by Drone Searchlight Sweep */}
        <StickySurpriseCard index={COMMITTEES.length} />
      </div>

      {/* Committee Dossier Modal (Borderless warm surface) */}
      <AnimatePresence>
        {selectedCommittee && (
          <motion.div
            key="committee-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setSelectedCommittee(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#080604]/90 p-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="committee-dossier-title"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-[#100B08]/98 p-6 shadow-[0_32px_100px_rgba(0,0,0,0.98)] sm:p-9"
            >
              <button
                type="button"
                onClick={() => setSelectedCommittee(null)}
                aria-label="Close committee dossier"
                className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1C120B] text-[#F4E9D2] transition-transform duration-150 hover:text-[#C9A84C] active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                <div className="overflow-hidden rounded-2xl shadow-[0_24px_60px_-12px_rgba(0,0,0,0.95)] md:col-span-5">
                  <img
                    src={selectedCommittee.posterUrl}
                    alt={`${selectedCommittee.acronym} Poster`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="flex flex-col justify-between md:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium tracking-[0.18em] uppercase text-[#C9A84C]">
                      <span>{selectedCommittee.tier}</span>
                      <span className="text-[#B6A38C]" aria-hidden="true">
                        ·
                      </span>
                      <span className="tabular-nums text-[#B6A38C]">
                        {selectedCommittee.delegatesCount} Seats
                      </span>
                    </div>

                    <h3
                      id="committee-dossier-title"
                      className="mt-2 font-serif text-2xl font-medium text-[#F4E9D2] sm:text-3xl"
                    >
                      {selectedCommittee.acronym} — {selectedCommittee.name}
                    </h3>

                    <div className="mt-6">
                      <p className="font-mono text-[10px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                        Official Agenda
                      </p>
                      <p className="mt-1.5 font-serif text-base leading-relaxed text-[#F4E9D2] sm:text-lg">
                        {selectedCommittee.agenda}
                      </p>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#B6A38C]">
                      {selectedCommittee.mandate}
                    </p>

                    <ul className="mt-6 space-y-2.5">
                      {selectedCommittee.focusPoints.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F4E9D2] sm:text-sm"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A84C]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 flex flex-wrap justify-end gap-3">
                    <MagneticInteractive>
                      <button
                        type="button"
                        onClick={() => setSelectedCommittee(null)}
                        className="min-h-[42px] rounded-full bg-[#1C120B] px-5 py-2 text-xs font-medium text-[#B6A38C] transition-colors hover:text-[#F4E9D2]"
                      >
                        Close
                      </button>
                    </MagneticInteractive>
                    <MagneticInteractive>
                      <button
                        type="button"
                        onClick={() => {
                          const chosenId = selectedCommittee.id;
                          setSelectedCommittee(null);
                          onRegisterCommittee(chosenId);
                        }}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#C9A84C] px-6 py-2 text-xs font-semibold text-[#080604] transition-colors hover:bg-[#F4E9D2]"
                      >
                        <span>Register for Chamber</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </MagneticInteractive>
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
