import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Rolling Odometer Number counter on viewport entry with tabular numerals.
 */
export function OdometerNumber({
  target,
  suffix = '',
  decimals = 0,
  className = '',
}: {
  target: number;
  suffix?: string;
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion) {
      setDisplay(target);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const duration = 1100;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setDisplay(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setDisplay(target);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, prefersReducedMotion]);

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {formatted}
      {suffix}
    </span>
  );
}

function ScrollWord({
  label,
  progress,
  range,
}: {
  label: string;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.24, 1]);
  const scale = useTransform(progress, range, [0.98, 1.02]);

  return (
    <motion.span
      style={{ opacity, scale }}
      className="inline-block font-serif text-xl font-medium tracking-[0.08em] text-[#E6D399] will-change-transform sm:text-2xl lg:text-3xl"
    >
      {label}
    </motion.span>
  );
}

function ScrollIlluminatedLineupAnimated({ items }: { items: string[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.88', 'end 0.42'],
  });

  return (
    <div
      ref={containerRef}
      className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 py-5 sm:gap-x-10 sm:gap-y-4"
    >
      {items.map((item, idx) => {
        const start = idx / items.length;
        const end = Math.min(1, start + 1 / items.length + 0.15);
        return <ScrollWord key={item} label={item} progress={scrollYProgress} range={[start, end]} />;
      })}
    </div>
  );
}

export function ScrollIlluminatedLineup({ items }: { items: string[] }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 py-5">
        {items.map((item) => (
          <span key={item} className="font-serif text-xl font-medium tracking-[0.08em] text-[#E6D399] sm:text-2xl">
            {item}
          </span>
        ))}
      </div>
    );
  }

  return <ScrollIlluminatedLineupAnimated items={items} />;
}
