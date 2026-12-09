import React, { Suspense, lazy, useEffect, useState } from 'react';

const GoldenSpaceParticles = lazy(() => import('./three/GoldenSpaceParticles'));

interface SpaceParallaxBackgroundProps {
  paused?: boolean;
}

/**
 * Pure black (#000000) space canvas preserving continuous twinkling gold stars across all sections below the hero.
 */
export const SpaceParallaxBackground = React.memo(function SpaceParallaxBackground({
  paused = false,
}: SpaceParallaxBackgroundProps) {
  const [pastHeroFold, setPastHeroFold] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 120 : false
  );

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 120;
      setPastHeroFold((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black"
      />

      {pastHeroFold && (
        <Suspense fallback={null}>
          <GoldenSpaceParticles paused={paused} />
        </Suspense>
      )}
    </>
  );
});
