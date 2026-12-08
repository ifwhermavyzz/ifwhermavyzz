import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { BRAND_ASSETS } from '../data/committees';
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
      {/* Numbered Architectural Section Header */}
      <div className="mb-10 text-center">
        <p className="font-typewriter text-xs tracking-[0.24em] uppercase text-[#C9A84C]">
          04 // DELEGATE INTAKE
        </p>
        <WordRevealHeading
          text="Delegate Registration"
          as="h2"
          id="delegate-registration-heading"
          className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F3EFE6] sm:text-5xl [text-wrap:balance]"
        />
      </div>

      {/* Compact Closed Folder Teaser with Gentle Hover Tilt */}
      <div style={{ perspective: '1000px' }}>
        <motion.div
          ref={folderRef}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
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
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto max-w-lg will-change-transform"
        >
          {/* Top Manila Folder Tab */}
          <div className="flex justify-end pr-6">
            <div className="dossier-paper border-x border-t border-[#1C1710]/25 px-4 py-1.5 font-typewriter text-[10px] tracking-[0.16em] uppercase text-[#1C1710]">
              AS-2026 // /APPLY
            </div>
          </div>

          {/* Folder Card */}
          <div className="dossier-paper relative border border-[#1C1710]/30 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.8)] sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-2.5 border-r border-[#1C1710]/15 bg-[#D5C7A3]/65"
            />

            <div className="relative flex flex-col items-center pl-2 text-center">
              <div className="flex w-full items-center justify-between border-b border-[#1C1710]/20 pb-4">
                <div className="flex items-center gap-2.5">
                  <img
                    src={BRAND_ASSETS.logo}
                    alt="Aurora Summit Crest"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-9 w-9 border border-[#1C1710]/20 object-cover"
                  />
                  <span className="font-typewriter text-[10px] tracking-[0.14em] uppercase text-[#1C1710]/75">
                    FILE AS-01
                  </span>
                </div>
                <span className="font-typewriter text-[10px] tracking-[0.14em] uppercase text-[#1C1710]/70">
                  SINGLE · CBI · IPL
                </span>
              </div>

              <h3 className="mt-5 font-serif text-2xl font-semibold text-[#1C1710] sm:text-3xl">
                Delegate Application Dossier
              </h3>

              {/* Crimson CLASSIFIED Rubber Stamp */}
              <div className="my-5">
                <span className="inline-block -rotate-6 border-[3px] border-[#8E2A1E] px-4 py-1 font-typewriter text-lg font-bold tracking-[0.24em] uppercase text-[#8E2A1E] opacity-90 shadow-[inset_0_0_0_2px_rgba(142,42,30,0.2)]">
                  CLASSIFIED
                </span>
              </div>

              <MagneticInteractive className="w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onOpenFile}
                  className="group inline-flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#1C1710] bg-[#1C1710] px-7 py-2.5 font-typewriter text-xs tracking-[0.14em] uppercase text-[#E9DFC7] transition-colors duration-150 hover:border-[#C9A84C] hover:text-[#C9A84C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:w-auto"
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
