import { Instagram, ArrowUpRight } from 'lucide-react';
import { BRAND_ASSETS } from '../data/committees';
import { EVENT_INFO } from '../eventInfo';
import { Marquee3D } from './aceternity/Marquee3D';
import { NavSectionId } from './Navbar';

interface FooterProps {
  onNavigate: (section: NavSectionId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative z-10 mt-6 bg-black">
      <Marquee3D text="AURORA SUMMIT 1.0 • A CONSTELLATION OF VOICES" />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_ASSETS.logo}
              alt="Aurora Summit 1.0 Logo"
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-full object-cover"
            />
            <div>
              <div className="font-serif text-lg font-medium text-[#F4E9D2]">
                The Aurora Summit
              </div>
              <p className="mt-0.5 font-mono text-[11px] tracking-[0.08em] text-[#C9A84C]/90">
                <span className="whitespace-nowrap">{EVENT_INFO.dates}</span> · {EVENT_INFO.city} ·{' '}
                <span className="whitespace-nowrap">
                  Venue:{' '}
                  {EVENT_INFO.venueStatus === 'TBD'
                    ? EVENT_INFO.venueLabel
                    : EVENT_INFO.venueStatus}
                </span>
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#B6A38C]">
                &copy; 2026 Aurora Summit 1.0. All rights reserved.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <nav
              aria-label="Footer Navigation"
              className="flex flex-wrap items-center gap-5 text-xs text-[#B6A38C] sm:text-sm"
            >
              {(
                [
                  'home',
                  'about',
                  'committees',
                  'experience',
                  'delegate-registration',
                  'contact',
                ] as NavSectionId[]
              ).map((id) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(id);
                  }}
                  className="capitalize whitespace-nowrap transition-colors hover:text-[#C9A84C]"
                >
                  {id === 'contact'
                    ? 'Secretariat'
                    : id === 'delegate-registration'
                      ? 'Register'
                      : id}
                </a>
              ))}
            </nav>

            <a
              href="https://www.instagram.com/aurorasummitt?lqvp=MWl2cGZoamZzbjY0ZA=="
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow The Aurora Summit on Instagram"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#160F0A]/90 px-4 py-1.5 text-xs font-medium text-[#F4E9D2] whitespace-nowrap shrink-0 transition-colors hover:bg-[#2A180D] hover:text-[#C9A84C]"
            >
              <Instagram className="h-3.5 w-3.5 text-[#C9A84C]" />
              <span>Instagram</span>
              <ArrowUpRight className="h-3 w-3 opacity-75" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
