import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import * as THREE from 'three';
import {
  buildIntroParticleGeometry,
  INTRO_NEBULA_FRAGMENT_SHADER,
  INTRO_NEBULA_VERTEX_SHADER,
  INTRO_PARTICLES_FRAGMENT_SHADER,
  INTRO_PARTICLES_VERTEX_SHADER,
} from './three/AuroraParticleIntro';

type IntroCaption = 'origin' | 'eclipse' | 'globe' | 'handoff';

interface PreloaderProps {
  onRevealStart?: () => void;
  onComplete?: () => void;
}

const TOTAL_DURATION_SEC = 7.35;
const HANDOFF_TRIGGER_SEC = 5.65;

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function smoothRange(t: number, start: number, end: number): number {
  if (t <= start) return 0;
  if (t >= end) return 1;
  const x = (t - start) / (end - start);
  // Quintic smoothstep for cinema-smooth acceleration & deceleration
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/**
 * Full-screen GPU-rendered Three.js WebGL Intro (20,000 desktop / 14,000 mobile particles):
 * 1) Logarithmic Spiral Galaxy (0.0s – 1.85s)
 * 2) Gravitational Golden Eclipse / Accretion Disk (1.85s – 3.6s)
 * 3) Precision MUN Globe + Counter-Rotating Astrolabe Watch-Rings + North Star (3.6s – 5.65s)
 * 4) Continuous Warp-Cloud Handoff Straight Into Live Hero (5.65s – 7.35s)
 *
 * Scoped with MotionConfig reducedMotion="never" so laptop OS motion settings never skip it.
 */
export function Preloader({ onRevealStart, onComplete }: PreloaderProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [caption, setCaption] = useState<IntroCaption>('origin');
  const [done, setDone] = useState(false);

  const revealedRef = useRef(false);
  const completedRef = useRef(false);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);
  onRevealStartRef.current = onRevealStart;
  onCompleteRef.current = onComplete;

  const fireRevealStart = () => {
    if (!revealedRef.current) {
      revealedRef.current = true;
      onRevealStartRef.current?.();
    }
  };

  const finishImmediately = () => {
    fireRevealStart();
    if (!completedRef.current) {
      completedRef.current = true;
      setDone(true);
      onCompleteRef.current?.();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishImmediately();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || done) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
        stencil: false,
      });
    } catch {
      finishImmediately();
      return;
    }

    // Cap DPR tighter on large desktop/laptop screens to avoid Retina fill-rate hitches
    const rawDpr = window.devicePixelRatio || 1;
    let currentDpr = isSoftwareGl
      ? 1
      : isMobile
        ? Math.min(rawDpr, 1.75)
        : Math.min(rawDpr, 1.35);
    renderer.setPixelRatio(currentDpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x040302, 0);
    renderer.autoClear = false;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    // 1. Background volumetric FBM golden nebula cloud quad (full-screen clip space)
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const nebulaUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uPhase: { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    };
    const nebulaGeo = new THREE.PlaneGeometry(2, 2);
    const nebulaMat = new THREE.ShaderMaterial({
      uniforms: nebulaUniforms,
      vertexShader: INTRO_NEBULA_VERTEX_SHADER,
      fragmentShader: INTRO_NEBULA_FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const nebulaMesh = new THREE.Mesh(nebulaGeo, nebulaMat);
    bgScene.add(nebulaMesh);

    // 2. Main 3D GPU Particle Scene (20,000 desktop / 14,000 mobile — dense & crisp at 60fps)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 40);
    camera.position.set(0, 0.25, 7.6);

    const particleCount = isMobile ? 14000 : 20000;
    const particleGeo = buildIntroParticleGeometry(particleCount);
    const particleUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: currentDpr },
      uStageGalToEcl: { value: 0 },
      uStageEclToGlobe: { value: 0 },
      uStageGlobeToBurst: { value: 0 },
      uGlobalOpacity: { value: 1 },
    };
    const particleMat = new THREE.ShaderMaterial({
      uniforms: particleUniforms,
      vertexShader: INTRO_PARTICLES_VERTEX_SHADER,
      fragmentShader: INTRO_PARTICLES_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particlePoints = new THREE.Points(particleGeo, particleMat);
    particlePoints.frustumCulled = false;
    scene.add(particlePoints);

    const syncSize = () => {
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      nebulaUniforms.uResolution.value.set(w, h);
    };
    syncSize();
    window.addEventListener('resize', syncSize, { passive: true });

    if (!isSoftwareGl) {
      renderer.compile(bgScene, bgCamera);
      renderer.compile(scene, camera);
      // Warm up one initial draw so shader compilation never causes a startup hitch
      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.clearDepth();
      renderer.render(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let currentCaption: IntroCaption = 'origin';
    let startMs = performance.now();
    let lastFrameMs = startMs;
    let sampleCount = 0;
    let slowFrameCount = 0;
    let didAdaptDpr = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;

      const nowMs = performance.now();
      const frameDeltaMs = nowMs - lastFrameMs;
      lastFrameMs = nowMs;

      // Auto-adapt pixel ratio down to 1.0 if an integrated laptop GPU struggles on early frames
      if (!isSoftwareGl && !didAdaptDpr && currentDpr > 1.05 && sampleCount < 16) {
        sampleCount += 1;
        if (sampleCount > 2 && frameDeltaMs > 28) {
          slowFrameCount += 1;
          if (slowFrameCount >= 3) {
            didAdaptDpr = true;
            currentDpr = 1;
            renderer.setPixelRatio(1);
            particleUniforms.uPixelRatio.value = 1;
            syncSize();
          }
        }
      }

      const t = (nowMs - startMs) / 1000;

      // Sync caption milestones without excessive React re-renders
      const nextCaption: IntroCaption =
        t >= HANDOFF_TRIGGER_SEC
          ? 'handoff'
          : t >= 3.45
            ? 'globe'
            : t >= 1.75
              ? 'eclipse'
              : 'origin';
      if (nextCaption !== currentCaption) {
        currentCaption = nextCaption;
        setCaption(nextCaption);
      }

      if (t >= HANDOFF_TRIGGER_SEC) {
        fireRevealStart();
      }

      if (t >= TOTAL_DURATION_SEC) {
        finishImmediately();
        return;
      }

      // Compute silky quintic morph curves
      const mGalToEcl = smoothRange(t, 1.35, 2.55);
      const mEclToGlobe = smoothRange(t, 3.25, 4.45);
      const mGlobeToBurst = smoothRange(t, 5.55, 7.25);

      // Gentle entrance + final dissolve
      const fadeIn = smoothRange(t, 0.0, 0.65);
      const fadeOut = 1.0 - smoothRange(t, 5.85, TOTAL_DURATION_SEC);
      const globalAlpha = fadeIn * fadeOut;

      // Continuous cinematic camera arc: sweeps from slightly elevated wide view -> crisp center -> forward warp zoom
      const baseZ = isMobile ? 8.8 : 7.05;
      const camZ =
        baseZ -
        smoothRange(t, 1.3, 2.8) * 0.45 -
        smoothRange(t, 3.3, 4.9) * 0.4 -
        mGlobeToBurst * 4.45;
      const camY = (1.0 - mGalToEcl) * 0.85 + Math.sin(t * 0.42) * 0.14;
      const camX = Math.sin(t * 0.28) * 0.24 * (1.0 - mGlobeToBurst);

      camera.position.set(camX, camY, Math.max(1.2, camZ));
      camera.lookAt(0, 0, 0);

      nebulaUniforms.uTime.value = t;
      nebulaUniforms.uOpacity.value = globalAlpha * (1.0 - smoothRange(t, 5.65, 7.1));
      nebulaUniforms.uPhase.value = mGalToEcl + mEclToGlobe + mGlobeToBurst;

      particleUniforms.uTime.value = t;
      particleUniforms.uStageGalToEcl.value = mGalToEcl;
      particleUniforms.uStageEclToGlobe.value = mEclToGlobe;
      particleUniforms.uStageGlobeToBurst.value = mGlobeToBurst;
      particleUniforms.uGlobalOpacity.value = globalAlpha;

      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.clearDepth();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', syncSize);

      bgScene.clear();
      scene.clear();
      nebulaGeo.dispose();
      nebulaMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [done]);

  const isHandoff = caption === 'handoff';

  return (
    <MotionConfig reducedMotion="never">
      <AnimatePresence>
        {!done && (
          <motion.div
            key="aurora-webgl-preloader"
            role="presentation"
            initial={{ opacity: 1 }}
            animate={{ opacity: isHandoff ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: isHandoff ? 1.45 : 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-end overflow-hidden select-none ${
              isHandoff ? 'pointer-events-none bg-transparent' : 'bg-[#040302]'
            }`}
          >
            {/* Isolated WebGL Container (no backdrop-filter over canvas) */}
            <div ref={mountRef} className="pointer-events-none absolute inset-0 h-full w-full" />

            {/* Minimal Editorial Phase Caption pinned low so center 3D scene stays 100% clear */}
            <div className="pointer-events-none relative z-10 mb-14 flex flex-col items-center px-6 text-center sm:mb-16">
              <AnimatePresence mode="wait">
                {caption === 'origin' && (
                  <motion.p
                    key="cap-origin"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 0.78, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#C9A84C]/90 sm:text-[11px]"
                  >
                    Celestial Origin
                  </motion.p>
                )}

                {caption === 'eclipse' && (
                  <motion.p
                    key="cap-eclipse"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 0.85, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="font-serif text-base italic tracking-[0.14em] text-[#E6D399] sm:text-lg"
                  >
                    Where voices converge into orbit
                  </motion.p>
                )}

                {caption === 'globe' && (
                  <motion.div
                    key="cap-globe"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col items-center"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-serif text-2xl font-medium tracking-[0.06em] text-[#FFFDF7] sm:text-4xl">
                        Aurora Summit
                      </span>
                      <span className="font-mono text-xs font-medium tracking-[0.16em] text-[#E0B04A] sm:text-sm">
                        1.0
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-2 h-px w-28 bg-gradient-to-r from-transparent via-[#E0B04A]/70 to-transparent"
                    />
                    <span className="mt-2 font-serif text-xs italic tracking-[0.2em] text-[#F4E9D2]/80 sm:text-sm">
                      A Constellation of Voices
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Discreet Skip Control (pure static typography, zero distracting animation) */}
            {!isHandoff && (
              <button
                type="button"
                onClick={finishImmediately}
                className="pointer-events-auto absolute right-5 bottom-5 z-20 px-3 py-1.5 font-mono text-[10px] tracking-[0.22em] uppercase text-[#B6A38C]/70 transition-colors hover:text-[#E6D399] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A84C] sm:right-8 sm:bottom-7"
              >
                Skip Intro
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
