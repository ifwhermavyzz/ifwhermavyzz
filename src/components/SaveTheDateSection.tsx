import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { EVENT_INFO } from '../eventInfo';

const DUST_SPECKS = [
  { left: '14%', top: '26%', size: 2, delay: 0 },
  { left: '29%', top: '68%', size: 1.5, delay: 0.9 },
  { left: '46%', top: '18%', size: 2.2, delay: 1.6 },
  { left: '63%', top: '74%', size: 1.8, delay: 0.4 },
  { left: '78%', top: '24%', size: 2, delay: 1.2 },
  { left: '89%', top: '62%', size: 1.5, delay: 2.0 },
];

export function SaveTheDateSection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.35 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = glowRef.current;
    const sec = sectionRef.current;
    if (!el || !sec) return;
    const rect = sec.getBoundingClientRect();
    el.style.setProperty('--dust-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--dust-y', `${e.clientY - rect.top}px`);
    el.style.opacity = '1';
  };

  const handlePointerLeave = () => {
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
    }
  };

  const venueValue =
    EVENT_INFO.venueStatus === 'TBD'
      ? EVENT_INFO.venueLabel
      : EVENT_INFO.venueStatus;

  const items = [
    { label: 'Date', value: EVENT_INFO.dates, italic: false, nowrap: true },
    { label: 'City', value: EVENT_INFO.city, italic: false, nowrap: false },
    { label: 'Venue', value: venueValue, italic: EVENT_INFO.venueStatus === 'TBD', nowrap: false },
  ];

  return (
    <section
      ref={sectionRef}
      id="save-the-date"
      aria-label="Save the date"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative z-10 w-full overflow-hidden bg-black px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      {/* Pointer-Reactive Golden Dust Aura (zero React re-renders) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(340px circle at var(--dust-x, 50%) var(--dust-y, 50%), rgba(224, 176, 74, 0.14) 0%, rgba(138, 72, 22, 0.05) 45%, transparent 72%)',
        }}
      />

      {/* Scroll-Triggered Soft Golden Ring Pulse */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ scale: 0.72, opacity: 0 }}
          animate={
            isInView
              ? { scale: [0.72, 1.35], opacity: [0.55, 0] }
              : { scale: 0.72, opacity: 0 }
          }
          transition={{ duration: 1.65, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-52 w-[min(86vw,680px)] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border border-[#E0B04A]/40"
        />
      )}

      {/* Ambient Floating Golden Dust Specks */}
      {!prefersReducedMotion &&
        DUST_SPECKS.map((speck, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            animate={{ y: [0, -8, 0], opacity: [0.18, 0.75, 0.18] }}
            transition={{
              duration: 4.4 + idx * 0.45,
              repeat: Infinity,
              delay: speck.delay,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute z-0 rounded-full bg-[#F1D58D] shadow-[0_0_8px_rgba(224,176,74,0.8)]"
            style={{
              left: speck.left,
              top: speck.top,
              width: `${speck.size}px`,
              height: `${speck.size}px`,
            }}
          />
        ))}

      {/* Video 4 Inspired Curved Golden-Amber Eclipse Horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-6 flex justify-center overflow-hidden"
      >
        <div
          className="h-36 w-[135%] max-w-[1400px] shrink-0 rounded-[100%] sm:h-44"
          style={{
            background:
              'radial-gradient(ellipse 64% 68% at 50% 100%, rgba(224, 152, 58, 0.28) 0%, rgba(138, 72, 22, 0.14) 38%, transparent 72%)',
            boxShadow: '0 -1px 42px rgba(224, 160, 66, 0.24)',
          }}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-px w-full max-w-4xl -translate-x-1/2 bg-gradient-to-r from-transparent via-[#E6B85A]/55 to-transparent"
      />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto max-w-5xl"
      >
        <div className="py-5 sm:py-6">
          <p className="mb-5 text-center font-serif text-xs italic tracking-[0.22em] uppercase text-[#C9A84C]">
            Save the Date
          </p>

          <div className="grid grid-cols-1 divide-y divide-[#C9A84C]/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {items.map((item) => (
              <div
                key={item.label}
                className="group flex flex-col items-center justify-center px-4 py-3.5 text-center transition-transform duration-300 hover:-translate-y-0.5 sm:py-1"
              >
                <span className="font-sans text-[10px] font-medium tracking-[0.24em] uppercase text-[#C9A84C]/80 transition-colors duration-300 group-hover:text-[#F1D58D]">
                  {item.label}
                </span>
                <span
                  className={`mt-1.5 font-display-tall text-2xl tracking-[0.04em] transition-colors duration-300 sm:text-[1.75rem] ${
                    item.italic ? 'italic text-[#B6A38C]' : 'text-[#F4E9D2] group-hover:text-[#FFF8E6]'
                  } ${item.nowrap ? 'whitespace-nowrap' : ''}`}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent"
        />
      </motion.div>
    </section>
  );
}
