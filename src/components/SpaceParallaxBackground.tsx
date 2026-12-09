import React, { Suspense, lazy } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../data/committees';

const GoldenSpaceParticles = lazy(() => import('./three/GoldenSpaceParticles'));

/**
 * Pure black (#000000) space canvas preserving the golden star constellation.
 */
export const SpaceParallaxBackground = React.memo(function SpaceParallaxBackground() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const yShift = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);
  const scaleShift = useTransform(scrollYProgress, [0, 1], [1.02, 1.06]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black"
      >
        <motion.div
          style={prefersReducedMotion ? undefined : { y: yShift, scale: scaleShift }}
          className="absolute -inset-x-0 -top-[4%] h-[122%] w-full will-change-transform"
        >
          <img
            src={BRAND_ASSETS.spaceBg}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-12 grayscale"
          />
        </motion.div>

        {/* Deep pure black vignette keeping the background pure #000000 */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.92) 45%, rgba(0, 0, 0, 0.98) 100%)',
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
