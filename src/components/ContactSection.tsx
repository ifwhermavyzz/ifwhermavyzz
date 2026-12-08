import { motion } from 'motion/react';
import { Phone } from 'lucide-react';
import { MagneticInteractive, WordRevealHeading } from './motion/EditorialPrimitives';

function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 11.5a8.5 8.5 0 0 1-12.56 7.47L3 20.5l1.56-5.22A8.5 8.5 0 1 1 21 11.5Z" />
      <path d="M9.3 8.9c.2-.45.42-.46.63-.47h.54c.17 0 .44.06.67.58.25.56.78 1.9.85 2.04.07.14.12.31.02.5-.1.19-.15.31-.3.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.64-.08.17-.2.74-.86.94-1.15.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.07.12.07.7-.17 1.38-.24.68-1.4 1.3-1.94 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.2-4.96-4.4-.15-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42Z" />
    </svg>
  );
}

interface LeadershipEntry {
  index: string;
  role: string;
  name: string;
  title: string;
  phoneDisplay: string;
  waNumber: string;
  featured?: boolean;
}

const LEADERSHIP_CONTACTS: LeadershipEntry[] = [
  {
    index: '01',
    role: 'Founder',
    name: 'Trisha Goyal',
    title: 'Founder & Director',
    phoneDisplay: '+91 9625048317',
    waNumber: '919625048317',
    featured: true,
  },
  {
    index: '02',
    role: 'Director General',
    name: 'Navya',
    title: 'Director General',
    phoneDisplay: '+91 8130780648',
    waNumber: '918130780648',
  },
  {
    index: '03',
    role: 'President',
    name: 'Ishana',
    title: 'President',
    phoneDisplay: '+91 8287139193',
    waNumber: '918287139193',
  },
  {
    index: '04',
    role: 'Head of Tech',
    name: 'Mayank',
    title: 'Digital Infrastructure & Systems',
    phoneDisplay: '+91 8178026845',
    waNumber: '918178026845',
  },
];

export function ContactSection() {
  return (
    <section
      id="founder-contact"
      aria-labelledby="founder-contact-heading"
      className="relative z-10 mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="mb-12 flex flex-col justify-between gap-4 border-b border-white/[0.09] pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
              06 // DIRECT INQUIRIES &amp; LEADERSHIP
            </p>
            <WordRevealHeading
              text="Secretariat Heads & Contact"
              as="h2"
              id="founder-contact-heading"
              className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F3EFE6] sm:text-5xl [text-wrap:balance]"
            />
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#9A958C]">
            Connect directly with the Aurora Summit 1.0 Secretariat via WhatsApp for delegation
            allotments and conference support.
          </p>
        </div>

        {/* Clean 1px-Hairline Editorial Rows */}
        <div>
          {LEADERSHIP_CONTACTS.map((person) => (
            <div
              key={person.waNumber}
              className="flex flex-col justify-between gap-5 border-t border-white/[0.1] py-6 last:border-b sm:flex-row sm:items-center sm:py-7"
            >
              <div className="flex items-baseline gap-4 sm:gap-6">
                <span className="font-mono text-xs tracking-[0.18em] text-[#C9A84C]">
                  {person.index}
                </span>
                <div>
                  <p className="font-mono text-[10px] font-medium tracking-[0.2em] uppercase text-[#C9A84C]">
                    {person.role}
                  </p>
                  <h3
                    className={`mt-1 font-serif font-medium tracking-tight text-[#F3EFE6] ${
                      person.featured ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
                    }`}
                  >
                    {person.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#9A958C] sm:text-sm">{person.title}</p>
                </div>
              </div>

              <div className="flex items-center sm:justify-end">
                <MagneticInteractive>
                  <a
                    href={`https://wa.me/${person.waNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp ${person.name} (${person.role}) at ${person.phoneDisplay}`}
                    className={`group inline-flex min-h-[44px] items-center gap-3 rounded-full border px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:text-sm ${
                      person.featured
                        ? 'border-[#C9A84C]/45 bg-[#0B0B10] text-[#F3EFE6] hover:border-[#C9A84C] hover:text-[#E6D399]'
                        : 'border-white/[0.12] bg-[#0B0B10]/80 text-[#F3EFE6] hover:border-[#C9A84C]/60 hover:text-[#E6D399]'
                    }`}
                  >
                    <Phone className="h-3.5 w-3.5 text-[#C9A84C]" aria-hidden="true" />
                    <span className="font-mono text-xs tracking-wide tabular-nums sm:text-sm">
                      {person.phoneDisplay}
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C9A84C]/35 bg-[#C9A84C]/12 text-[#E6D399] transition-colors duration-200 group-hover:bg-[#C9A84C] group-hover:text-[#060608]">
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                    </span>
                  </a>
                </MagneticInteractive>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
