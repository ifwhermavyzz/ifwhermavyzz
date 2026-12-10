import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../data/committees';

type PreloaderStage = 'trace' | 'wireframe' | 'reveal' | 'lockup';

/**
 * Brand-reel inspired opening reveal (Endosia-style circuit traces,
 * live wireframe draw-in, warm amber-gold flash, and horizontal crest lockup)
 * tailored exclusively to Aurora Summit 1.0.
 */
export function Preloader() {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<PreloaderStage>('trace');
  const [done, setDone] = useState(Boolean(prefersReducedMotion));
  const [imgFailed, setImgFailed] = useState(false);
  const [centerOffset, setCenterOffset] = useState<number>(0);
  const [measured, setMeasured] = useState(false);

  const rowRef = useRef<HTMLDivElement | null>(null);
  const crestRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (done) return;

    const updateOffset = () => {
      const row = rowRef.current;
      const crest = crestRef.current;
      if (!row || !crest) return;

      const rowRect = row.getBoundingClientRect();
      const crestRect = crest.getBoundingClientRect();
      const rowCenterX = rowRect.left + rowRect.width / 2;
      const crestCenterX = crestRect.left + crestRect.width / 2;

      // Read current untransformed center gap when in initial layout, or compute from widths
      const crestWidth = crest.offsetWidth;
      const rowWidth = row.offsetWidth;
      const computedOffset = rowWidth / 2 - crestWidth / 2;
      const fallbackOffset = rowCenterX - crestCenterX;

      setCenterOffset(Number.isFinite(computedOffset) && computedOffset > 0 ? computedOffset : fallbackOffset);
      setMeasured(true);
    };

    updateOffset();
    window.addEventListener('resize', updateOffset);
    return () => window.removeEventListener('resize', updateOffset);
  }, [done]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDone(true);
      return;
    }

    const tWireframe = window.setTimeout(() => setStage('wireframe'), 260);
    const tReveal = window.setTimeout(() => setStage('reveal'), 1020);
    const tLockup = window.setTimeout(() => setStage('lockup'), 1460);
    const tDone = window.setTimeout(() => setDone(true), 2460);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDone(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(tWireframe);
      window.clearTimeout(tReveal);
      window.clearTimeout(tLockup);
      window.clearTimeout(tDone);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [prefersReducedMotion]);

  const isWireframeOrLater = stage !== 'trace';
  const isRevealOrLater = stage === 'reveal' || stage === 'lockup';
  const isLockup = stage === 'lockup';

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="aurora-preloader"
          role="presentation"
          onClick={() => setDone(true)}
          initial={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center overflow-hidden bg-[#050403] select-none"
        >
          {/* Warm dark bronze horizon glow matching the brand-reel studio lighting */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: isRevealOrLater ? 1 : 0.72 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 90% 62% at 50% 94%, rgba(168, 102, 46, 0.25) 0%, rgba(92, 52, 20, 0.12) 44%, rgba(5, 4, 3, 0) 76%)',
            }}
          />

          {/* Central subtle amber-gold flash bloom during wireframe -> logo reveal */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.65 }}
            animate={
              stage === 'reveal'
                ? { opacity: [0, 0.9, 0.38], scale: [0.75, 1.18, 1.02] }
                : isLockup
                  ? { opacity: 0.22, scale: 1.06 }
                  : { opacity: 0, scale: 0.75 }
            }
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-[320px] w-[320px] rounded-full sm:h-[440px] sm:w-[440px]"
            style={{
              background:
                'radial-gradient(circle, rgba(224, 176, 74, 0.34) 0%, rgba(168, 102, 46, 0.14) 38%, transparent 72%)',
            }}
          />

          {/* Full-bleed responsive architectural circuit trace lines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="auroraTraceRight" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(224, 176, 74, 0.08)" />
                <stop offset="62%" stopColor="rgba(201, 168, 76, 0.42)" />
                <stop offset="100%" stopColor="rgba(255, 253, 247, 0.92)" />
              </linearGradient>
              <linearGradient id="auroraTraceLeft" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(224, 176, 74, 0.08)" />
                <stop offset="62%" stopColor="rgba(201, 168, 76, 0.38)" />
                <stop offset="100%" stopColor="rgba(255, 253, 247, 0.85)" />
              </linearGradient>
            </defs>

            {/* Primary top-right incoming circuit trace */}
            <motion.path
              d="M 1460 120 L 1110 120 L 945 285 L 745 285 L 720 310"
              fill="none"
              stroke="url(#auroraTraceRight)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0.9 }}
              animate={{
                pathLength: 1,
                opacity: isLockup ? 0.16 : isRevealOrLater ? 0.28 : 0.9,
              }}
              transition={{
                pathLength: { duration: 0.62, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.5 },
              }}
            />

            {/* Primary bottom-left incoming circuit trace */}
            <motion.path
              d="M -20 780 L 330 780 L 495 615 L 695 615 L 720 590"
              fill="none"
              stroke="url(#auroraTraceLeft)"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0.85 }}
              animate={{
                pathLength: 1,
                opacity: isLockup ? 0.16 : isRevealOrLater ? 0.28 : 0.85,
              }}
              transition={{
                pathLength: { duration: 0.66, delay: 0.06, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.5 },
              }}
            />

            {/* Symmetric wide framing studio lines (visible around lockup like Endosia 00:07–00:08) */}
            <motion.path
              d="M -40 190 L 390 190 L 495 295 L 945 295 L 1050 190 L 1480 190"
              fill="none"
              stroke="rgba(218, 165, 92, 0.2)"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: isWireframeOrLater ? 1 : 0,
                opacity: isRevealOrLater ? 0.22 : isWireframeOrLater ? 0.16 : 0,
              }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.path
              d="M -40 710 L 390 710 L 495 605 L 945 605 L 1050 710 L 1480 710"
              fill="none"
              stroke="rgba(218, 165, 92, 0.2)"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: isWireframeOrLater ? 1 : 0,
                opacity: isRevealOrLater ? 0.22 : isWireframeOrLater ? 0.16 : 0,
              }}
              transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>

          {/* Center Emblem -> Horizontal Wordmark Lockup */}
          <div
            ref={rowRef}
            className={`relative z-10 flex max-w-[92vw] items-center justify-center gap-3.5 sm:gap-5 ${
              measured ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* Crest Stage: starts centered & scaled 1.32x, then glides cleanly left into lockup */}
            <motion.div
              ref={crestRef}
              initial={false}
              animate={{
                x: isLockup ? 0 : centerOffset,
                scale: isLockup ? 1 : 1.3,
              }}
              transition={{
                duration: 0.64,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative flex h-12 w-12 shrink-0 items-center justify-center sm:h-16 sm:w-16"
            >
              {/* Live SVG Wireframe of the Aurora Crest (0.26s -> 1.05s) */}
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 160 160"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: isRevealOrLater ? 0 : isWireframeOrLater ? 1 : 0,
                  scale: isRevealOrLater ? 0.96 : 1,
                }}
                transition={{ duration: 0.34, ease: 'easeOut' }}
                className="pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)]"
              >
                {/* Outer & inner circular crest rings */}
                <motion.circle
                  cx="80"
                  cy="80"
                  r="69"
                  fill="none"
                  stroke="rgba(244, 233, 210, 0.85)"
                  strokeWidth="1.3"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.circle
                  cx="80"
                  cy="80"
                  r="53"
                  fill="none"
                  stroke="rgba(201, 168, 76, 0.72)"
                  strokeWidth="1.15"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                  transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Central Globe outline & meridians */}
                <motion.circle
                  cx="80"
                  cy="80"
                  r="25"
                  fill="none"
                  stroke="rgba(244, 233, 210, 0.78)"
                  strokeWidth="1.15"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                  transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  d="M 55 80 L 105 80 M 80 55 L 80 105 M 64 61 Q 80 80 64 99 M 96 61 Q 80 80 96 99"
                  fill="none"
                  stroke="rgba(201, 168, 76, 0.52)"
                  strokeWidth="0.95"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                  transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Crossed Orbital Rings matching the Aurora Summit Crest */}
                <motion.ellipse
                  cx="80"
                  cy="80"
                  rx="48"
                  ry="16"
                  transform="rotate(-28 80 80)"
                  fill="none"
                  stroke="rgba(255, 253, 247, 0.85)"
                  strokeWidth="1.2"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                  transition={{ duration: 0.62, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.ellipse
                  cx="80"
                  cy="80"
                  rx="45"
                  ry="14"
                  transform="rotate(22 80 80)"
                  fill="none"
                  stroke="rgba(224, 176, 74, 0.75)"
                  strokeWidth="1.1"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                  transition={{ duration: 0.62, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Top North-Star Sparkle */}
                <motion.path
                  d="M 80 18 L 82 25 L 89 27 L 82 29 L 80 36 L 78 29 L 71 27 L 78 25 Z"
                  fill="none"
                  stroke="rgba(255, 253, 247, 0.9)"
                  strokeWidth="1"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                  transition={{ duration: 0.45, delay: 0.3, ease: 'easeOut' }}
                />
              </motion.svg>

              {/* Real Aurora Summit Crest Image (fades in smoothly as warm glow blooms) */}
              <motion.div
                initial={false}
                animate={{
                  opacity: isRevealOrLater ? 1 : 0,
                  scale: isRevealOrLater ? 1 : 0.9,
                }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="relative h-full w-full rounded-full shadow-[0_0_32px_rgba(201,168,76,0.34)]"
              >
                {!imgFailed ? (
                  <img
                    src={BRAND_ASSETS.logo}
                    alt="Aurora Summit 1.0 Crest"
                    referrerPolicy="no-referrer"
                    decoding="sync"
                    loading="eager"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full rounded-full object-cover ring-1 ring-[#E0B04A]/35"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-full border border-[#E0B04A]/50 bg-[#120D08] font-serif text-lg font-semibold text-[#F4E9D2]">
                    A
                  </div>
                )}
              </motion.div>
            </motion.div>

            {/* Wordmark Reveal beside the Crest */}
            <motion.div
              initial={false}
              animate={{
                opacity: isLockup ? 1 : 0,
                x: isLockup ? 0 : -14,
                clipPath: isLockup ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
              }}
              transition={{
                duration: 0.58,
                delay: isLockup ? 0.08 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col text-left"
            >
              <div className="flex items-baseline gap-2 whitespace-nowrap">
                <span className="font-serif text-[1.42rem] leading-none font-medium tracking-[0.02em] text-[#FFFDF7] sm:text-[2.2rem] md:text-[2.55rem]">
                  Aurora Summit
                </span>
                <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#E0B04A] sm:text-xs">
                  1.0
                </span>
              </div>
              <span className="mt-1 font-serif text-[11px] italic tracking-[0.14em] text-[#F4E9D2]/70 whitespace-nowrap sm:mt-1.5 sm:text-xs">
                A Constellation of Voices
              </span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
