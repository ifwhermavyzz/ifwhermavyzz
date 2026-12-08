import { ArrowUpRight, Instagram, Lock } from 'lucide-react';
import { MagneticInteractive, WordRevealHeading } from './motion/EditorialPrimitives';

export function RegistrationSection() {
  return (
    <section
      id="contact"
      aria-labelledby="secretariat-status-heading"
      className="relative z-10 mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
    >
      <div
        className="relative px-2 py-4 sm:px-4 sm:py-6"
        style={{
          background:
            'radial-gradient(ellipse 75% 85% at 30% 50%, rgba(120, 82, 34, 0.11), transparent 72%)',
        }}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#F4E9D2]" aria-hidden="true" />
                <span>05 // SECRETARIAT INTAKE</span>
              </span>

              <span
                aria-label="Closed Stamp"
                className="inline-block -rotate-6 font-typewriter text-xs font-bold tracking-[0.22em] uppercase text-[#D85648]"
              >
                CLOSED
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <WordRevealHeading
                text="Secretariat Applications"
                as="h2"
                id="secretariat-status-heading"
                className="font-serif text-3xl leading-tight font-medium tracking-tight text-[#F4E9D2] sm:text-4xl"
              />
              <span className="font-serif text-base italic text-[#B6A38C] sm:text-lg">
                — Submissions Closed
              </span>
            </div>

            <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-[#B6A38C] sm:text-sm">
              Applications for Aurora Summit 1.0 Secretariat are now{' '}
              <span className="font-semibold text-[#C9A84C]">CLOSED</span>. Thank you to everyone who
              applied! Our team will review the submissions and get back to you soon.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <MagneticInteractive>
              <a
                href="#founder-contact"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#1C120B] px-5 py-2 text-xs font-medium tracking-wide text-[#F4E9D2] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#2A180D] hover:text-[#C9A84C]"
              >
                <span>Contact Secretariat Heads</span>
              </a>
            </MagneticInteractive>
            <MagneticInteractive>
              <a
                href="https://www.instagram.com/aurorasummitt?lqvp=MWl2cGZoamZzbjY0ZA=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 px-2 py-2 text-xs font-medium text-[#F4E9D2] whitespace-nowrap shrink-0 transition-colors hover:text-[#C9A84C]"
              >
                <Instagram className="h-3.5 w-3.5 text-[#C9A84C]" aria-hidden="true" />
                <span>Follow Updates</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              </a>
            </MagneticInteractive>
          </div>
        </div>
      </div>
    </section>
  );
}
