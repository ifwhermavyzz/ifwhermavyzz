import { useEffect, useRef } from 'react';

/** Follows the pointer by updating CSS variables directly, so React never re-renders. */
export function BackgroundSpotlight() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el || e.pointerType === 'touch') return;
      el.style.setProperty('--spot-x', `${e.clientX}px`);
      el.style.setProperty('--spot-y', `${e.clientY}px`);
      el.style.opacity = '1';
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[3] transition-opacity duration-300"
      style={{
        opacity: 0.45,
        background:
          'radial-gradient(560px circle at var(--spot-x, 50%) var(--spot-y, 35%), rgba(212, 175, 55, 0.14), rgba(243, 229, 171, 0.04) 42%, transparent 72%)',
      }}
    />
  );
}
