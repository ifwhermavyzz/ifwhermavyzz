import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import { BRAND_ASSETS } from '../data/committees';
import { EVENT_INFO } from '../eventInfo';
import { MagneticInteractive } from './motion/EditorialPrimitives';

export type NavSectionId =
  | 'home'
  | 'about'
  | 'committees'
  | 'experience'
  | 'game'
  | 'delegate-registration'
  | 'contact';

interface NavbarProps {
  activeSection: NavSectionId;
  onNavigate: (section: NavSectionId) => void;
  onOpenApply?: () => void;
}

const OVERLAY_LINKS: { id: NavSectionId; index: string; label: string }[] = [
  { id: 'home', index: '01', label: 'Home' },
  { id: 'about', index: '02', label: 'About' },
  { id: 'committees', index: '03', label: 'Committees' },
  { id: 'experience', index: '04', label: 'Experience' },
  { id: 'game', index: '05', label: 'Aurora Ascent' },
  { id: 'delegate-registration', index: '06', label: 'Delegate Registration' },
  { id: 'contact', index: '07', label: 'Secretariat' },
];

export function Navbar({ activeSection, onNavigate, onOpenApply }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleLinkClick = (id: NavSectionId) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  const handleOpenFile = () => {
    setMenuOpen(false);
    if (onOpenApply) {
      onOpenApply();
    } else {
      onNavigate('delegate-registration');
    }
  };

  return (
    <>
      {/* Minimal Borderless Header on Soft Top Black Fade */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-black/92 via-black/55 to-transparent px-4 pt-3.5 pb-6 sm:px-8 sm:pt-5">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
          {/* Logo + Aurora Summit */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            aria-label="Aurora Summit Home"
            className="pointer-events-auto inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]"
          >
            <img
              src={BRAND_ASSETS.logo}
              alt="Aurora Summit Crest"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-full object-cover sm:h-9 sm:w-9"
            />
            <span className="font-serif text-lg font-medium tracking-wide text-[#F4E9D2] sm:text-xl">
              Aurora Summit
            </span>
          </button>

          {/* Simple Two-Line Menu Icon (no box, no border) */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label="Open navigation menu"
            className="pointer-events-auto group inline-flex h-11 w-11 flex-col items-end justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
          >
            <span className="block h-[1.5px] w-7 bg-[#F4E9D2] transition-transform duration-200 group-hover:scale-x-90 group-hover:bg-[#C9A84C]" />
            <span className="block h-[1.5px] w-4 bg-[#C9A84C] transition-all duration-200 group-hover:w-7 group-hover:bg-[#F4E9D2]" />
          </button>
        </div>
      </header>

      {/* Full-Screen Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="command-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            style={{
              background:
                'radial-gradient(ellipse 68% 50% at 50% 24%, rgba(201, 168, 76, 0.08), rgba(0, 0, 0, 0.98) 72%)',
            }}
            className="fixed inset-0 z-[70] flex flex-col justify-between overflow-y-auto bg-black/98 px-6 py-6 backdrop-blur-xl sm:px-10 sm:py-8"
            data-lenis-prevent
          >
            {/* Top Bar */}
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={BRAND_ASSETS.logo}
                  alt="Aurora Summit Crest"
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-full object-cover"
                />
                <span className="font-serif text-lg font-medium tracking-wide text-[#F4E9D2]">
                  Aurora Summit 1.0
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] items-center gap-2 px-3 py-2 font-mono text-[11px] font-medium tracking-[0.18em] uppercase text-[#F4E9D2] transition-colors hover:text-[#C9A84C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C]"
              >
                <span>Close</span>
                <X className="h-4 w-4 text-[#C9A84C]" aria-hidden="true" />
              </button>
            </div>

            {/* Large Staggered Numbered Links (Borderless) */}
            <nav
              aria-label="Primary Navigation"
              className="mx-auto my-auto w-full max-w-5xl py-6"
            >
              <ul className="space-y-2 sm:space-y-3">
                {OVERLAY_LINKS.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id} className="overflow-hidden">
                      <motion.div
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { y: '100%', opacity: 0 }
                        }
                        animate={{ y: '0%', opacity: 1 }}
                        transition={{
                          duration: prefersReducedMotion ? 0.12 : 0.45,
                          delay: prefersReducedMotion ? 0 : 0.05 + idx * 0.045,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="will-change-transform"
                      >
                        <a
                          href={`#${item.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            handleLinkClick(item.id);
                          }}
                          className="group flex items-baseline justify-between gap-4 py-2 sm:py-2.5"
                        >
                          <div className="flex items-baseline gap-4 sm:gap-8">
                            <span className="font-mono text-xs tracking-[0.22em] text-[#C9A84C] tabular-nums sm:text-sm">
                              {item.index}
                            </span>
                            <span
                              className={`font-serif text-3xl leading-[1.06] font-medium tracking-tight transition-colors sm:text-5xl lg:text-6xl ${
                                isActive
                                  ? 'text-[#C9A84C]'
                                  : 'text-[#F4E9D2] group-hover:text-[#C9A84C]'
                              }`}
                            >
                              {item.label}
                            </span>
                          </div>

                          <ArrowUpRight
                            className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                              isActive
                                ? 'text-[#C9A84C]'
                                : 'text-[#B6A38C]/50 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#C9A84C]'
                            }`}
                            aria-hidden="true"
                          />
                        </a>
                      </motion.div>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Bottom Action Bar */}
            <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 pt-5 sm:flex-row">
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#B6A38C]">
                <span className="whitespace-nowrap">{EVENT_INFO.dates}</span> · {EVENT_INFO.city} ·{' '}
                <span className="whitespace-nowrap">
                  Venue:{' '}
                  {EVENT_INFO.venueStatus === 'TBD' ? EVENT_INFO.venueLabel : EVENT_INFO.venueStatus}
                </span>
              </p>

              <MagneticInteractive>
                <button
                  type="button"
                  onClick={handleOpenFile}
                  className="group inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[#C9A84C] px-7 py-3 font-mono text-xs font-semibold tracking-[0.16em] uppercase text-[#080604] whitespace-nowrap transition-colors duration-150 hover:bg-[#F4E9D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4E9D2]"
                >
                  <span>Open your file</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              </MagneticInteractive>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
