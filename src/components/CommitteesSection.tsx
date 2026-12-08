import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ArrowUpRight, CheckCircle2, Lock, X } from 'lucide-react';
import { BRAND_ASSETS, COMMITTEES, Committee } from '../data/committees';
import { MagneticInteractive, WordRevealHeading } from './motion/EditorialPrimitives';
import { useIsTouchDevice } from '../hooks/useIsMobileViewport';

gsap.registerPlugin(ScrollTrigger);

interface CommitteesSectionProps {
  onRegisterCommittee: (committeeId: Committee['id']) => void;
}

const TOTAL_SLIDES = COMMITTEES.length + 1;

function ConstellationCenterpiece() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative z-10 mx-auto mb-4 flex max-w-md flex-col items-center py-3 text-center">
      {/* Subtle 1px Orbital Rings behind Centerpiece */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <motion.div
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
          className="h-52 w-52 rounded-full border border-[#cba258]/15 sm:h-60 sm:w-60"
        />
        <motion.div
          animate={prefersReducedMotion ? undefined : { rotate: -360 }}
          transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
          className="absolute h-36 w-36 rounded-full border border-dashed border-[#cba258]/15 sm:h-44 sm:w-44"
        />
      </div>

      {/* Official Logo Inside Rotating 1px Brushed Gold Halo */}
      <div className="relative flex h-20 w-20 items-center justify-center sm:h-24 sm:w-24">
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
          className="relative h-14 w-14 rounded-full border border-[#cba258]/45 object-cover shadow-[0_0_40px_-8px_rgba(203,162,88,0.45)] sm:h-18 sm:w-18"
        />
      </div>

      <h3 className="mt-3 font-serif text-2xl font-medium tracking-tight text-[#f5f0e6] sm:text-3xl">
        Aurora Summit
      </h3>
      <p className="font-serif italic text-sm text-[#cba258] sm:text-base">
        A Constellation of Voices
      </p>

      <p className="mt-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-[#9A958C] tabular-nums">
        260+ Seats · 6+ Chambers
      </p>
    </div>
  );
}

function GentleTiltCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24 });

  if (prefersReducedMotion || isTouch) {
    return (
      <motion.div
        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
        transition={{ duration: 0.14 }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div style={{ perspective: '1000px' }}>
      <motion.div
        ref={ref}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileTap={{ scale: 0.985 }}
        onPointerMove={(e) => {
          if (e.pointerType === 'touch' || !ref.current) return;
          const rect = ref.current.getBoundingClientRect();
          const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          rawRotateY.set(px * 7);
          rawRotateX.set(-py * 7);
        }}
        onPointerLeave={() => {
          rawRotateX.set(0);
          rawRotateY.set(0);
        }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

function CommitteeSlideCard({
  committee,
  index,
  isActive,
  onSelect,
}: {
  committee: Committee;
  index: number;
  isActive: boolean;
  onSelect: (c: Committee) => void;
}) {
  const idxNum = String(index + 1).padStart(2, '0');

  return (
    <GentleTiltCard className="w-full">
      <article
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
        className="group relative flex w-full cursor-pointer flex-col border-0 bg-transparent outline-none focus-visible:ring-1 focus-visible:ring-[#cba258]"
      >
        {/* Large Frameless Poster Surface */}
        <div
          className={`relative h-[220px] w-full overflow-hidden rounded-2xl border-0 bg-transparent shadow-[0_28px_70px_-12px_rgba(0,0,0,0.95)] transition-transform duration-500 sm:h-[285px] lg:h-[325px] ${
            isActive ? 'ring-1 ring-[#cba258]/35' : ''
          }`}
        >
          <img
            src={committee.posterUrl}
            alt={`${committee.acronym} - ${committee.name} Poster`}
            referrerPolicy="no-referrer"
            loading={index < 3 ? 'eager' : 'lazy'}
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>

        {/* Full Agenda Below the Poster */}
        <div
          className={`mt-3 rounded-xl border bg-[#0B0B10]/94 p-3.5 transition-colors duration-300 sm:p-4 ${
            isActive
              ? 'border-[#cba258]/45'
              : 'border-white/[0.09] group-hover:border-[#cba258]/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-medium tracking-[0.16em] uppercase text-[#cba258] tabular-nums">
            <span>
              {idxNum} · {committee.acronym} · {committee.delegatesCount} Seats
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <h4 className="mt-1 font-serif text-base font-medium leading-snug text-[#f5f0e6] sm:text-lg">
            {committee.name}
          </h4>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[#9A958C] sm:text-xs">
            {committee.agenda}
          </p>
        </div>
      </article>
    </GentleTiltCard>
  );
}

function SurpriseRedactedSlideCard({ isActive }: { isActive: boolean }) {
  return (
    <GentleTiltCard className="w-full">
      <div
        aria-label="Locked Surprise Committee — Classified"
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border bg-[#0B0B10]/96 p-5 shadow-[0_28px_70px_-12px_rgba(0,0,0,0.95)] transition-colors duration-300 sm:p-7 ${
          isActive ? 'border-[#cba258]/45' : 'border-[#cba258]/25'
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.09] pb-4">
            <div className="flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#cba258] sm:text-[11px]">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>07 · Surprise Committee</span>
            </div>

            <div
              aria-label="Classified Stamp"
              className="inline-block -rotate-6 border-2 border-[#8E2A1E] px-3 py-1 font-typewriter text-xs font-bold tracking-[0.24em] uppercase text-[#8E2A1E] shadow-[inset_0_0_0_1px_rgba(142,42,30,0.22)] sm:text-sm"
            >
              CLASSIFIED
            </div>
          </div>

          {/* Redacted Visual Silhouette */}
          <div className="mt-5 flex h-[155px] flex-col justify-center gap-3 rounded-xl border border-white/[0.08] bg-black/80 p-5 sm:h-[205px] lg:h-[235px]">
            <p className="font-typewriter text-[10px] tracking-[0.22em] uppercase text-[#9A958C]">
              DOSSIER // EYES ONLY
            </p>
            <div aria-label="Redacted chamber line 1" className="h-5 w-4/5 bg-black border border-white/[0.12]" />
            <div aria-label="Redacted chamber line 2" className="h-5 w-3/5 bg-black border border-white/[0.12]" />
            <div aria-label="Redacted chamber line 3" className="h-4 w-full bg-black border border-white/[0.1]" />
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9A958C]">
                Chamber:
              </span>
              <span
                aria-label="Redacted chamber name"
                className="inline-block h-5 w-40 border border-white/[0.14] bg-black sm:w-48"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#9A958C]">
                Agenda Briefing:
              </span>
              <div
                aria-label="Redacted agenda line 1"
                className="h-3.5 w-full border border-white/[0.12] bg-black"
              />
              <div
                aria-label="Redacted agenda line 2"
                className="h-3.5 w-4/5 border border-white/[0.12] bg-black"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3.5 text-xs text-[#9A958C]">
          <span>Identity &amp; mandate locked until official reveal.</span>
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#cba258]">
            Locked
          </span>
        </div>
      </div>
    </GentleTiltCard>
  );
}

export const CommitteesSection = React.memo(function CommitteesSection({
  onRegisterCommittee,
}: CommitteesSectionProps) {
  const [selectedCommittee, setSelectedCommittee] = useState<Committee | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!selectedCommittee) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCommittee(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCommittee]);

  useEffect(() => {
    const stage = pinStageRef.current;
    const track = trackRef.current;
    if (!stage || !track || prefersReducedMotion) return;

    const getCardOffsetBounds = () => {
      const cards = cardRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
      if (cards.length === 0) return { startX: 0, endX: 0 };
      const first = cards[0];
      const last = cards[cards.length - 1];
      const halfStage = stage.clientWidth / 2;
      const startX = halfStage - (first.offsetLeft + first.offsetWidth / 2);
      const endX = halfStage - (last.offsetLeft + last.offsetWidth / 2);
      return { startX, endX };
    };

    const applyCardEmphasis = (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      const activeFloat = clamped * (TOTAL_SLIDES - 1);

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dist = Math.min(1, Math.abs(activeFloat - idx));
        const scale = 1.04 - dist * 0.12;
        const opacity = 1 - dist * 0.54;
        gsap.set(el, { scale, opacity });
      });

      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, { scaleX: Math.max(0.06, clamped) });
      }

      const nearest = Math.round(activeFloat);
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));
    };

    const ctx = gsap.context(() => {
      const { startX } = getCardOffsetBounds();
      gsap.set(track, { x: startX });
      applyCardEmphasis(0);

      gsap.fromTo(
        track,
        { x: () => getCardOffsetBounds().startX },
        {
          x: () => getCardOffsetBounds().endX,
          ease: 'none',
          scrollTrigger: {
            trigger: stage,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.7,
            start: 'top top',
            end: () => {
              const { startX: sx, endX: ex } = getCardOffsetBounds();
              return `+=${Math.max(900, Math.abs(ex - sx))}`;
            },
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              applyCardEmphasis(self.progress);
            },
            onUpdate: (self) => {
              applyCardEmphasis(self.progress);
            },
          },
        }
      );
    }, pinStageRef);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize, { passive: true });

    const refreshTimeout = window.setTimeout(() => ScrollTrigger.refresh(), 250);

    return () => {
      window.clearTimeout(refreshTimeout);
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  const activeLabel =
    activeIndex < COMMITTEES.length
      ? `${COMMITTEES[activeIndex].acronym} — ${COMMITTEES[activeIndex].name}`
      : 'Surprise Committee — Classified';

  return (
    <section id="committees" className="relative z-10 w-full overflow-x-clip">
      {/* Editorial Section Header & Centerpiece */}
      <div className="mx-auto w-full max-w-6xl px-4 pt-12 pb-2 sm:px-6 lg:px-8 lg:pt-16">
        <div className="mb-6 flex flex-col justify-between gap-5 border-b border-white/[0.09] pb-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
              02 // CHAMBERS OF DEBATE
            </p>
            <WordRevealHeading
              text="The Committees"
              as="h2"
              className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F3EFE6] sm:text-5xl [text-wrap:balance]"
            />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#9A958C]">
            Six official councils orbiting Aurora Summit 1.0. Select any committee to inspect its
            full mandate and register.
          </p>
        </div>

        <ConstellationCenterpiece />
      </div>

      {/* Pinned Sideways Scroll Stage (Same geometry on phone, tablet, and desktop) */}
      {prefersReducedMotion ? (
        <div className="mx-auto flex w-full max-w-6xl snap-x snap-mandatory items-start gap-6 overflow-x-auto px-4 py-8 sm:px-6 lg:px-8">
          {COMMITTEES.map((committee, idx) => (
            <div
              key={committee.id}
              className="w-[78vw] max-w-[300px] shrink-0 snap-center sm:w-[330px] lg:w-[360px]"
            >
              <CommitteeSlideCard
                committee={committee}
                index={idx}
                isActive={idx === 0}
                onSelect={setSelectedCommittee}
              />
            </div>
          ))}
          <div className="w-[78vw] max-w-[300px] shrink-0 snap-center sm:w-[330px] lg:w-[360px]">
            <SurpriseRedactedSlideCard isActive={false} />
          </div>
        </div>
      ) : (
        <div
          ref={pinStageRef}
          className="relative flex min-h-[100dvh] w-full flex-col justify-center overflow-x-clip pt-20 pb-6 sm:pt-24 sm:pb-8"
        >
          {/* Minimal Stage Status Bar */}
          <div className="mx-auto mb-4 flex w-full max-w-6xl items-center justify-between gap-4 px-4 sm:mb-6 sm:px-6 lg:px-8">
            <p className="truncate font-mono text-[10px] tracking-[0.18em] uppercase text-[#cba258] sm:text-[11px]">
              {activeLabel}
            </p>
            <span className="shrink-0 font-mono text-[10px] tracking-[0.2em] uppercase text-[#9A958C] tabular-nums sm:text-[11px]">
              {String(activeIndex + 1).padStart(2, '0')} / {String(TOTAL_SLIDES).padStart(2, '0')}
            </span>
          </div>

          {/* Horizontal Poster Track */}
          <div
            ref={trackRef}
            className="flex items-start gap-6 will-change-transform sm:gap-10 lg:gap-14"
          >
            {COMMITTEES.map((committee, idx) => (
              <div
                key={committee.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="w-[76vw] max-w-[300px] shrink-0 origin-center will-change-transform sm:w-[340px] lg:w-[370px]"
              >
                <CommitteeSlideCard
                  committee={committee}
                  index={idx}
                  isActive={activeIndex === idx}
                  onSelect={setSelectedCommittee}
                />
              </div>
            ))}

            {/* Last Card: Surprise Redacted Card */}
            <div
              ref={(el) => {
                cardRefs.current[COMMITTEES.length] = el;
              }}
              className="w-[76vw] max-w-[300px] shrink-0 origin-center will-change-transform sm:w-[340px] lg:w-[370px]"
            >
              <SurpriseRedactedSlideCard isActive={activeIndex === COMMITTEES.length} />
            </div>
          </div>

          {/* Subtle Track Progress Hairline */}
          <div className="mx-auto mt-5 w-full max-w-6xl px-4 sm:mt-7 sm:px-6 lg:px-8">
            <div className="relative h-px w-full overflow-hidden bg-white/[0.1]">
              <div
                ref={progressBarRef}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full w-full bg-[#cba258] will-change-transform"
              />
            </div>
          </div>
        </div>
      )}

      {/* Committee Dossier Modal */}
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
              role="dialog"
              aria-modal="true"
              aria-labelledby="committee-dossier-title"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#cba258]/30 bg-[#0a0806]/95 p-6 backdrop-blur-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedCommittee(null)}
                aria-label="Close committee dossier"
                className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.12] bg-[#060608]/85 text-[#f5f0e6] transition-transform duration-150 hover:border-[#cba258]/60 hover:text-[#cba258] active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-1 gap-7 md:grid-cols-12">
                <div className="overflow-hidden rounded-xl border-0 bg-transparent shadow-[0_24px_60px_-12px_rgba(0,0,0,0.95)] md:col-span-5">
                  <img
                    src={selectedCommittee.posterUrl}
                    alt={`${selectedCommittee.acronym} Poster`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>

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
                    <MagneticInteractive>
                      <button
                        type="button"
                        onClick={() => setSelectedCommittee(null)}
                        className="min-h-[42px] rounded-full border border-white/[0.14] px-5 py-2 text-xs font-medium text-[#9A958C] transition-colors hover:border-white/[0.25] hover:text-[#f5f0e6]"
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
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#cba258] px-6 py-2 text-xs font-semibold text-[#0a0806] transition-colors hover:bg-[#d8b46e]"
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
