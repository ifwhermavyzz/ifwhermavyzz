import React, { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Camera,
  Coffee,
  Disc3,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { CONFERENCE_HIGHLIGHTS, ExperienceHighlight } from '../data/committees';
import { WordRevealHeading } from './motion/EditorialPrimitives';
import { useIsTouchDevice } from '../hooks/useIsMobileViewport';

const SPECIAL_TWIST_DECODED =
  'Midnight Cross-Council Joint Crisis Dispatch — alliances tested in real time across every chamber.';

function HighlightIcon({ name }: { name: ExperienceHighlight['icon'] }) {
  const cls = 'h-4 w-4 text-[#C9A84C]';
  switch (name) {
    case 'briefcase':
      return <Briefcase className={cls} strokeWidth={1.6} />;
    case 'camera':
      return <Camera className={cls} strokeWidth={1.6} />;
    case 'coffee':
      return <Coffee className={cls} strokeWidth={1.6} />;
    case 'users':
      return <Users className={cls} strokeWidth={1.6} />;
    case 'disc':
      return <Disc3 className={cls} strokeWidth={1.6} />;
    case 'trophy':
      return <Trophy className={cls} strokeWidth={1.6} />;
    case 'award':
      return <Award className={cls} strokeWidth={1.6} />;
    case 'sparkles':
      return <Sparkles className={cls} strokeWidth={1.6} />;
  }
}

function HighlightsMarquee({
  isPaused,
  reducedMotion,
}: {
  isPaused: boolean;
  reducedMotion: boolean;
}) {
  const titles = CONFERENCE_HIGHLIGHTS.map((item) => item.title);

  if (reducedMotion) {
    return (
      <div className="mb-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-y border-white/[0.09] py-4">
        {titles.map((title) => (
          <span
            key={title}
            className="font-serif text-lg font-medium tracking-[0.1em] text-[#C9A84C]/80 whitespace-nowrap"
          >
            {title}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div
      aria-label="Conference Highlights Marquee"
      className="marquee-group relative mb-8 w-full overflow-hidden border-y border-white/[0.09] py-4 sm:mb-10 sm:py-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#060608] to-transparent sm:w-24"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#060608] to-transparent sm:w-24"
      />

      <div
        style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
        className="animate-marquee-slow"
      >
        {[0, 1].map((loopIdx) => (
          <div key={loopIdx} className="flex shrink-0 items-center">
            {titles.map((title) => (
              <span
                key={`${loopIdx}-${title}`}
                className="mx-5 inline-flex items-center gap-5 font-serif text-xl font-medium tracking-[0.08em] text-[#F3EFE6]/70 whitespace-nowrap sm:mx-7 sm:gap-7 sm:text-2xl"
              >
                <span>{title}</span>
                <span aria-hidden="true" className="text-sm text-[#C9A84C]/70">
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export const ExperienceSection = React.memo(function ExperienceSection() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [twistDecoded, setTwistDecoded] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isTouch = useIsTouchDevice();
  const marqueeContainerRef = useRef<HTMLDivElement | null>(null);
  const isMarqueeInView = useInView(marqueeContainerRef, { amount: 0.01 });

  return (
    <section
      id="experience"
      className="relative z-10 mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* Section Header */}
      <div className="mb-8 flex flex-col justify-between gap-5 border-b border-white/[0.09] pb-7 md:flex-row md:items-end lg:mb-10">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
            03 // BEYOND THE GAVEL
          </p>
          <WordRevealHeading
            text="The Summit Experience."
            as="h2"
            className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F3EFE6] sm:text-5xl [text-wrap:balance]"
          />
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#9A958C]">
          Every detail of Aurora Summit 1.0—from bespoke delegate credentials to after-hours
          galas—is engineered as a complete diplomatic cultural stage.
        </p>
      </div>

      {/* Slow Looping Highlight Names Marquee (pauses off-screen) */}
      <div ref={marqueeContainerRef}>
        <HighlightsMarquee
          isPaused={!isMarqueeInView}
          reducedMotion={prefersReducedMotion}
        />
      </div>

      {/* Single Oversized Editorial Index of All 8 Highlights */}
      <div>
        {CONFERENCE_HIGHLIGHTS.map((item, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          const isExpanded = activeId === item.id;
          const isSurprise = Boolean(item.isSurprise);

          return (
            <div
              key={item.id}
              onMouseEnter={() => {
                if (isTouch) return;
                setActiveId(item.id);
                if (isSurprise) setTwistDecoded(true);
              }}
              onMouseLeave={() => {
                if (isTouch) return;
                if (isSurprise) setTwistDecoded(false);
                setActiveId((curr) => (curr === item.id ? null : curr));
              }}
              className="relative border-t border-white/[0.1] last:border-b"
            >
              {/* Gold Line Sweep (transform scaleX + opacity only) */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={
                  prefersReducedMotion
                    ? { opacity: isExpanded ? 1 : 0 }
                    : { scaleX: isExpanded ? 1 : 0, opacity: isExpanded ? 1 : 0 }
                }
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#C9A84C] via-[#E6D399] to-[#C9A84C]/30 will-change-transform"
              />

              <button
                type="button"
                onClick={() => {
                  if (isSurprise) {
                    if (isExpanded) {
                      setTwistDecoded((v) => !v);
                    } else {
                      setActiveId(item.id);
                      setTwistDecoded(true);
                    }
                    return;
                  }
                  setActiveId((curr) => (curr === item.id ? null : item.id));
                }}
                aria-expanded={isExpanded}
                className="group flex w-full items-center justify-between gap-4 py-5 text-left transition-transform duration-150 active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:py-7"
              >
                <div className="flex min-w-0 items-baseline gap-4 sm:gap-8">
                  <span
                    className={`shrink-0 font-mono text-xs tracking-[0.2em] tabular-nums transition-colors sm:text-sm ${
                      isExpanded ? 'text-[#E6D399]' : 'text-[#C9A84C]/75 group-hover:text-[#E6D399]'
                    }`}
                  >
                    {num}
                  </span>

                  <div className="min-w-0">
                    <h3
                      className={`font-serif text-3xl leading-[1.06] font-medium tracking-tight transition-colors sm:text-5xl lg:text-[3.4rem] ${
                        isExpanded
                          ? 'text-[#E6D399]'
                          : 'text-[#F3EFE6] group-hover:text-[#E6D399]'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-1 font-mono text-[10px] tracking-[0.18em] uppercase text-[#9A958C] sm:text-[11px]">
                      {item.kicker}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                      isExpanded
                        ? 'border-[#C9A84C]/55 bg-[#C9A84C]/12'
                        : 'border-white/[0.1] bg-[#0B0B10]/70 group-hover:border-[#C9A84C]/40'
                    }`}
                  >
                    <HighlightIcon name={item.icon} />
                  </span>
                  <ArrowUpRight
                    className={`h-5 w-5 transition-transform duration-200 ${
                      isExpanded
                        ? 'rotate-45 text-[#E6D399]'
                        : 'text-[#9A958C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F3EFE6]'
                    }`}
                  />
                </div>
              </button>

              {isExpanded && (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="pb-6 pl-9 pr-4 will-change-transform sm:pb-8 sm:pl-14"
                >
                  <p className="max-w-3xl text-sm leading-relaxed text-[#D8D3C8] sm:text-base">
                    {isSurprise && twistDecoded ? SPECIAL_TWIST_DECODED : item.description}
                  </p>
                  {isSurprise && (
                    <p className="mt-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9A84C]">
                      {twistDecoded
                        ? 'Transmission Decoded'
                        : 'Hover or tap to decode hint'}
                    </p>
                  )}
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
});
