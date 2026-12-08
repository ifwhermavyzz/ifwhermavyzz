import React, { Suspense, lazy } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../data/committees';

const GoldenSpaceParticles = lazy(() => import('./three/GoldenSpaceParticles'));

/**
 * Deep black (#080604) space canvas accented by three wide, ultra-soft
 * goldenish-brown ambient glows fading completely into black beneath the star constellation.
 */
export const SpaceParallaxBackground = React.memo(function SpaceParallaxBackground() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const yShift = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  const scaleShift = useTransform(scrollYProgress, [0, 1], [1.02, 1.07]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080604]"
      >
        <motion.div
          style={prefersReducedMotion ? undefined : { y: yShift, scale: scaleShift }}
          className="absolute -inset-x-0 -top-[4%] h-[122%] w-full will-change-transform"
        >
          <img
            src={BRAND_ASSETS.spaceBg}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-18 sepia-[0.35]"
          />
        </motion.div>

        {/* Deep black vignette keeping edges and body overwhelmingly #080604 */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(8, 6, 4, 0.72) 0%, rgba(8, 6, 4, 0.88) 45%, rgba(8, 6, 4, 0.96) 100%)',
          }}
        />

        {/* Glow 1: Wide upper-center warm golden-brown halo fading completely to black */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 42% at 50% 14%, rgba(132, 92, 42, 0.14) 0%, rgba(62, 38, 18, 0.08) 38%, transparent 72%)',
          }}
        />

        {/* Glow 2: Wide mid-left soft bronze aura fading completely into #080604 */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 52% 46% at 14% 56%, rgba(120, 82, 34, 0.11) 0%, rgba(56, 34, 15, 0.05) 42%, transparent 74%)',
          }}
        />

        {/* Glow 3: Wide lower-right muted amber breath fading completely into #080604 */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 54% 44% at 86% 84%, rgba(136, 98, 44, 0.10) 0%, rgba(52, 30, 14, 0.05) 40%, transparent 72%)',
          }}
        />
      </div>

      {/* Lazy-loaded R3F Golden Star Constellation (preserved untouched) */}
      <Suspense fallback={null}>
        <GoldenSpaceParticles />
      </Suspense>
    </>
  );
});
