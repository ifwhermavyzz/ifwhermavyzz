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
      className="relative z-10 w-full bg-black px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-5xl"
      >
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent"
        />

        <div className="py-6 sm:py-7">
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
