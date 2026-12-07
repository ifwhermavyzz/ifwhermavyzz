import React, { Suspense, lazy } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../data/committees';

const GoldenSpaceParticles = lazy(() => import('./three/GoldenSpaceParticles'));

/**
 * Obsidian #060608 atmospheric backdrop blending deep celestial imagery
 * subtly beneath editorial typography and ultra-fine starlight dust.
 */
export const SpaceParallaxBackground = React.memo(function SpaceParallaxBackground() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const yShift = useTransform(scrollYProgress, [0, 1], ['0%', '-16%']);
  const scaleShift = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060608]"
      >
        <motion.div
          style={prefersReducedMotion ? undefined : { y: yShift, scale: scaleShift }}
          className="absolute -inset-x-0 -top-[4%] h-[122%] w-full will-change-transform"
        >
          <img
            src={BRAND_ASSETS.spaceBg}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-30 saturate-75"
          />
        </motion.div>

        {/* Deep Obsidian (#060608) Vignette preserving crisp typography contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 24%, rgba(6, 6, 8, 0.42) 0%, rgba(6, 6, 8, 0.82) 64%, rgba(6, 6, 8, 0.97) 100%)',
          }}
        />
      </div>

      {/* Lazy-loaded R3F Ultra-Fine Starlight Particles */}
      <Suspense fallback={null}>
        <GoldenSpaceParticles />
      </Suspense>
    </>
  );
});
