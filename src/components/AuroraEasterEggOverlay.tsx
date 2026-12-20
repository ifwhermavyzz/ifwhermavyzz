import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Instagram } from 'lucide-react';

const SECRET_SEQUENCE = 'aurora';
const AUTO_CLOSE_MS = 8000;
const INSTAGRAM_URL =
  'https://www.instagram.com/aurorasummitt?lqvp=MWl2cGZoamZzbjY0ZA==';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

export function AuroraEasterEggOverlay() {
  const [isOpen, setIsOpen] = useState(false);
  const bufferRef = useRef('');
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableTarget(e.target) || isEditableTarget(document.activeElement)) {
        bufferRef.current = '';
        return;
      }

      if (e.key.length !== 1 || !/^[a-z]$/i.test(e.key)) {
        return;
      }

      bufferRef.current = (bufferRef.current + e.key.toLowerCase()).slice(
        -SECRET_SEQUENCE.length
      );
      if (bufferRef.current === SECRET_SEQUENCE) {
        bufferRef.current = '';
        setIsOpen(true);
      }
    };

    const onOpenEasterEgg = () => {
      bufferRef.current = '';
      setIsOpen(true);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('aurora:open-easter-egg', onOpenEasterEgg);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('aurora:open-easter-egg', onOpenEasterEgg);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      setIsOpen(false);
    }, AUTO_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="aurora-easter-egg"
          role="dialog"
          aria-modal="true"
          aria-label="Access Granted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.3, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-black/95 px-6 text-center backdrop-blur-md"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 56% 42% at 50% 50%, rgba(201, 168, 76, 0.16) 0%, rgba(90, 55, 23, 0.06) 45%, transparent 72%)',
            }}
          />

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex max-w-lg flex-col items-center"
          >
            <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-[#C9A84C]/80 sm:text-[11px]">
              AURORA SUMMIT 1.0 // OVERRIDE
            </p>

            <h2 className="mt-4 font-display-tall text-[clamp(2.8rem,10vw,5.25rem)] leading-none tracking-[0.08em] uppercase text-[#E6D399] drop-shadow-[0_0_24px_rgba(201,168,76,0.4)]">
              ACCESS GRANTED
            </h2>

            <div
              aria-hidden="true"
              className="my-5 h-px w-28 bg-gradient-to-r from-transparent via-[#C9A84C]/55 to-transparent"
            />

            <p className="font-serif text-lg leading-relaxed text-[#F4E9D2] sm:text-xl">
              Stage 3 terminated. Screenshot this and DM us on Instagram.
            </p>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-7 inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-medium tracking-[0.18em] uppercase text-[#C9A84C] underline decoration-[#C9A84C]/45 underline-offset-4 transition-colors hover:text-[#F4E9D2] hover:decoration-[#F4E9D2]"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              <span>@aurorasummitt</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <p className="mt-8 font-mono text-[10px] tracking-[0.2em] uppercase text-[#B6A38C]/70">
              Tap anywhere or press Esc to close
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
