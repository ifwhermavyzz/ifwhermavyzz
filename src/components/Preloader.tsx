import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../data/committees';

/**
 * Minimal deep-black shutter preloader (0% -> 100%)
 * featuring the frameless Aurora Summit 1.0 crest over soft gold ambient light.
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
    const duration = 950;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setDone(true), 160);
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
          transition={{ duration: 0.68, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#080604]"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center"
          >
            <div className="relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(201, 168, 76, 0.16) 0%, rgba(90, 55, 23, 0.08) 45%, transparent 72%)',
                }}
              />
              <img
                src={BRAND_ASSETS.logo}
                alt="Aurora Summit Crest"
                referrerPolicy="no-referrer"
                className="relative h-20 w-20 rounded-full object-cover shadow-[0_20px_50px_rgba(0,0,0,0.9)] sm:h-24 sm:w-24"
              />
            </div>

            <div className="mt-7 font-serif text-sm tracking-[0.28em] text-[#F4E9D2]">
              AURORA SUMMIT 1.0
            </div>
            <div className="mt-2 font-mono text-[11px] font-medium tracking-[0.24em] text-[#C9A84C] tabular-nums">
              {progress}%
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
