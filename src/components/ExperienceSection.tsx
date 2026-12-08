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
      <div className="mb-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-4">
        {titles.map((title) => (
          <span
            key={title}
            className="font-serif text-lg font-medium tracking-[0.1em] text-[#C9A84C]/85 whitespace-nowrap"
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
      className="marquee-group relative mb-10 w-full overflow-hidden py-4 sm:mb-12 sm:py-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#080604] to-transparent sm:w-24"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#080604] to-transparent sm:w-24"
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
                className="mx-5 inline-flex items-center gap-5 font-serif text-xl font-medium tracking-[0.08em] text-[#F4E9D2]/70 whitespace-nowrap sm:mx-7 sm:gap-7 sm:text-2xl"
              >
                <span>{title}</span>
                <span aria-hidden="true" className="text-sm text-[#C9A84C]/75">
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
      className="relative z-10 mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* Section Header (Guaranteed visible heading, zero divider lines) */}
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end lg:mb-10">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
            03 // BEYOND THE GAVEL
          </p>
          <WordRevealHeading
            text="The Summit Experience."
            as="h2"
            className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F4E9D2] sm:text-5xl [text-wrap:balance]"
          />
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#B6A38C]">
          Every detail of Aurora Summit 1.0—from bespoke delegate credentials to after-hours
          galas—is engineered as a complete diplomatic cultural stage.
        </p>
      </div>

      {/* Slow Looping Highlight Names Marquee (borderless) */}
      <div ref={marqueeContainerRef}>
        <HighlightsMarquee
          isPaused={!isMarqueeInView}
          reducedMotion={prefersReducedMotion}
        />
      </div>

      {/* Oversized Borderless Index of All 8 Highlights */}
      <div className="space-y-2 sm:space-y-3">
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
              className="relative rounded-2xl transition-colors duration-200"
              style={
                isExpanded
                  ? {
                      background:
                        'radial-gradient(ellipse 80% 100% at 25% 50%, rgba(132, 92, 42, 0.14), transparent 72%)',
                    }
                  : undefined
              }
            >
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
                className="group flex w-full items-center justify-between gap-4 px-2 py-4 text-left transition-transform duration-150 active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:px-3 sm:py-6"
              >
                <div className="flex min-w-0 items-baseline gap-4 sm:gap-8">
                  <span
                    className={`shrink-0 font-mono text-xs tracking-[0.2em] tabular-nums transition-colors sm:text-sm ${
                      isExpanded ? 'text-[#C9A84C]' : 'text-[#C9A84C]/70 group-hover:text-[#C9A84C]'
                    }`}
                  >
                    {num}
                  </span>

                  <div className="min-w-0">
                    <h3
                      className={`font-serif text-3xl leading-[1.06] font-medium tracking-tight transition-colors sm:text-5xl lg:text-[3.4rem] ${
                        isExpanded
                          ? 'text-[#C9A84C]'
                          : 'text-[#F4E9D2] group-hover:text-[#C9A84C]'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-1 font-mono text-[10px] tracking-[0.18em] uppercase text-[#B6A38C] sm:text-[11px]">
                      {item.kicker}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center opacity-85 transition-opacity group-hover:opacity-100">
                    <HighlightIcon name={item.icon} />
                  </span>
                  <ArrowUpRight
                    className={`h-5 w-5 transition-transform duration-200 ${
                      isExpanded
                        ? 'rotate-45 text-[#C9A84C]'
                        : 'text-[#B6A38C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F4E9D2]'
                    }`}
                  />
                </div>
              </button>

              {isExpanded && (
                <motion.div
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="pb-6 pl-10 pr-4 will-change-transform sm:pb-7 sm:pl-16"
                >
                  <p className="max-w-3xl text-sm leading-relaxed text-[#F4E9D2]/88 sm:text-base">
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
