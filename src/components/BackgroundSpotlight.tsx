import { useEffect, useRef } from 'react';

/** Follows the pointer via CSS variables directly with zero React re-renders. */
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
        opacity: 0.35,
        background:
          'radial-gradient(520px circle at var(--spot-x, 50%) var(--spot-y, 35%), rgba(201, 168, 76, 0.08), rgba(230, 211, 153, 0.02) 42%, transparent 72%)',
      }}
    />
  );
}
