import { motion } from 'motion/react';
import { ArrowUpRight, Instagram, Lock } from 'lucide-react';
import { MaskedLine } from './motion/EditorialPrimitives';

export function RegistrationSection() {
  return (
    <section
      id="contact"
      aria-labelledby="secretariat-status-heading"
      className="relative z-10 mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mb-10 text-center">
        <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
          05 // SECRETARIAT INTAKE
        </p>
        <MaskedLine delay={0.05}>
          <h2
            id="secretariat-status-heading"
            className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F3EFE6] sm:text-5xl [text-wrap:balance]"
          >
            Secretariat Applications
          </h2>
        </MaskedLine>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-2xl border border-white/[0.09] bg-[#0B0B10]/75 px-6 py-12 text-center backdrop-blur-xl sm:px-12 sm:py-14"
      >
        <div className="mx-auto flex max-w-2xl flex-col items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C9A84C]/35 bg-[#060608]">
            <Lock className="h-6 w-6 text-[#E6D399]" aria-hidden="true" />
          </div>

          <h3 className="mt-6 font-serif text-2xl font-medium tracking-tight text-[#F3EFE6] sm:text-3xl">
            Submissions Closed
          </h3>

          <p className="mt-4 text-sm leading-relaxed text-[#9A958C] sm:text-base">
            Applications for Aurora Summit 1.0 Secretariat are now{' '}
            <span className="font-semibold text-[#E6D399]">CLOSED</span>. Thank you to everyone who
            applied! Our team will review the submissions and get back to you soon.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 border-t border-white/[0.09] pt-7">
            <a
              href="#founder-contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C9A84C]/40 bg-[#060608] px-5 py-2.5 text-xs font-medium tracking-wide text-[#E6D399] whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#C9A84C] hover:bg-[#C9A84C]/10"
            >
              <span>Contact Secretariat Heads</span>
            </a>
            <a
              href="https://www.instagram.com/aurorasummitt?lqvp=MWl2cGZoamZzbjY0ZA=="
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/[0.12] bg-[#060608] px-5 py-2.5 text-xs font-medium text-[#F3EFE6] whitespace-nowrap shrink-0 transition-colors hover:border-[#C9A84C]/50 hover:text-[#E6D399]"
            >
              <Instagram className="h-3.5 w-3.5 text-[#C9A84C]" aria-hidden="true" />
              <span>Follow Updates</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
