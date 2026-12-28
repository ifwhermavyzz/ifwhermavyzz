import { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

interface WatchDialScrollProgressProps {
  onScrollTop: () => void;
}

const DIAL_CIRCUMFERENCE = 2 * Math.PI * 21; // r = 21

export function WatchDialScrollProgress({ onScrollTop }: WatchDialScrollProgressProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const bezelRotation = useTransform(smoothProgress, [0, 1], [0, 360]);
  const handRotation = useTransform(smoothProgress, [0, 1], [0, 720]);
  const strokeDashoffset = useTransform(smoothProgress, [0, 1], [DIAL_CIRCUMFERENCE, 0]);

  useEffect(() => {
    const unsubscribe = scrollY.on('change', (latest) => {
      setVisible(latest > 140);
    });
    return () => unsubscribe();
  }, [scrollY]);

  return (
    <motion.button
      type="button"
      onClick={onScrollTop}
      aria-label="Scroll to top"
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        scale: visible ? 1 : 0.88,
        y: visible ? 0 : 8,
      }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      style={{ pointerEvents: visible ? 'auto' : 'none' }}
      className="group fixed bottom-4 left-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#0A0704]/78 shadow-[0_12px_34px_rgba(0,0,0,0.85)] backdrop-blur-sm transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:bottom-6 sm:left-6 sm:h-14 sm:w-14"
    >
      {/* Subtle outer gold halo on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(circle, rgba(224, 176, 74, 0.24) 0%, transparent 70%)',
        }}
      />

      <svg
        viewBox="0 0 56 56"
        className="h-full w-full"
        aria-hidden="true"
      >
        {/* Subtle static bezel track */}
        <circle
          cx="28"
          cy="28"
          r="21"
          fill="none"
          stroke="rgba(201, 168, 76, 0.16)"
          strokeWidth="1.25"
        />

        {/* Rotating 60-tick chronometer outer ring */}
        <motion.g
          style={
            prefersReducedMotion
              ? undefined
              : { rotate: bezelRotation, transformOrigin: '28px 28px' }
          }
        >
          <circle
            cx="28"
            cy="28"
            r="25"
            fill="none"
            stroke="rgba(224, 176, 74, 0.42)"
            strokeWidth="1.15"
            strokeDasharray="1.1 5.44"
          />
        </motion.g>

        {/* Scroll-driven golden progress arc */}
        <motion.circle
          cx="28"
          cy="28"
          r="21"
          fill="none"
          stroke="#E0B04A"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray={DIAL_CIRCUMFERENCE}
          style={{
            strokeDashoffset,
            rotate: -90,
            transformOrigin: '28px 28px',
          }}
        />

        {/* Precision rotating watch hand needle */}
        <motion.g
          style={
            prefersReducedMotion
              ? undefined
              : { rotate: handRotation, transformOrigin: '28px 28px' }
          }
        >
          <line
            x1="28"
            y1="28"
            x2="28"
            y2="14.5"
            stroke="#F4E9D2"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Center jewel pin */}
        <circle cx="28" cy="28" r="2.2" fill="#E0B04A" />
        <circle cx="28" cy="28" r="0.9" fill="#0A0704" />
      </svg>
    </motion.button>
  );
}
