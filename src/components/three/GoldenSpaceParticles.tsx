import React, { Component, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';
import { useIsMobileViewport } from '../../hooks/useIsMobileViewport';

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function createStarTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 253, 240, 1)');
    grad.addColorStop(0.28, 'rgba(243, 229, 171, 0.95)');
    grad.addColorStop(0.65, 'rgba(212, 175, 55, 0.4)');
    grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBubbleTexture(): THREE.CanvasTexture {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const c = size / 2;
    const grad = ctx.createRadialGradient(c, c, size * 0.08, c, c, c);
    grad.addColorStop(0, 'rgba(243, 229, 171, 0.08)');
    grad.addColorStop(0.62, 'rgba(212, 175, 55, 0.22)');
    grad.addColorStop(0.84, 'rgba(255, 244, 198, 0.72)');
    grad.addColorStop(0.94, 'rgba(212, 175, 55, 0.32)');
    grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ParticleAndBubbleField = React.memo(function ParticleAndBubbleField({
  starCount,
  bubbleCount,
  isMobile,
  reducedMotion,
  paused,
}: {
  starCount: number;
  bubbleCount: number;
  isMobile: boolean;
  reducedMotion: boolean;
  paused: boolean;
}) {
  const starsRef = useRef<THREE.Points>(null);
  const bubblesRef = useRef<THREE.Points>(null);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const scrollTarget = useRef(0);
  const { gl, size } = useThree();

  useEffect(() => {
    gl.outputColorSpace = THREE.SRGBColorSpace;
  }, [gl]);

  useEffect(() => {
    if (reducedMotion) {
      pointerTarget.current.x = 0;
      pointerTarget.current.y = 0;
      scrollTarget.current = 0;
      return;
    }

    const onScroll = () => {
      scrollTarget.current = window.scrollY * 0.0018;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    if (isMobile) {
      return () => window.removeEventListener('scroll', onScroll);
    }

    const onMove = (e: PointerEvent) => {
      pointerTarget.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerTarget.current.y = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isMobile, reducedMotion]);

  const aspectSpreadX = useMemo(() => {
    const aspect = size.width / Math.max(1, size.height);
    return Math.max(14, Math.min(28, aspect * 15));
  }, [size.width, size.height]);

  const {
    starGeo,
    starTex,
    baseStarColors,
    twinklePhases,
    twinkleSpeeds,
    bubbleGeo,
    bubbleTex,
    bubbleSpeeds,
  } = useMemo(() => {
    // 1. 3D Starfield Geometry with Per-Star Twinkle Attributes
    const sGeo = new THREE.BufferGeometry();
    const sPos = new Float32Array(starCount * 3);
    const sCol = new Float32Array(starCount * 3);
    const baseColors = new Float32Array(starCount * 3);
    const phases = new Float32Array(starCount);
    const speedsTwinkle = new Float32Array(starCount);

    const goldBright = new THREE.Color('#FFFBF0');
    const goldRich = new THREE.Color('#E6D399');
    const warmAmber = new THREE.Color('#C9A84C');
    const temp = new THREE.Color();

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      sPos[i3] = (Math.random() - 0.5) * aspectSpreadX;
      sPos[i3 + 1] = (Math.random() - 0.5) * 16;
      sPos[i3 + 2] = (Math.random() - 0.5) * 10;

      const t = Math.random();
      if (t < 0.42) temp.copy(goldBright);
      else if (t < 0.85) temp.copy(goldRich);
      else temp.copy(warmAmber);

      baseColors[i3] = temp.r;
      baseColors[i3 + 1] = temp.g;
      baseColors[i3 + 2] = temp.b;
      sCol[i3] = temp.r;
      sCol[i3 + 1] = temp.g;
      sCol[i3 + 2] = temp.b;

      phases[i] = Math.random() * Math.PI * 2;
      speedsTwinkle[i] = 1.4 + Math.random() * 2.4;
    }

    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));

    // 2. Floating 3D Starlight Motes
    const bGeo = new THREE.BufferGeometry();
    const bPos = new Float32Array(bubbleCount * 3);
    const speeds = new Float32Array(bubbleCount);
    for (let i = 0; i < bubbleCount; i++) {
      const i3 = i * 3;
      bPos[i3] = (Math.random() - 0.5) * aspectSpreadX;
      bPos[i3 + 1] = (Math.random() - 0.5) * 14;
      bPos[i3 + 2] = (Math.random() - 0.5) * 6;
      speeds[i] = 0.16 + Math.random() * 0.3;
    }
    bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));

    return {
      starGeo: sGeo,
      starTex: createStarTexture(),
      baseStarColors: baseColors,
      twinklePhases: phases,
      twinkleSpeeds: speedsTwinkle,
      bubbleGeo: bGeo,
      bubbleTex: createBubbleTexture(),
      bubbleSpeeds: speeds,
    };
  }, [starCount, bubbleCount, aspectSpreadX]);

  useEffect(() => {
    return () => {
      starGeo.dispose();
      starTex.dispose();
      bubbleGeo.dispose();
      bubbleTex.dispose();
    };
  }, [starGeo, starTex, bubbleGeo, bubbleTex]);

  useFrame((state, delta) => {
    if (paused) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const stars = starsRef.current;
    const bubbles = bubblesRef.current;

    // Continuous requestAnimationFrame star twinkling on ALL devices (including reduced motion)
    const colorAttr = starGeo.getAttribute('color') as THREE.BufferAttribute;
    const colorArr = colorAttr.array as Float32Array;
    const twinkleTempo = reducedMotion ? 0.65 : 1;
    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      const pulse =
        0.52 + 0.48 * Math.sin(t * twinkleSpeeds[i] * twinkleTempo + twinklePhases[i]);
      colorArr[i3] = baseStarColors[i3] * pulse;
      colorArr[i3 + 1] = baseStarColors[i3 + 1] * pulse;
      colorArr[i3 + 2] = baseStarColors[i3 + 2] * pulse;
    }
    colorAttr.needsUpdate = true;

    if (stars) {
      if (reducedMotion) {
        // Reduce large parallax/rotation transforms when prefers-reduced-motion is set
        stars.rotation.x = THREE.MathUtils.damp(stars.rotation.x, 0, 3.2, dt);
        stars.rotation.z = THREE.MathUtils.damp(stars.rotation.z, 0, 3.2, dt);
        stars.position.y = THREE.MathUtils.damp(stars.position.y, 0, 3.2, dt);
      } else {
        stars.rotation.y += dt * 0.032;
        stars.rotation.x = THREE.MathUtils.damp(
          stars.rotation.x,
          pointerTarget.current.y * 0.12 + scrollTarget.current * 0.28,
          3.2,
          dt
        );
        stars.rotation.z = THREE.MathUtils.damp(
          stars.rotation.z,
          -pointerTarget.current.x * 0.1,
          3.2,
          dt
        );
        stars.position.y = Math.sin(t * 0.35) * 0.18;
      }
    }

    if (bubbles) {
      if (!reducedMotion) {
        const attr = bubbleGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        for (let i = 0; i < bubbleCount; i++) {
          const i3 = i * 3;
          arr[i3 + 1] += bubbleSpeeds[i] * dt;
          arr[i3] += Math.sin(t * 0.5 + i) * dt * 0.06;
          if (arr[i3 + 1] > 7.5) {
            arr[i3 + 1] = -7.5;
          }
        }
        attr.needsUpdate = true;

        bubbles.position.x = THREE.MathUtils.damp(
          bubbles.position.x,
          pointerTarget.current.x * 0.36,
          2.8,
          dt
        );
        bubbles.position.y = THREE.MathUtils.damp(
          bubbles.position.y,
          pointerTarget.current.y * 0.24,
          2.8,
          dt
        );
      } else {
        bubbles.position.x = THREE.MathUtils.damp(bubbles.position.x, 0, 3.2, dt);
        bubbles.position.y = THREE.MathUtils.damp(bubbles.position.y, 0, 3.2, dt);
      }
    }
  });

  return (
    <>
      <points ref={starsRef} geometry={starGeo}>
        <pointsMaterial
          size={isMobile ? 0.17 : 0.19}
          map={starTex}
          transparent
          opacity={0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexColors
          sizeAttenuation
        />
      </points>

      <points ref={bubblesRef} geometry={bubbleGeo}>
        <pointsMaterial
          size={isMobile ? 0.3 : 0.34}
          map={bubbleTex}
          color="#E6D399"
          transparent
          opacity={0.36}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </>
  );
});

const GoldenSpaceParticles = React.memo(function GoldenSpaceParticles({
  paused = false,
}: {
  paused?: boolean;
}) {
  const isMobile = useIsMobileViewport();
  const prefersReducedMotion = useReducedMotion();
  const [isTabActive, setIsTabActive] = useState(
    () => typeof document === 'undefined' || !document.hidden
  );

  useEffect(() => {
    const onVisChange = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  const starCount = isMobile ? 90 : 320;
  const bubbleCount = isMobile ? 10 : 32;
  const active = isTabActive && !paused;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] h-full w-full will-change-transform"
    >
      <WebGLErrorBoundary>
        <Canvas
          frameloop={active ? 'always' : 'demand'}
          dpr={isMobile ? [1, 1] : [1, 1.5]}
          camera={{ position: [0, 0, 6.2], fov: 56 }}
          gl={{
            alpha: true,
            antialias: !isMobile,
            powerPreference: 'high-performance',
          }}
          style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
        >
          <ParticleAndBubbleField
            starCount={starCount}
            bubbleCount={bubbleCount}
            isMobile={isMobile}
            reducedMotion={Boolean(prefersReducedMotion)}
            paused={!active}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
});

export default GoldenSpaceParticles;
