import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Instagram, Lock } from 'lucide-react';
import { MagneticInteractive, WordRevealHeading } from './motion/EditorialPrimitives';

export function RegistrationSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="contact"
      aria-labelledby="secretariat-status-heading"
      className="relative z-10 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-2xl border border-white/[0.09] bg-[#0B0B10]/85 px-5 py-5 backdrop-blur-xl sm:px-8 sm:py-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#E6D399]" aria-hidden="true" />
                <span>05 // SECRETARIAT INTAKE</span>
              </span>

              <span
                aria-label="Closed Stamp"
                className="inline-block -rotate-6 border-2 border-[#8E2A1E] px-2.5 py-0.5 font-typewriter text-[11px] font-bold tracking-[0.22em] uppercase text-[#D85648] shadow-[inset_0_0_0_1px_rgba(142,42,30,0.22)]"
              >
                CLOSED
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <WordRevealHeading
                text="Secretariat Applications"
                as="h2"
                id="secretariat-status-heading"
                className="font-serif text-2xl leading-tight font-medium tracking-tight text-[#F3EFE6] sm:text-3xl"
              />
              <span className="font-serif text-base italic text-[#9A958C] sm:text-lg">
                — Submissions Closed
              </span>
            </div>

            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#9A958C] sm:text-sm">
              Applications for Aurora Summit 1.0 Secretariat are now{' '}
              <span className="font-semibold text-[#E6D399]">CLOSED</span>. Thank you to everyone who
              applied! Our team will review the submissions and get back to you soon.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <MagneticInteractive>
              <a
                href="#founder-contact"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C9A84C]/40 bg-[#060608] px-4 py-2 text-xs font-medium tracking-wide text-[#E6D399] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#C9A84C] hover:bg-[#C9A84C]/10"
              >
                <span>Contact Secretariat Heads</span>
              </a>
            </MagneticInteractive>
            <MagneticInteractive>
              <a
                href="https://www.instagram.com/aurorasummitt?lqvp=MWl2cGZoamZzbjY0ZA=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/[0.12] bg-[#060608] px-4 py-2 text-xs font-medium text-[#F3EFE6] whitespace-nowrap shrink-0 transition-colors hover:border-[#C9A84C]/50 hover:text-[#E6D399]"
              >
                <Instagram className="h-3.5 w-3.5 text-[#C9A84C]" aria-hidden="true" />
                <span>Follow Updates</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              </a>
            </MagneticInteractive>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
