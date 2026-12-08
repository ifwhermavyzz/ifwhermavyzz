import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { useIsTouchDevice } from '../../hooks/useIsMobileViewport';

/**
 * Masked editorial typography line reveal.
 * Never stays invisible: starts readable or completes rapidly on mount.
 */
export function MaskedLine({
  children,
  delay = 0,
  className = '',
  trigger = 'mount',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  trigger?: 'mount' | 'inView';
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const [settled, setSettled] = useState(trigger === 'mount');

  useEffect(() => {
    if (prefersReducedMotion || trigger === 'mount') {
      setSettled(true);
      return;
    }
    const el = ref.current;
    if (!el) {
      setSettled(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSettled(true);
          observer.disconnect();
        }
      },
      { rootMargin: '120px 0px', threshold: 0 }
    );
    observer.observe(el);

    const timer = window.setTimeout(() => setSettled(true), 1200);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [prefersReducedMotion, trigger]);

  if (prefersReducedMotion) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span ref={ref} className={`block ${className}`}>
      <motion.span
        initial={{ y: 18 }}
        animate={trigger === 'mount' || settled ? { y: 0 } : { y: 12 }}
        transition={{ duration: 0.72, delay, ease: [0.16, 1, 0.3, 1] }}
        className="block opacity-100 will-change-transform"
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Word-by-word motion reveal for section headings.
 * Text stays visible at opacity: 1 at all times so a missed observer or animation hiccup
 * can NEVER leave a heading invisible.
 */
export function WordRevealHeading({
  text,
  as = 'h2',
  id,
  className = '',
  delay = 0,
  stagger = 0.045,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const words = text.split(' ');
  const Tag = as;

  useEffect(() => {
    if (prefersReducedMotion) {
      setRevealed(true);
      return;
    }

    const el = headingRef.current;
    if (!el) {
      setRevealed(true);
      return;
    }

    const checkPosition = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 1.08) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (checkPosition()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin: '120px 0px', threshold: 0 }
    );
    observer.observe(el);

    const onScroll = () => {
      if (checkPosition()) {
        window.removeEventListener('scroll', onScroll);
        observer.disconnect();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const safetyTimer = window.setTimeout(() => setRevealed(true), 1400);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(safetyTimer);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <Tag id={id} className={className}>
        {text}
      </Tag>
    );
  }

  return (
    <Tag ref={headingRef} id={id} aria-label={text} className={className}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className="inline-block align-bottom"
        >
          <motion.span
            initial={false}
            animate={revealed ? { y: 0, opacity: 1 } : { y: 12, opacity: 1 }}
            transition={{
              duration: 0.6,
              delay: revealed ? delay + idx * stagger : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block opacity-100 will-change-transform"
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Magnetic & tactile press wrapper for interactive buttons/links.
 * Pulls gently toward cursor on desktop hover and presses in on tap.
 */
export function MagneticInteractive({
  children,
  className = '',
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isTouch = useIsTouchDevice();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.4 });

  if (prefersReducedMotion) {
    return <div className={`inline-flex ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={isTouch ? undefined : { x, y }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
      onPointerMove={(e) => {
        if (isTouch || e.pointerType === 'touch' || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        rawX.set(Math.max(-9, Math.min(9, dx * strength)));
        rawY.set(Math.max(-7, Math.min(7, dy * strength)));
      }}
      onPointerLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
      className={`inline-flex will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
