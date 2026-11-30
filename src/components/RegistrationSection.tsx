import { motion } from 'motion/react';
import { ArrowUpRight, Instagram, Lock } from 'lucide-react';
import { HoverBorderGradient } from './aceternity/HoverBorderGradient';
import { CardSpotlight } from './aceternity/CardSpotlight';

export function RegistrationSection() {
  return (
    <section
      id="contact"
      aria-labelledby="secretariat-status-heading"
      className="relative z-10 mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="mb-10 text-center">
        <p className="text-xs font-medium tracking-[0.18em] text-[#D4AF37]">
          04. Secretariat Intake
        </p>
        <h2
          id="secretariat-status-heading"
          className="mt-2 font-serif text-3xl leading-tight font-semibold tracking-tight text-[#FAF6EE] sm:text-4xl lg:text-[2.75rem]"
        >
          Secretariat Applications
        </h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <HoverBorderGradient roundedClassName="rounded-3xl">
          <CardSpotlight className="rounded-3xl px-6 py-12 text-center sm:px-12 sm:py-14">
            <div className="mx-auto flex max-w-2xl flex-col items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/12 shadow-[0_0_32px_rgba(212,175,55,0.28)]">
                <Lock className="h-7 w-7 text-[#F3E5AB]" aria-hidden="true" />
              </div>

              <h3 className="mt-6 font-serif text-2xl font-semibold tracking-tight text-[#FAF6EE] sm:text-3xl">
                Submissions Closed
              </h3>

              <p className="mt-4 text-base leading-relaxed text-[#E6DAC6] sm:text-lg">
                Applications for Aurora Summit 1.0 Secretariat are now{' '}
                <span className="font-semibold text-[#F3E5AB]">CLOSED</span>. Thank you to everyone
                who applied! Our team will review the submissions and get back to you soon.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 border-t border-[#D4AF37]/20 pt-7">
                <a
                  href="#founder-contact"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#1A100A]/85 px-5 py-2.5 text-xs font-semibold tracking-wide text-[#F3E5AB] whitespace-nowrap transition-all duration-200 hover:border-[#D4AF37] hover:bg-[#D4AF37]/15"
                >
                  <span>Contact Secretariat Heads</span>
                </a>
                <a
                  href="https://www.instagram.com/aurorasummitt?lqvp=MWl2cGZoamZzbjY0ZA=="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#120A06]/80 px-5 py-2.5 text-xs font-medium text-[#FAF6EE] whitespace-nowrap transition-colors hover:border-[#D4AF37] hover:text-[#F3E5AB]"
                >
                  <Instagram className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Follow Updates</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                </a>
              </div>
            </div>
          </CardSpotlight>
        </HoverBorderGradient>
      </motion.div>
    </section>
  );
}
