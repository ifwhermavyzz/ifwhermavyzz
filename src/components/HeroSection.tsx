import { useCallback, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import type { Committee } from '../data/committees';
import { useIsMobileViewport } from '../hooks/useIsMobileViewport';
import { MagneticInteractive, MaskedLine } from './motion/EditorialPrimitives';
import ConstellationOfVoices, {
  HERO_COMMITTEE_ANCHORS,
} from './three/ConstellationOfVoices';

interface HeroSectionProps {
  onRegisterClick: () => void;
  onPlayGameClick?: () => void;
  onExploreAbout?: () => void;
  onSelectCommittee?: (committeeId: Committee['id']) => void;
  paused?: boolean;
}

export function HeroSection({
  onRegisterClick,
  onSelectCommittee,
  paused = false,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const isMobile = useIsMobileViewport();
  const prefersReducedMotion = useReducedMotion();
  const [hoveredCommitteeId, setHoveredCommitteeId] = useState<Committee['id'] | null>(null);

  const handleClusterTap = useCallback(
    (id: Committee['id']) => {
      if (onSelectCommittee) {
        onSelectCommittee(id);
        return;
      }
      const el =
        document.getElementById(`committee-${id}`) ||
        document.getElementById('committees');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [onSelectCommittee]
  );

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative min-h-[680px] w-full overflow-hidden bg-black sm:min-h-[100svh]"
    >
      {/* Dense Video-Matched Cosmic Neural Network & Central White-Gold Starburst */}
      <ConstellationOfVoices
        paused={paused}
        heroRef={heroRef}
        hoveredCommitteeId={hoveredCommitteeId}
      />

      {/* Perimeter black edge blend into surrounding sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 14%, transparent 86%, rgba(0,0,0,0.92) 100%)',
        }}
      />

      {/* Center Glowing Starburst Title Stack with Soft Radial Dark Vignette Behind Text */}
      <div className="pointer-events-none absolute top-[46%] left-1/2 z-20 flex w-[88%] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col items-center py-5 text-center md:top-[49%]">
        {/* Localized radial dark vignette behind text so starburst surrounds typography cleanly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 -inset-y-5 -z-10"
          style={{
            background:
              'radial-gradient(ellipse 64% 60% at 50% 48%, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.28) 46%, rgba(0, 0, 0, 0) 76%)',
          }}
        />

        <h1
          className="font-serif text-[clamp(2.15rem,5vw,4.35rem)] leading-[1.03] font-medium tracking-[-0.02em] text-[#FFFDF7] [text-wrap:balance]"
          style={{
            textShadow:
              '0 2px 24px rgba(0, 0, 0, 0.92), 0 0 28px rgba(224, 176, 74, 0.45)',
          }}
        >
          <MaskedLine delay={prefersReducedMotion ? 0 : 0.06}>
            Aurora Summit 1.0
          </MaskedLine>
        </h1>

        <p
          className="mt-1.5 font-serif text-lg italic text-[#E0B04A] sm:mt-2 sm:text-2xl"
          style={{ textShadow: '0 2px 16px rgba(0, 0, 0, 0.95)' }}
        >
          A Constellation of Voices
        </p>

        <p
          className="mt-2 font-mono text-[10px] tracking-[0.16em] text-[#F4E9D2]/72 sm:mt-2.5 sm:text-[11px]"
          style={{ textShadow: '0 1px 12px rgba(0, 0, 0, 0.95)' }}
        >
          Date and venue: to be announced
        </p>

        <div className="pointer-events-auto mt-5 sm:mt-6">
          <MagneticInteractive>
            <button
              type="button"
              onClick={onRegisterClick}
              className="group inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#C9A84C] via-[#F4E9D2] to-[#C9A84C] px-7 py-2.5 text-xs font-semibold tracking-wide text-black whitespace-nowrap shrink-0 transition-transform duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4E9D2] sm:min-h-[48px] sm:px-8 sm:text-sm"
            >
              <span>Delegate Registration</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </MagneticInteractive>
        </div>
      </div>

      {/* Six Plain Colored Committee Names Embedded Directly Inside Close Interconnected Clusters */}
      <nav aria-label="Committees" className="pointer-events-none">
        {HERO_COMMITTEE_ANCHORS.map((committee) => {
          const pos = isMobile ? committee.mobile : committee.desktop;
          return (
            <button
              key={committee.id}
              type="button"
              onClick={() => handleClusterTap(committee.id)}
              onMouseEnter={() => setHoveredCommitteeId(committee.id)}
              onMouseLeave={() =>
                setHoveredCommitteeId((cur) => (cur === committee.id ? null : cur))
              }
              onFocus={() => setHoveredCommitteeId(committee.id)}
              onBlur={() =>
                setHoveredCommitteeId((cur) => (cur === committee.id ? null : cur))
              }
              style={{
                left: `${pos.xPct}%`,
                top: `${pos.yPct}%`,
                color: committee.color,
                textShadow:
                  '0 0 18px rgba(0, 0, 0, 1), 0 0 10px rgba(0, 0, 0, 0.96), 0 2px 6px rgba(0, 0, 0, 0.98)',
              }}
              aria-label={`Jump to ${committee.label} committee`}
              className="pointer-events-auto absolute z-20 inline-flex min-h-[44px] min-w-[68px] -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center px-2.5 py-1 font-mono text-[14px] font-bold tracking-[0.18em] uppercase transition-all duration-200 hover:scale-110 hover:brightness-125 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0B04A] sm:text-[15px] sm:tracking-[0.2em]"
            >
              {committee.label}
            </button>
          );
        })}
      </nav>
    </section>
  );
}
