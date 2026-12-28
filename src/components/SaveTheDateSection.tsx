import { motion, useReducedMotion } from 'motion/react';
import { EVENT_INFO } from '../eventInfo';

export function SaveTheDateSection() {
  const prefersReducedMotion = useReducedMotion();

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
      id="save-the-date"
      aria-label="Save the date"
      className="relative z-10 w-full overflow-hidden bg-black px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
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
                className="flex flex-col items-center justify-center px-4 py-3.5 text-center sm:py-1"
              >
                <span className="font-sans text-[10px] font-medium tracking-[0.24em] uppercase text-[#C9A84C]/80">
                  {item.label}
                </span>
                <span
                  className={`mt-1.5 font-display-tall text-2xl tracking-[0.04em] sm:text-[1.75rem] ${
                    item.italic ? 'italic text-[#B6A38C]' : 'text-[#F4E9D2]'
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
