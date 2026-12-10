import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { BRAND_ASSETS } from '../data/committees';

type PreloaderStage = 'trace' | 'wireframe' | 'reveal' | 'lockup';

/**
 * 4.2s Brand-reel inspired opening reveal (Endosia-style incoming circuit traces,
 * ignition spark, staggered wireframe crest construction, golden shockwave bloom,
 * sheen sweep, and horizontal crest-and-wordmark lockup) for Aurora Summit 1.0.
 * Scoped with MotionConfig reducedMotion="never" so laptop/desktop OS motion
 * presets never hide or freeze the intro reveal.
 */
export function Preloader() {
  const [stage, setStage] = useState<PreloaderStage>('trace');
  const [done, setDone] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [centerOffset, setCenterOffset] = useState<number>(0);
  const [measured, setMeasured] = useState(false);

  const rowRef = useRef<HTMLDivElement | null>(null);
  const crestRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (done) return;
    let active = true;

    const updateOffset = () => {
      if (!active) return;
      const row = rowRef.current;
      const crest = crestRef.current;
      if (!row || !crest) return;

      const crestWidth = crest.offsetWidth;
      const rowWidth = row.offsetWidth;
      const computedOffset = rowWidth / 2 - crestWidth / 2;

      if (Number.isFinite(computedOffset) && computedOffset >= 0) {
        setCenterOffset(computedOffset);
      } else {
        const rowRect = row.getBoundingClientRect();
        const crestRect = crest.getBoundingClientRect();
        setCenterOffset(rowRect.left + rowRect.width / 2 - (crestRect.left + crestRect.width / 2));
      }
      setMeasured(true);
    };

    updateOffset();

    const observer =
      typeof ResizeObserver !== 'undefined' && rowRef.current
        ? new ResizeObserver(updateOffset)
        : null;
    if (observer && rowRef.current) {
      observer.observe(rowRef.current);
    }

    if (document.fonts?.ready) {
      void document.fonts.ready.then(updateOffset);
    }

    window.addEventListener('resize', updateOffset);
    return () => {
      active = false;
      observer?.disconnect();
      window.removeEventListener('resize', updateOffset);
    };
  }, [done]);

  useEffect(() => {
    const tWireframe = window.setTimeout(() => setStage('wireframe'), 720);
    const tReveal = window.setTimeout(() => setStage('reveal'), 1880);
    const tLockup = window.setTimeout(() => setStage('lockup'), 2680);
    const tDone = window.setTimeout(() => setDone(true), 4250);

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
  }, []);

  const isWireframeOrLater = stage !== 'trace';
  const isRevealOrLater = stage === 'reveal' || stage === 'lockup';
  const isLockup = stage === 'lockup';

  return (
    <MotionConfig reducedMotion="never">
      <AnimatePresence>
        {!done && (
          <motion.div
            key="aurora-preloader"
            role="presentation"
            initial={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.025 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#050403] select-none"
          >
            {/* Warm dark bronze horizon glow matching the Endosia studio lighting */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{
                opacity: isLockup ? 0.92 : isRevealOrLater ? 1 : isWireframeOrLater ? 0.78 : 0.45,
              }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 92% 64% at 50% 95%, rgba(176, 108, 48, 0.28) 0%, rgba(92, 52, 20, 0.13) 45%, rgba(5, 4, 3, 0) 76%)',
              }}
            />

            {/* Subtle upper studio vignette rim */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: isWireframeOrLater ? 0.45 : 0.2 }}
              transition={{ duration: 1 }}
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 75% 45% at 50% 48%, rgba(201, 168, 76, 0.06) 0%, transparent 70%)',
              }}
            />

            {/* Center ignition spark when incoming traces converge (0.55s – 0.95s) */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.2 }}
              animate={
                stage === 'trace'
                  ? { opacity: [0, 0.95, 0.35], scale: [0.2, 1.35, 0.9] }
                  : { opacity: 0, scale: 1.6 }
              }
              transition={{ duration: 0.75, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute h-20 w-20 rounded-full sm:h-28 sm:w-28"
              style={{
                background:
                  'radial-gradient(circle, rgba(255, 253, 247, 0.75) 0%, rgba(224, 176, 74, 0.34) 36%, transparent 72%)',
              }}
            />

            {/* Double golden shockwave ring expanding on logo ignition (1.88s+) */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.55 }}
              animate={
                isRevealOrLater
                  ? { opacity: [0, 0.65, 0], scale: [0.65, 1.95, 2.45] }
                  : { opacity: 0, scale: 0.55 }
              }
              transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute h-36 w-36 rounded-full border border-[#E0B04A]/45 sm:h-48 sm:w-48"
            />
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={
                isRevealOrLater
                  ? { opacity: [0, 0.4, 0], scale: [0.55, 2.3, 2.85] }
                  : { opacity: 0, scale: 0.5 }
              }
              transition={{ duration: 1.25, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute h-36 w-36 rounded-full border border-[#FFFDF7]/25 sm:h-48 sm:w-48"
            />

            {/* Warm amber-gold flash bloom behind emblem */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={
                stage === 'reveal'
                  ? { opacity: [0, 0.95, 0.44], scale: [0.72, 1.24, 1.04] }
                  : isLockup
                    ? { opacity: 0.24, scale: 1.08 }
                    : { opacity: 0, scale: 0.72 }
              }
              transition={{ duration: 0.82, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute h-[320px] w-[320px] rounded-full sm:h-[480px] sm:w-[480px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(224, 176, 74, 0.36) 0%, rgba(168, 102, 46, 0.15) 38%, transparent 72%)',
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
                  <stop offset="0%" stopColor="rgba(224, 176, 74, 0.06)" />
                  <stop offset="58%" stopColor="rgba(201, 168, 76, 0.46)" />
                  <stop offset="100%" stopColor="rgba(255, 253, 247, 0.96)" />
                </linearGradient>
                <linearGradient id="auroraTraceLeft" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(224, 176, 74, 0.06)" />
                  <stop offset="58%" stopColor="rgba(201, 168, 76, 0.42)" />
                  <stop offset="100%" stopColor="rgba(255, 253, 247, 0.9)" />
                </linearGradient>
                <linearGradient id="auroraTraceSecondary" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(201, 168, 76, 0.08)" />
                  <stop offset="100%" stopColor="rgba(244, 233, 210, 0.48)" />
                </linearGradient>
              </defs>

              {/* Top-right incoming circuit beam */}
              <motion.path
                d="M 1460 115 L 1110 115 L 945 280 L 755 280 L 720 315"
                fill="none"
                stroke="url(#auroraTraceRight)"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.95 }}
                animate={{
                  pathLength: 1,
                  opacity: isLockup ? 0.14 : isRevealOrLater ? 0.28 : 0.92,
                }}
                transition={{
                  pathLength: { duration: 0.78, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.6 },
                }}
              />

              {/* Bottom-left incoming circuit beam */}
              <motion.path
                d="M -20 785 L 330 785 L 495 620 L 685 620 L 720 585"
                fill="none"
                stroke="url(#auroraTraceLeft)"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.9 }}
                animate={{
                  pathLength: 1,
                  opacity: isLockup ? 0.14 : isRevealOrLater ? 0.28 : 0.9,
                }}
                transition={{
                  pathLength: { duration: 0.82, delay: 0.06, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.6 },
                }}
              />

              {/* Top-left & bottom-right secondary diagonal trace lines */}
              <motion.path
                d="M -20 155 L 260 155 L 415 310 L 580 310"
                fill="none"
                stroke="url(#auroraTraceSecondary)"
                strokeWidth="1.15"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: 1,
                  opacity: isLockup ? 0.1 : isRevealOrLater ? 0.22 : 0.55,
                }}
                transition={{
                  pathLength: { duration: 0.85, delay: 0.16, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.55 },
                }}
              />
              <motion.path
                d="M 1460 745 L 1180 745 L 1025 590 L 860 590"
                fill="none"
                stroke="url(#auroraTraceSecondary)"
                strokeWidth="1.15"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: 1,
                  opacity: isLockup ? 0.1 : isRevealOrLater ? 0.22 : 0.55,
                }}
                transition={{
                  pathLength: { duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.55 },
                }}
              />

              {/* Symmetric wide studio framing rails (mirroring Endosia 00:06–00:08) */}
              <motion.path
                d="M -40 190 L 390 190 L 495 295 L 945 295 L 1050 190 L 1480 190"
                fill="none"
                stroke="rgba(218, 165, 92, 0.24)"
                strokeWidth="1.15"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: isWireframeOrLater ? 1 : 0,
                  opacity: isLockup ? 0.18 : isRevealOrLater ? 0.26 : isWireframeOrLater ? 0.2 : 0,
                }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.path
                d="M -40 710 L 390 710 L 495 605 L 945 605 L 1050 710 L 1480 710"
                fill="none"
                stroke="rgba(218, 165, 92, 0.24)"
                strokeWidth="1.15"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: isWireframeOrLater ? 1 : 0,
                  opacity: isLockup ? 0.18 : isRevealOrLater ? 0.26 : isWireframeOrLater ? 0.2 : 0,
                }}
                transition={{ duration: 1.05, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>

            {/* Center Emblem -> Horizontal Wordmark Lockup */}
            <div
              ref={rowRef}
              className={`relative z-10 flex max-w-[92vw] items-center justify-center gap-3.5 sm:gap-5 ${
                measured ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {/* Crest Stage: draws centered at 1.34x, ignites, then glides left into horizontal lockup */}
              <motion.div
                ref={crestRef}
                initial={false}
                animate={{
                  x: isLockup ? 0 : centerOffset,
                  scale: isLockup ? 1 : isWireframeOrLater ? 1.34 : 1.18,
                }}
                transition={{
                  x: { duration: 0.78, ease: [0.16, 1, 0.3, 1] },
                  scale: { duration: 0.78, ease: [0.16, 1, 0.3, 1] },
                }}
                className="relative flex h-12 w-12 shrink-0 items-center justify-center sm:h-16 sm:w-16"
              >
                {/* Subtle rotating outer precision ring during wireframe & reveal */}
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 180 180"
                  initial={{ opacity: 0, rotate: -25 }}
                  animate={{
                    opacity: isLockup ? 0 : isRevealOrLater ? 0.25 : isWireframeOrLater ? 0.55 : 0,
                    rotate: isRevealOrLater ? 35 : 0,
                  }}
                  transition={{ duration: 1.6, ease: 'easeOut' }}
                  className="pointer-events-none absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)]"
                >
                  <circle
                    cx="90"
                    cy="90"
                    r="84"
                    fill="none"
                    stroke="rgba(224, 176, 74, 0.38)"
                    strokeWidth="0.9"
                    strokeDasharray="4 10"
                  />
                </motion.svg>

                {/* Live SVG Wireframe Blueprint of the Aurora Crest (0.72s -> 1.95s) */}
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 160 160"
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: isRevealOrLater ? 0 : isWireframeOrLater ? 1 : 0,
                    scale: isRevealOrLater ? 0.96 : 1,
                  }}
                  transition={{ duration: 0.42, ease: 'easeOut' }}
                  className="pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)]"
                >
                  {/* Outer & inner circular crest rings */}
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="69"
                    fill="none"
                    stroke="rgba(244, 233, 210, 0.88)"
                    strokeWidth="1.3"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                    transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="53"
                    fill="none"
                    stroke="rgba(201, 168, 76, 0.78)"
                    strokeWidth="1.15"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                    transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  />

                  {/* Central Globe outline & meridians */}
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="25"
                    fill="none"
                    stroke="rgba(244, 233, 210, 0.82)"
                    strokeWidth="1.15"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                    transition={{ duration: 0.68, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.path
                    d="M 55 80 L 105 80 M 80 55 L 80 105 M 64 61 Q 80 80 64 99 M 96 61 Q 80 80 96 99"
                    fill="none"
                    stroke="rgba(201, 168, 76, 0.58)"
                    strokeWidth="0.95"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                    transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  />

                  {/* Crossed Orbital Rings matching the Aurora Summit Crest */}
                  <motion.ellipse
                    cx="80"
                    cy="80"
                    rx="48"
                    ry="16"
                    transform="rotate(-28 80 80)"
                    fill="none"
                    stroke="rgba(255, 253, 247, 0.88)"
                    strokeWidth="1.2"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                    transition={{ duration: 0.74, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.ellipse
                    cx="80"
                    cy="80"
                    rx="45"
                    ry="14"
                    transform="rotate(22 80 80)"
                    fill="none"
                    stroke="rgba(224, 176, 74, 0.78)"
                    strokeWidth="1.1"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                    transition={{ duration: 0.74, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
                  />

                  {/* Top North-Star Sparkle + Accent Star Points */}
                  <motion.path
                    d="M 80 18 L 82 25 L 89 27 L 82 29 L 80 36 L 78 29 L 71 27 L 78 25 Z"
                    fill="none"
                    stroke="rgba(255, 253, 247, 0.94)"
                    strokeWidth="1.05"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                    transition={{ duration: 0.52, delay: 0.56, ease: 'easeOut' }}
                  />
                  <motion.path
                    d="M 46 112 L 47.5 116 L 51.5 117.5 L 47.5 119 L 46 123 L 44.5 119 L 40.5 117.5 L 44.5 116 Z M 114 48 L 115.2 51.2 L 118.4 52.4 L 115.2 53.6 L 114 56.8 L 112.8 53.6 L 109.6 52.4 L 112.8 51.2 Z"
                    fill="none"
                    stroke="rgba(224, 176, 74, 0.82)"
                    strokeWidth="0.9"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isWireframeOrLater ? 1 : 0 }}
                    transition={{ duration: 0.48, delay: 0.66, ease: 'easeOut' }}
                  />
                </motion.svg>

                {/* Real Aurora Summit Crest Image with brief golden sheen sweep */}
                <motion.div
                  initial={false}
                  animate={{
                    opacity: isRevealOrLater ? 1 : 0,
                    scale: isRevealOrLater ? 1 : 0.88,
                  }}
                  transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
                  className="relative h-full w-full overflow-hidden rounded-full shadow-[0_0_38px_rgba(201,168,76,0.38)]"
                >
                  {!imgFailed ? (
                    <img
                      src={BRAND_ASSETS.logo}
                      alt="Aurora Summit 1.0 Crest"
                      referrerPolicy="no-referrer"
                      decoding="sync"
                      loading="eager"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full rounded-full object-cover ring-1 ring-[#E0B04A]/40"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-full border border-[#E0B04A]/50 bg-[#120D08] font-serif text-lg font-semibold text-[#F4E9D2]">
                      A
                    </div>
                  )}

                  {/* Subtle diagonal golden light sheen sweeping across crest */}
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: '-140%', opacity: 0 }}
                    animate={
                      stage === 'reveal'
                        ? { x: ['-140%', '150%'], opacity: [0, 0.65, 0] }
                        : { x: '150%', opacity: 0 }
                    }
                    transition={{ duration: 0.72, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-0 -skew-x-12"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent 0%, rgba(255, 253, 247, 0.55) 50%, transparent 100%)',
                    }}
                  />
                </motion.div>
              </motion.div>

              {/* Wordmark Lockup Reveal beside the Crest (overflow-hidden + pure transform/opacity for 100% mobile & laptop smoothness) */}
              <div className="overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{
                    opacity: isLockup ? 1 : 0,
                    x: isLockup ? 0 : -28,
                  }}
                  transition={{
                    duration: 0.74,
                    delay: isLockup ? 0.12 : 0,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex flex-col text-left"
                >
                  <div className="flex items-baseline gap-2 whitespace-nowrap">
                    <span className="font-serif text-[1.42rem] leading-none font-medium tracking-[0.02em] text-[#FFFDF7] sm:text-[2.2rem] md:text-[2.6rem]">
                      Aurora Summit
                    </span>
                    <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#E0B04A] sm:text-xs">
                      1.0
                    </span>
                  </div>

                  {/* Subtle golden accent hairline sweeping out below title */}
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={{
                      scaleX: isLockup ? 1 : 0,
                      opacity: isLockup ? 0.55 : 0,
                    }}
                    transition={{
                      duration: 0.68,
                      delay: isLockup ? 0.28 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="mt-1.5 h-[1px] w-full origin-left bg-gradient-to-r from-[#E0B04A]/80 via-[#F4E9D2]/40 to-transparent"
                  />

                  <motion.span
                    initial={false}
                    animate={{
                      opacity: isLockup ? 1 : 0,
                      y: isLockup ? 0 : 6,
                    }}
                    transition={{
                      duration: 0.55,
                      delay: isLockup ? 0.34 : 0,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="mt-1.5 font-serif text-[11px] italic tracking-[0.14em] text-[#F4E9D2]/74 whitespace-nowrap sm:text-xs"
                  >
                    A Constellation of Voices
                  </motion.span>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
