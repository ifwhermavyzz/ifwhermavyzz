import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const WORDS = ['AURORA', 'UNEP', 'UNCSW', 'IPL', 'CBI', 'IPC', 'AIPPM'] as const;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  warmth: number;
  phase: number;
}

function sampleWordTargets(
  word: string,
  width: number,
  height: number,
  maxPoints: number
): Array<{ x: number; y: number }> {
  const off = document.createElement('canvas');
  const ow = Math.max(240, Math.round(width));
  const oh = Math.max(96, Math.round(height));
  off.width = ow;
  off.height = oh;
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, ow, oh);
  const fontSize = Math.min(oh * 0.64, (ow * 0.78) / Math.max(word.length * 0.62, 2.2));
  ctx.font = `600 ${Math.round(fontSize)}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(word, ow / 2, oh / 2 + 1);

  const img = ctx.getImageData(0, 0, ow, oh).data;
  const step = Math.max(2, Math.floor(Math.min(ow, oh) / 36));
  const candidates: Array<{ x: number; y: number }> = [];

  for (let y = 0; y < oh; y += step) {
    for (let x = 0; x < ow; x += step) {
      const alpha = img[(y * ow + x) * 4 + 3];
      if (alpha > 135) {
        candidates.push({ x, y });
      }
    }
  }

  if (candidates.length === 0) return [];

  // Evenly thin / sample down to maxPoints while keeping uniform glyph silhouette
  const result: Array<{ x: number; y: number }> = [];
  if (candidates.length <= maxPoints) {
    return candidates;
  }
  const stride = candidates.length / maxPoints;
  for (let i = 0; i < maxPoints; i++) {
    const idx = Math.floor(i * stride);
    result.push(candidates[Math.min(candidates.length - 1, idx)]);
  }
  return result;
}

export function ParticleChamberMorph() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const advanceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 640;
    const particleCount = isMobile ? 260 : 420;
    const maxDpr = Math.min(window.devicePixelRatio || 1, 1.75);

    let width = Math.max(280, container.clientWidth);
    let height = Math.max(96, container.clientHeight);
    let dpr = maxDpr;
    let disposed = false;
    let isVisible = true;
    let rafId = 0;
    let currentIdx = 0;
    let cycleTimer = 0;

    const pointer = { x: -9999, y: -9999, active: false };

    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      x: width * (0.2 + Math.random() * 0.6),
      y: height * (0.2 + Math.random() * 0.6),
      vx: 0,
      vy: 0,
      tx: width * 0.5,
      ty: height * 0.5,
      size: 0.95 + Math.random() * 1.45,
      warmth: Math.random(),
      phase: Math.random() * Math.PI * 2,
    }));

    const applyTargets = (idx: number, burst = false) => {
      const targets = sampleWordTargets(WORDS[idx], width, height, particleCount);
      if (targets.length === 0) return;

      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];
        const t = targets[i % targets.length];
        p.tx = t.x + (Math.random() - 0.5) * 1.4;
        p.ty = t.y + (Math.random() - 0.5) * 1.4;
        if (burst) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 2.4 + Math.random() * 4.5;
          p.vx += Math.cos(ang) * spd;
          p.vy += Math.sin(ang) * spd;
        }
      }
    };

    const resize = () => {
      width = Math.max(260, container.clientWidth);
      height = Math.max(96, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      applyTargets(currentIdx, false);
    };

    const stepWord = (burst = true) => {
      currentIdx = (currentIdx + 1) % WORDS.length;
      setWordIndex(currentIdx);
      applyTargets(currentIdx, burst);
    };

    advanceRef.current = () => {
      window.clearInterval(cycleTimer);
      stepWord(true);
      if (!prefersReducedMotion) {
        cycleTimer = window.setInterval(() => {
          if (isVisible && !document.hidden) {
            stepWord(true);
          }
        }, 3100);
      }
    };

    resize();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onResize = () => resize();
    window.addEventListener('resize', onResize, { passive: true });

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });

    // Reduced-motion static crisp render
    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];
        p.x = p.tx;
        p.y = p.ty;
        const r = p.size;
        ctx.fillStyle = p.warmth > 0.6 ? 'rgba(255, 244, 214, 0.92)' : 'rgba(218, 174, 78, 0.85)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      return () => {
        disposed = true;
        observer.disconnect();
        window.removeEventListener('resize', onResize);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerleave', onPointerLeave);
      };
    }

    // Snap first word into place cleanly on mount
    for (let i = 0; i < particleCount; i++) {
      const p = particles[i];
      p.x = p.tx + (Math.random() - 0.5) * 28;
      p.y = p.ty + (Math.random() - 0.5) * 22;
    }

    cycleTimer = window.setInterval(() => {
      if (isVisible && !document.hidden) {
        stepWord(true);
      }
    }, 3100);

    let time = 0;
    const draw = () => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(draw);
      if (!isVisible || document.hidden) return;

      time += 0.025;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];

        // Spring toward glyph target with gentle floating drift
        const driftX = Math.sin(time + p.phase) * 0.65;
        const driftY = Math.cos(time * 0.85 + p.phase * 1.3) * 0.65;
        const ax = (p.tx + driftX - p.x) * 0.088;
        const ay = (p.ty + driftY - p.y) * 0.088;

        p.vx = (p.vx + ax) * 0.8;
        p.vy = (p.vy + ay) * 0.8;

        // Soft pointer repulsion aura on hover
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq > 1 && distSq < 4200) {
            const dist = Math.sqrt(distSq);
            const force = ((65 - dist) / 65) * 1.35;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        p.x += p.vx;
        p.y += p.vy;

        const twinkle = 0.68 + 0.32 * Math.sin(time * 2.2 + p.phase);
        const speed = Math.min(1, (Math.abs(p.vx) + Math.abs(p.vy)) * 0.14);

        const coreAlpha = Math.min(1, (0.72 + speed * 0.28) * twinkle);
        const haloAlpha = Math.min(0.45, (0.18 + speed * 0.16) * twinkle);

        // Soft amber halo
        ctx.fillStyle = `rgba(208, 152, 58, ${haloAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.15, 0, Math.PI * 2);
        ctx.fill();

        // Crisp champagne/ivory core dot
        ctx.fillStyle =
          p.warmth > 0.62
            ? `rgba(255, 246, 222, ${coreAlpha.toFixed(3)})`
            : `rgba(232, 186, 86, ${coreAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.92, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearInterval(cycleTimer);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      onClick={() => advanceRef.current?.()}
      role="button"
      tabIndex={0}
      aria-label={`Particle emblem displaying ${WORDS[wordIndex]}. Activate to morph to the next chamber.`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          advanceRef.current?.();
        }
      }}
      className="relative mx-auto my-3 h-24 w-full max-w-xl cursor-pointer touch-manipulation select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]/60 sm:h-28"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <span className="sr-only">{WORDS[wordIndex]}</span>
    </div>
  );
}
