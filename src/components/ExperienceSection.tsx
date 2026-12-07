import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
import { MaskedLine } from './motion/EditorialPrimitives';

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

export const ExperienceSection = React.memo(function ExperienceSection() {
  const [activeId, setActiveId] = useState<string>(CONFERENCE_HIGHLIGHTS[0].id);
  const [twistDecoded, setTwistDecoded] = useState(false);

  const activeIndex = Math.max(
    0,
    CONFERENCE_HIGHLIGHTS.findIndex((item) => item.id === activeId)
  );
  const activeItem = CONFERENCE_HIGHLIGHTS[activeIndex] ?? CONFERENCE_HIGHLIGHTS[0];
  const activeNum = String(activeIndex + 1).padStart(2, '0');
  const isActiveSurprise = Boolean(activeItem.isSurprise);

  return (
    <section
      id="experience"
      className="relative z-10 mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20"
    >
      {/* 2-Column Architectural Split: Sticky Stage + 1px Hairline Index */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
        {/* Left Sticky Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-32 lg:self-start">
          <p className="font-mono text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
            03 // BEYOND THE GAVEL
          </p>
          <MaskedLine delay={0.05}>
            <h2 className="mt-3 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F3EFE6] sm:text-5xl [text-wrap:balance]">
              The Summit Experience.
            </h2>
          </MaskedLine>
          <p className="mt-4 text-sm leading-relaxed text-[#9A958C]">
            Every detail of Aurora Summit 1.0—from bespoke delegate credentials to after-hours
            galas—is engineered as a complete diplomatic cultural stage.
          </p>

          {/* Live Frosted Preview Readout (Desktop split only to avoid duplicating Delegate Kit on mobile) */}
          <div className="mt-8 hidden rounded-2xl border border-white/[0.09] bg-[#0B0B10]/78 p-6 backdrop-blur-xl sm:p-7 lg:block">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeItem.id}-${isActiveSurprise && twistDecoded ? 'decoded' : 'std'}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.2em] uppercase text-[#C9A84C]">
                    <span>{activeNum}</span>
                    <span className="text-[#9A958C]" aria-hidden="true">
                      /
                    </span>
                    <span>{activeItem.kicker}</span>
                  </div>

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#060608]/85">
                    <HighlightIcon name={activeItem.icon} />
                  </div>
                </div>

                <h3 className="mt-5 font-serif text-2xl font-medium text-[#F3EFE6] sm:text-3xl">
                  {activeItem.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#9A958C]">
                  {isActiveSurprise && twistDecoded
                    ? SPECIAL_TWIST_DECODED
                    : activeItem.description}
                </p>

                {isActiveSurprise && (
                  <button
                    type="button"
                    onClick={() => setTwistDecoded((prev) => !prev)}
                    className="mt-5 inline-flex min-h-[36px] items-center gap-2 rounded-full border border-[#C9A84C]/35 bg-[#060608] px-4 py-1.5 font-mono text-[10px] font-medium tracking-[0.18em] uppercase text-[#E6D399] transition-colors hover:border-[#C9A84C] hover:bg-[#C9A84C]/12"
                  >
                    <Sparkles className="h-3 w-3 text-[#C9A84C]" />
                    <span>
                      {twistDecoded ? 'Transmission Decoded · Hide' : 'Tap to Decode Hint'}
                    </span>
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Clean 1px Hairline Interactive Rows (Zero Boxy Cards) */}
        <div className="lg:col-span-7">
          {CONFERENCE_HIGHLIGHTS.map((item, idx) => {
            const num = String(idx + 1).padStart(2, '0');
            const isSelected = activeId === item.id;
            const isSurprise = Boolean(item.isSurprise);

            return (
              <div
                key={item.id}
                onMouseEnter={() => {
                  setActiveId(item.id);
                  if (isSurprise) setTwistDecoded(true);
                }}
                onMouseLeave={() => {
                  if (isSurprise) setTwistDecoded(false);
                }}
                className="border-t border-white/[0.1] last:border-b"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(item.id);
                    if (isSurprise) setTwistDecoded((v) => !v);
                  }}
                  aria-expanded={isSelected}
                  className="group flex w-full items-center justify-between gap-4 py-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:py-6"
                >
                  <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                    <span
                      className={`font-mono text-xs tracking-[0.18em] transition-colors ${
                        isSelected ? 'text-[#C9A84C]' : 'text-[#9A958C] group-hover:text-[#C9A84C]'
                      }`}
                    >
                      {num}
                    </span>

                    <div className="min-w-0">
                      <h3
                        className={`font-serif text-2xl font-medium transition-colors sm:text-3xl ${
                          isSelected
                            ? 'text-[#E6D399]'
                            : 'text-[#F3EFE6] group-hover:text-[#E6D399]'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p className="mt-0.5 font-mono text-[10px] tracking-[0.18em] uppercase text-[#9A958C]">
                        {item.kicker}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-[#C9A84C]/50 bg-[#C9A84C]/10'
                          : 'border-white/[0.08] bg-[#0B0B10]/60 group-hover:border-white/[0.2]'
                      }`}
                    >
                      <HighlightIcon name={item.icon} />
                    </span>
                    <ArrowUpRight
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isSelected
                          ? 'rotate-45 text-[#E6D399]'
                          : 'text-[#9A958C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F3EFE6]'
                      }`}
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isSelected && (
                    <motion.div
                      key={`expand-${item.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-6 pl-9 pr-4 sm:pl-12">
                        <p className="text-sm leading-relaxed text-[#9A958C]">
                          {isSurprise && twistDecoded ? SPECIAL_TWIST_DECODED : item.description}
                        </p>
                        {isSurprise && (
                          <p className="mt-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#C9A84C]">
                            {twistDecoded
                              ? 'Transmission Decoded'
                              : 'Hover or tap to decode hint'}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
