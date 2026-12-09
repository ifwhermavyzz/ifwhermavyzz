import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

/** Toggle to false to hide the live searchlight reveal under the drone. */
export const APPLICATIONS_LIVE = true;

interface DroneLiveSectionProps {
  onOpenApply: () => void;
}

export function DroneLiveSection({ onOpenApply }: DroneLiveSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(sectionRef, { once: false, amount: 0.25 });
  const [droneLit, setDroneLit] = useState(Boolean(prefersReducedMotion));

  useEffect(() => {
    if (!APPLICATIONS_LIVE) return;
    if (prefersReducedMotion) {
      setDroneLit(true);
      return;
    }

    const handleSearchlight = (e: Event) => {
      const detail = (e as CustomEvent<{ lit?: boolean }>).detail;
      if (detail?.lit) setDroneLit(true);
    };
    window.addEventListener('aurora:drone-searchlight', handleSearchlight);

    const fallbackTimer = window.setTimeout(() => setDroneLit(true), 900);
    return () => {
      window.removeEventListener('aurora:drone-searchlight', handleSearchlight);
      window.clearTimeout(fallbackTimer);
    };
  }, [prefersReducedMotion]);

  const showLight = Boolean(prefersReducedMotion || isInView || droneLit);

  return (
    <section
      ref={sectionRef}
      id="applications-live"
      aria-label="Delegate applications status"
      className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-4 pt-2 pb-10 text-center sm:px-6 sm:pt-4 sm:pb-14"
    >
      {/* Clear Hover Corridor Above Light for the Fixed 3D Recon Drone */}
      <div
        id="drone-hover-target"
        aria-hidden="true"
        className="pointer-events-none h-[125px] w-full sm:h-[165px]"
      />

      {/* Illuminated Searchlight Reveal Directly Beneath the Drone */}
      {APPLICATIONS_LIVE && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.25, y: 6 }}
          animate={showLight ? { opacity: 1, y: 0 } : { opacity: 0.25, y: 6 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 flex min-h-[64px] items-center justify-center"
        >
          {/* Soft Gold Searchlight Pool (no box, no border, no pill) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-20 -inset-y-8"
            style={{
              background:
                'radial-gradient(ellipse 72% 72% at 50% 42%, rgba(244, 233, 210, 0.16) 0%, rgba(201, 168, 76, 0.11) 42%, transparent 74%)',
            }}
          />

          <a
            href="/apply"
            onClick={(e) => {
              e.preventDefault();
              onOpenApply();
            }}
            className="group relative inline-flex flex-col items-center gap-1 px-4 py-1 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]"
          >
            <span className="font-serif text-xl font-medium tracking-wide text-[#E6D399] sm:text-2xl">
              Delegate Applications are LIVE
            </span>
            <span className="font-mono text-xs font-medium tracking-[0.16em] text-[#C9A84C] transition-colors group-hover:text-[#F4E9D2]">
              Open your file &rarr;
            </span>
          </a>
        </motion.div>
      )}
    </section>
  );
}
