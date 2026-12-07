import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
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
import { ArchitecturalBentoCell } from './motion/EditorialPrimitives';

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
  const [twistPeek, setTwistPeek] = useState(false);

  return (
    <section
      id="experience"
      className="relative z-10 mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-32"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55 }}
        className="mb-12 flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-8 md:flex-row md:items-end"
      >
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#C9A84C]">
            03 · Beyond the Gavel
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-tight font-medium tracking-tight text-[#F3EFE6] sm:text-4xl lg:text-5xl [text-wrap:balance]">
            Conference Highlights
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#9A958C]">
          Every detail of Aurora Summit 1.0—from welcome dossiers to late-night galas—is crafted
          for an unforgettable delegation experience.
        </p>
      </motion.div>

      {/* Architectural 1px Bento Grid with Cursor Corner Light Trace */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {CONFERENCE_HIGHLIGHTS.map((item, idx) => {
          const isSurprise = Boolean(item.isSurprise);
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              className={item.spanClass}
            >
              <ArchitecturalBentoCell
                activeAccent={isSurprise && twistPeek}
                onMouseEnter={() => isSurprise && setTwistPeek(true)}
                onMouseLeave={() => isSurprise && setTwistPeek(false)}
                onClick={() => isSurprise && setTwistPeek((v) => !v)}
                className={`h-full p-6 ${isSurprise ? 'cursor-pointer' : ''}`}
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#C9A84C]">
                        {item.kicker}
                      </span>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#060608]/80">
                        <HighlightIcon name={item.icon} />
                      </div>
                    </div>

                    <h3 className="mt-6 font-serif text-2xl font-medium text-[#F3EFE6]">
                      {item.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#9A958C]">
                      {isSurprise && twistPeek
                        ? 'Midnight Cross-Council Joint Crisis Dispatch — alliances tested in real time across every chamber.'
                        : item.description}
                    </p>
                  </div>

                  {isSurprise && (
                    <div className="mt-5 border-t border-white/[0.08] pt-3 text-[11px] font-medium tracking-[0.16em] uppercase text-[#E6D399]">
                      {twistPeek ? 'Transmission Decoded' : 'Hover or tap to decode'}
                    </div>
                  )}
                </div>
              </ArchitecturalBentoCell>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
});
