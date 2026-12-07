import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../data/committees';

/**
 * Minimal obsidian shutter preloader (0% -> 100%)
 * featuring the Aurora Summit 1.0 crest inside a 1px orbital gold ring.
 */
export function Preloader() {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(prefersReducedMotion ? 100 : 0);
  const [done, setDone] = useState(Boolean(prefersReducedMotion));

  useEffect(() => {
    if (prefersReducedMotion) {
      setDone(true);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const duration = 1050;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setDone(true), 200);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="aurora-preloader"
          initial={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.96 }}
          transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060608]"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center"
          >
            {/* 1px Champagne Gold Orbital Ring */}
            <div className="relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 128 128"
                animate={{ rotate: 360 }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <circle
                  cx="64"
                  cy="64"
                  r="62"
                  fill="none"
                  stroke="rgba(201, 168, 76, 0.22)"
                  strokeWidth="1"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="62"
                  fill="none"
                  stroke="#C9A84C"
                  strokeWidth="1"
                  strokeDasharray="64 326"
                  strokeLinecap="round"
                />
              </motion.svg>

              <img
                src={BRAND_ASSETS.logo}
                alt="Aurora Summit Crest"
                referrerPolicy="no-referrer"
                className="relative h-20 w-20 rounded-full border border-[#C9A84C]/50 object-cover sm:h-24 sm:w-24"
              />
            </div>

            <div className="mt-7 font-serif text-sm tracking-[0.28em] text-[#F3EFE6]">
              AURORA SUMMIT 1.0
            </div>
            <div className="mt-2 font-mono text-[11px] font-medium tracking-[0.24em] text-[#C9A84C] tabular-nums">
              {progress}%
            </div>
            <div className="mt-3 h-px w-44 overflow-hidden bg-white/[0.1]">
              <div
                className="h-full bg-[#C9A84C] transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
