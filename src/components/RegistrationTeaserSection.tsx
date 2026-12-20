import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { BRAND_ASSETS } from '../data/committees';
import {
  EARLY_BIRD_ACTIVE,
  EARLY_BIRD_END_LABEL,
  REGISTRATION_FEES,
  STAGE_LABELS,
} from '../data/fees';
import { MagneticInteractive, WordRevealHeading } from './motion/EditorialPrimitives';
import { useIsTouchDevice } from '../hooks/useIsMobileViewport';

interface RegistrationTeaserSectionProps {
  onOpenFile: () => void;
}

export function RegistrationTeaserSection({ onOpenFile }: RegistrationTeaserSectionProps) {
  const folderRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const rawRotX = useMotionValue(0);
  const rawRotY = useMotionValue(0);
  const rotateX = useSpring(rawRotX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRotY, { stiffness: 260, damping: 24 });

  return (
    <section
      id="delegate-registration"
      aria-labelledby="delegate-registration-heading"
      className="relative z-10 mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      {/* Numbered Section Header */}
      <div className="mb-10 text-center">
        <p className="font-typewriter text-xs tracking-[0.24em] uppercase text-[#C9A84C]">
          04 // DELEGATE INTAKE
        </p>
        <WordRevealHeading
          text="Delegate Registration"
          as="h2"
          id="delegate-registration-heading"
          className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F4E9D2] sm:text-5xl [text-wrap:balance]"
        />
      </div>

      {/* Compact Closed Folder Teaser with Soft Ambient Light */}
      <div style={{ perspective: '1000px' }}>
        <motion.div
          ref={folderRef}
          style={
            prefersReducedMotion || isTouch
              ? undefined
              : { rotateX, rotateY, transformStyle: 'preserve-3d' }
          }
          onPointerMove={(e) => {
            if (prefersReducedMotion || isTouch || e.pointerType === 'touch' || !folderRef.current)
              return;
            const rect = folderRef.current.getBoundingClientRect();
            const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
            const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
            rawRotY.set(px * 6);
            rawRotX.set(-py * 6);
          }}
          onPointerLeave={() => {
            rawRotX.set(0);
            rawRotY.set(0);
          }}
          className="relative mx-auto max-w-lg will-change-transform"
        >
          {/* Top Manila Folder Tab */}
          <div className="flex justify-end pr-6">
            <div className="dossier-paper rounded-t-md px-4 py-1.5 font-typewriter text-[10px] tracking-[0.16em] uppercase text-[#1C1710]">
              AS-2026 // /APPLY
            </div>
          </div>

          {/* Borderless Manila Dossier Card */}
          <div className="dossier-paper relative rounded-b-xl rounded-tl-xl p-6 shadow-[0_28px_70px_rgba(0,0,0,0.88)] sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-[#D5C7A3]/65"
            />

            <div className="relative flex flex-col items-center pl-2 text-center">
              <div className="flex w-full items-center justify-between pb-4">
                <div className="flex items-center gap-2.5">
                  <img
                    src={BRAND_ASSETS.logo}
                    alt="Aurora Summit Crest"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-9 w-9 object-cover"
                  />
                  <span className="font-typewriter text-[10px] tracking-[0.14em] uppercase text-[#1C1710]/75">
                    FILE AS-01
                  </span>
                </div>
                <span className="font-typewriter text-[10px] tracking-[0.14em] uppercase text-[#1C1710]/70">
                  SINGLE · CBI · IPL
                </span>
              </div>

              <h3 className="mt-4 font-serif text-2xl font-semibold text-[#1C1710] sm:text-3xl">
                Delegate Application Dossier
              </h3>

              {/* Crimson CLASSIFIED Ink Stamp */}
              <div className="my-5">
                <span className="inline-block -rotate-6 font-typewriter text-xl font-bold tracking-[0.24em] uppercase text-[#8E2A1E] opacity-90 sm:text-2xl">
                  CLASSIFIED
                </span>
              </div>

              {/* Fee Tiers & Stage Labels (plain text, no extra boxes or borders) */}
              <div className="mb-6 w-full max-w-sm space-y-2.5 text-center font-typewriter text-[#1C1710]">
                {EARLY_BIRD_ACTIVE && (
                  <div>
                    <p className="text-[10px] tracking-[0.16em] uppercase text-[#8E2A1E]">
                      {STAGE_LABELS.stage1}
                    </p>
                    <p className="text-xs tracking-[0.06em] sm:text-sm">
                      Early Bird (Single){' '}
                      <span className="font-bold text-[#8E2A1E] tabular-nums">
                        Rs {REGISTRATION_FEES.single.earlyBird}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[10px] tracking-[0.1em] text-[#1C1710]/70">
                      {EARLY_BIRD_END_LABEL}
                    </p>
                  </div>
                )}

                <div className="space-y-1">
                  <p className="text-[10px] tracking-[0.16em] uppercase text-[#1C1710]/70">
                    {STAGE_LABELS.stage2}
                  </p>
                  <p className="text-xs tracking-[0.04em] tabular-nums sm:text-[13px]">
                    Single Rs {REGISTRATION_FEES.single.regular} · Double Rs{' '}
                    {REGISTRATION_FEES.double.amount} · Triple Rs {REGISTRATION_FEES.triple.amount}
                  </p>
                </div>

                <p className="pt-1 font-sans text-[11px] italic text-[#1C1710]/70">
                  {STAGE_LABELS.stage3Note}
                </p>
              </div>

              <MagneticInteractive className="w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onOpenFile}
                  className="group inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#1C1710] px-7 py-2.5 font-typewriter text-xs tracking-[0.14em] uppercase text-[#E9DFC7] transition-colors duration-150 hover:text-[#C9A84C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:w-auto"
                >
                  <span>Open your file</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              </MagneticInteractive>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
