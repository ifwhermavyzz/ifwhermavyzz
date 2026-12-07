import { useEffect, useState } from 'react';

/**
 * Tracks mobile viewport (< 768px) via matchMedia so changes fire only when
 * crossing the breakpoint, leaving desktop (>= 768px) untouched.
 */
export function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return isMobile;
}

/**
 * Tracks touch-primary devices (phones, iPads, tablets) including larger
 * tablet viewports (>= 768px) where mouse-hover 3D tilt or pointer spotlights
 * feel sticky or unnecessary.
 */
export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.innerWidth < 768 ||
      window.matchMedia('(hover: none), (pointer: coarse)').matches
    );
  });

  useEffect(() => {
    const widthMq = window.matchMedia('(max-width: 767px)');
    const pointerMq = window.matchMedia('(hover: none), (pointer: coarse)');
    const sync = () => setIsTouch(widthMq.matches || pointerMq.matches);
    sync();
    widthMq.addEventListener('change', sync);
    pointerMq.addEventListener('change', sync);
    return () => {
      widthMq.removeEventListener('change', sync);
      pointerMq.removeEventListener('change', sync);
    };
  }, []);

  return isTouch;
}

/**
 * Tracks desktop >= 1024px (Tailwind lg breakpoint) so orbital layouts
 * only mount one set of shared-element layoutId cards at a time.
 */
export function useIsDesktopViewport(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return isDesktop;
}
