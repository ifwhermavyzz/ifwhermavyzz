import { useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { BRAND_ASSETS } from '../data/committees';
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
}

const NAV_ITEMS: { id: NavSectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'committees', label: 'Committees' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Secretariat' },
];

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  const handleLinkClick = (id: NavSectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center px-4 pt-3.5 sm:px-6 sm:pt-5">
      <div className="pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-8 rounded-full border border-white/[0.12] bg-[#0B0B10]/96 px-4 py-2 backdrop-blur-xl shadow-[0_20px_50px_-18px_rgba(0,0,0,0.95)] sm:px-5 lg:px-6">
        {/* Zone 1: Brand Crest & Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]"
        >
          <img
            src={BRAND_ASSETS.logo}
            alt="Aurora Summit 1.0 Crest"
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-full border border-[#C9A84C]/40 object-cover sm:h-9 sm:w-9"
          />
          <span className="font-serif text-base font-semibold tracking-wide text-[#F3EFE6] transition-colors hover:text-[#E6D399] sm:text-lg">
            Aurora Summit
          </span>
        </a>

        {/* Zone 2: Clean Typography Links with Spring 1px Gold Underline */}
        <nav aria-label="Primary" className="hidden items-center gap-5 md:flex lg:gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`relative py-1 text-xs font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C] lg:text-sm ${
                  isActive ? 'text-[#E6D399]' : 'text-[#9A958C] hover:text-[#F3EFE6]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute right-0 -bottom-0.5 left-0 h-px bg-[#C9A84C]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <MagneticInteractive>
            <button
              type="button"
              onClick={() => handleLinkClick('delegate-registration')}
              className="hidden min-h-[38px] items-center justify-center rounded-full bg-[#C9A84C] px-5 py-1.5 text-xs font-semibold tracking-wide text-[#060608] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#E6D399] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6D399] md:inline-flex"
            >
              Register
            </button>
          </MagneticInteractive>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#F3EFE6] transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* 1px Champagne-Gold Scroll Progress Indicator directly beneath the capsule */}
      <div
        aria-hidden="true"
        className="mt-1.5 w-full max-w-[calc(64rem-2.5rem)] overflow-hidden bg-white/[0.08]"
      >
        <motion.div
          style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
          className="h-px w-full bg-[#C9A84C]"
        />
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto mt-2.5 flex w-full max-w-5xl flex-col gap-1 rounded-2xl border border-white/[0.12] bg-[#0B0B10]/98 p-3 shadow-[0_20px_50px_rgba(0,0,0,0.95)] md:hidden"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-white/[0.06] text-[#E6D399]'
                      : 'text-[#9A958C] hover:bg-white/[0.04] hover:text-[#F3EFE6]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="text-[10px] tracking-[0.2em] text-[#C9A84C]">ACTIVE</span>}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('delegate-registration')}
              className="mt-1 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#C9A84C] px-4 text-sm font-semibold text-[#060608] whitespace-nowrap transition-colors hover:bg-[#E6D399]"
            >
              Register
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
