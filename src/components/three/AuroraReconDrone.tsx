import React, { Component, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';

class DroneErrorBoundary extends Component<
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

function createSearchlightBeamTexture(): THREE.CanvasTexture {
  const width = 32;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const vertical = ctx.createLinearGradient(0, 0, 0, height);
    vertical.addColorStop(0, 'rgba(244, 233, 210, 0.48)');
    vertical.addColorStop(0.28, 'rgba(201, 168, 76, 0.25)');
    vertical.addColorStop(0.72, 'rgba(201, 168, 76, 0.08)');
    vertical.addColorStop(1, 'rgba(201, 168, 76, 0)');
    ctx.fillStyle = vertical;
    ctx.fillRect(0, 0, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface CachedDroneAssets {
  hullGeo: THREE.ExtrudeGeometry;
  goldTrimGeo: THREE.ExtrudeGeometry;
  armGeo: THREE.BoxGeometry;
  armAccentGeo: THREE.BoxGeometry;
  spineGeo: THREE.BoxGeometry;
  spineTrimGeo: THREE.BoxGeometry;
  antennaGeo: THREE.CylinderGeometry;
  motorPodGeo: THREE.CylinderGeometry;
  motorCollarGeo: THREE.CylinderGeometry;
  guardGeo: THREE.TorusGeometry;
  rotorCapGeo: THREE.ConeGeometry;
  bladeGeo: THREE.BoxGeometry;
  blurRingGeo: THREE.RingGeometry;
  gimbalGeo: THREE.SphereGeometry;
  bezelGeo: THREE.TorusGeometry;
  lensGeo: THREE.SphereGeometry;
  beamGeo: THREE.CylinderGeometry;
  folderBodyGeo: THREE.BoxGeometry;
  folderTabGeo: THREE.BoxGeometry;
  folderStampGeo: THREE.BoxGeometry;
  beamTex: THREE.CanvasTexture;
  materials: {
    matteBlack: THREE.MeshStandardMaterial;
    darkBrownCarbon: THREE.MeshStandardMaterial;
    bronzeStrut: THREE.MeshStandardMaterial;
    brushedGold: THREE.MeshStandardMaterial;
    glowLens: THREE.MeshStandardMaterial;
    rotorBlur: THREE.MeshBasicMaterial;
    searchlightBeam: THREE.MeshBasicMaterial;
    manilaFolder: THREE.MeshStandardMaterial;
    redStamp: THREE.MeshStandardMaterial;
  };
}

let cachedDroneAssets: CachedDroneAssets | null = null;

function getCachedDroneAssets(): CachedDroneAssets {
  if (cachedDroneAssets) return cachedDroneAssets;

  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, 0.62);
  hullShape.lineTo(0.28, 0.24);
  hullShape.lineTo(0.32, -0.34);
  hullShape.lineTo(0.14, -0.58);
  hullShape.lineTo(-0.14, -0.58);
  hullShape.lineTo(-0.32, -0.34);
  hullShape.lineTo(-0.28, 0.24);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 1,
    curveSegments: 1,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.035,
  });
  hullGeo.center();
  hullGeo.rotateX(Math.PI / 2);

  const goldTrimGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelSegments: 1,
    curveSegments: 1,
    steps: 1,
    bevelSize: 0.052,
    bevelThickness: 0.01,
  });
  goldTrimGeo.center();
  goldTrimGeo.rotateX(Math.PI / 2);

  const beamTex = createSearchlightBeamTexture();

  cachedDroneAssets = {
    hullGeo,
    goldTrimGeo,
    armGeo: new THREE.BoxGeometry(0.065, 0.04, 0.84),
    armAccentGeo: new THREE.BoxGeometry(0.026, 0.012, 0.62),
    spineGeo: new THREE.BoxGeometry(0.18, 0.07, 0.62),
    spineTrimGeo: new THREE.BoxGeometry(0.045, 0.016, 0.46),
    antennaGeo: new THREE.CylinderGeometry(0.008, 0.014, 0.16, 6),
    motorPodGeo: new THREE.CylinderGeometry(0.068, 0.056, 0.09, 10),
    motorCollarGeo: new THREE.CylinderGeometry(0.072, 0.072, 0.018, 10),
    guardGeo: new THREE.TorusGeometry(0.35, 0.008, 5, 16),
    rotorCapGeo: new THREE.ConeGeometry(0.028, 0.045, 8),
    bladeGeo: new THREE.BoxGeometry(0.66, 0.008, 0.046),
    blurRingGeo: new THREE.RingGeometry(0.08, 0.33, 14),
    gimbalGeo: new THREE.SphereGeometry(0.085, 10, 10),
    bezelGeo: new THREE.TorusGeometry(0.052, 0.011, 6, 14),
    lensGeo: new THREE.SphereGeometry(0.042, 10, 10),
    beamGeo: new THREE.CylinderGeometry(0.05, 0.78, 2.5, 12, 1, true),
    folderBodyGeo: new THREE.BoxGeometry(0.36, 0.025, 0.26),
    folderTabGeo: new THREE.BoxGeometry(0.12, 0.008, 0.045),
    folderStampGeo: new THREE.BoxGeometry(0.12, 0.004, 0.04),
    beamTex,
    materials: {
      matteBlack: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#140F0C'),
        roughness: 0.64,
        metalness: 0.32,
      }),
      darkBrownCarbon: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#2A180D'),
        roughness: 0.48,
        metalness: 0.45,
      }),
      bronzeStrut: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#5A3717'),
        roughness: 0.32,
        metalness: 0.8,
      }),
      brushedGold: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#D4B155'),
        roughness: 0.18,
        metalness: 0.9,
      }),
      glowLens: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#F4E9D2'),
        emissive: new THREE.Color('#C9A84C'),
        emissiveIntensity: 1.65,
        roughness: 0.15,
        metalness: 0.2,
      }),
      rotorBlur: new THREE.MeshBasicMaterial({
        color: new THREE.Color('#C9A84C'),
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      searchlightBeam: new THREE.MeshBasicMaterial({
        map: beamTex,
        color: new THREE.Color('#F4E9D2'),
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
      manilaFolder: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#E9DFC7'),
        roughness: 0.85,
        metalness: 0.05,
        transparent: true,
        opacity: 1,
      }),
      redStamp: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#8E2A1E'),
        roughness: 0.65,
        metalness: 0.1,
        transparent: true,
        opacity: 1,
      }),
    },
  };

  return cachedDroneAssets;
}

/**
 * Caps WebGL render frequency at 30fps on phones when not paused.
 */
function PhoneFpsDriver({ isPhone, paused }: { isPhone: boolean; paused: boolean }) {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (!isPhone || paused) return;

    let rafId = 0;
    let lastTick = performance.now();
    const minIntervalMs = 1000 / 30;

    const loop = (now: number) => {
      if (now - lastTick >= minIntervalMs) {
        lastTick = now;
        invalidate();
      }
      rafId = requestAnimationFrame(loop);
    };

    invalidate();
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPhone, paused, invalidate]);

  return null;
}

interface ScrollAnchors {
  about: number;
  committees: number;
  experience: number;
  game: number;
  reg: number;
  contact: number;
}

function measureScrollAnchors(): ScrollAnchors {
  const maxScroll = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const ratio = (id: string, fallback: number) => {
    const el = document.getElementById(id);
    if (!el) return fallback;
    const top = el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.28;
    return Math.max(0.05, Math.min(0.96, top / maxScroll));
  };
  return {
    about: ratio('about', 0.14),
    committees: ratio('committees', 0.3),
    experience: ratio('experience', 0.56),
    game: ratio('game', 0.7),
    reg: ratio('delegate-registration', 0.82),
    contact: ratio('founder-contact', 0.9),
  };
}

function lerpRange(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function emitSearchlightState(lit: boolean) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{ lit: boolean }>('aurora:drone-searchlight', {
      detail: { lit },
    })
  );
}

const QuadcopterModel = React.memo(function QuadcopterModel({
  reducedMotion,
  isPhone,
  paused,
}: {
  reducedMotion: boolean;
  isPhone: boolean;
  paused: boolean;
}) {
  const droneRootRef = useRef<THREE.Group>(null);
  const gimbalRef = useRef<THREE.Group>(null);
  const rotorRefs = useRef<(THREE.Group | null)[]>([null, null, null, null]);
  const folderRef = useRef<THREE.Group>(null);
  const liveTargetElRef = useRef<HTMLElement | null>(null);
  const searchlightEmittedRef = useRef(false);

  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollInfoRef = useRef({
    ratio: 0,
    velocity: 0,
    lastY: typeof window !== 'undefined' ? window.scrollY : 0,
  });
  const anchorsRef = useRef<ScrollAnchors>({
    about: 0.14,
    committees: 0.3,
    experience: 0.56,
    game: 0.7,
    reg: 0.82,
    contact: 0.9,
  });
  const introTimerRef = useRef(reducedMotion ? 1.25 : 0);

  useEffect(() => {
    if (reducedMotion && !searchlightEmittedRef.current) {
      searchlightEmittedRef.current = true;
      emitSearchlightState(true);
    }

    const refreshAnchors = () => {
      liveTargetElRef.current = document.getElementById('drone-hover-target');
      anchorsRef.current = measureScrollAnchors();
    };
    refreshAnchors();
    const timer = window.setTimeout(refreshAnchors, 550);

    const onScroll = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollInfoRef.current.velocity = THREE.MathUtils.clamp(
        (y - scrollInfoRef.current.lastY) * 0.014,
        -1.1,
        1.1
      );
      scrollInfoRef.current.lastY = y;
      scrollInfoRef.current.ratio = Math.max(0, Math.min(1, y / maxScroll));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerRef.current.y = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', refreshAnchors, { passive: true });
    if (!isPhone) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', refreshAnchors);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [isPhone, reducedMotion]);

  const assets = useMemo(() => getCachedDroneAssets(), []);
  const { size } = useThree();

  useFrame((state, delta) => {
    if (paused) return;

    const dt = Math.min(delta, 0.06);
    const t = state.clock.elapsedTime;
    const width = size.width;
    const height = Math.max(1, size.height);
    const isNarrow = width < 1024;
    const a = anchorsRef.current;
    const s = scrollInfoRef.current.ratio;

    const visHalfW = 2.1 * (width / height);

    if (!reducedMotion && introTimerRef.current < 1.25) {
      introTimerRef.current = Math.min(1.25, introTimerRef.current + dt);
    }
    const introP = reducedMotion ? 1 : Math.min(1, introTimerRef.current / 1.25);
    const introEase = 1 - Math.pow(1 - introP, 3);

    // Emit searchlight ready once drone settles in Hero and casts beam downward
    if (introP >= 0.72 && !searchlightEmittedRef.current) {
      searchlightEmittedRef.current = true;
      emitSearchlightState(true);
    }

    // Safe perimeter X/Y coordinates that never collide with text columns
    const outerSideX = isNarrow
      ? Math.max(0.54, visHalfW - 0.42)
      : Math.min(visHalfW - 0.48, Math.max(2.45, visHalfW * 0.78));
    const baseScale = isPhone ? 0.36 : isNarrow ? 0.54 : 0.78;
    const topSafeCorridorY = isPhone ? 1.68 : 1.62;

    if (!liveTargetElRef.current && typeof document !== 'undefined') {
      liveTargetElRef.current = document.getElementById('drone-hover-target');
    }

    const liveRect = liveTargetElRef.current?.getBoundingClientRect();
    const viewportH = Math.max(1, typeof window !== 'undefined' ? window.innerHeight : height);
    const liveCenterVpY = liveRect
      ? (liveRect.top + liveRect.height * 0.48) / viewportH
      : 0.9;
    // Map normalized screen Y (0 top -> 1 bottom) at z=0.25 into camera world Y
    const liveWorldY = THREE.MathUtils.clamp(0.2 + (0.5 - liveCenterVpY) * 4.0, -2.55, 2.1);

    let targetX = 0;
    let targetY = liveWorldY;
    let targetZ = 0.25;
    let targetYaw = 0.06;
    let targetScale = baseScale;
    let folderDrop = 0;

    if (s < a.about * 0.82 && liveCenterVpY > 0.14) {
      const peelK = THREE.MathUtils.clamp((0.28 - liveCenterVpY) / 0.14, 0, 1);
      targetX = lerpRange(0, outerSideX, peelK);
      targetY = lerpRange(liveWorldY, topSafeCorridorY, peelK);
      targetZ = lerpRange(0.25, -0.1, peelK);
      targetYaw = lerpRange(0.06, -0.38, peelK);
      targetScale = lerpRange(baseScale, isNarrow ? 0.25 : 0.68, peelK);
    } else if (s < a.committees) {
      const k = (s - a.about * 0.82) / Math.max(0.01, a.committees - a.about * 0.82);
      targetX = isNarrow
        ? lerpRange(outerSideX, -outerSideX * 0.92, k)
        : lerpRange(outerSideX, outerSideX * 0.92, k);
      targetY = isNarrow ? topSafeCorridorY : lerpRange(1.28, 1.52, k);
      targetZ = -0.1;
      targetYaw = isNarrow ? lerpRange(-0.38, 0.32, k) : lerpRange(-0.38, -0.46, k);
      targetScale = isNarrow ? 0.25 : 0.68;
    } else if (s < a.experience) {
      const k = (s - a.committees) / Math.max(0.01, a.experience - a.committees);
      targetX = isNarrow
        ? lerpRange(-outerSideX * 0.92, outerSideX * 0.95, k)
        : lerpRange(outerSideX * 0.92, -outerSideX * 0.96, k);
      targetY = topSafeCorridorY;
      targetZ = 0.05;
      targetYaw = isNarrow ? lerpRange(0.32, -0.35, k) : lerpRange(-0.46, 0.42, k);
      targetScale = isNarrow ? 0.26 : 0.72;
    } else if (s < a.reg) {
      const k = (s - a.experience) / Math.max(0.01, a.reg - a.experience);
      targetX = isNarrow
        ? outerSideX * 0.94
        : lerpRange(-outerSideX * 0.96, outerSideX * 0.96, k);
      targetY = isNarrow ? topSafeCorridorY : lerpRange(1.38, 1.15, k);
      targetZ = -0.15;
      targetYaw = isNarrow ? -0.34 : lerpRange(0.42, -0.36, k);
      targetScale = isNarrow ? 0.24 : 0.66;
    } else if (s < a.contact) {
      const k = (s - a.reg) / Math.max(0.01, a.contact - a.reg);
      targetX = outerSideX * 0.92;
      targetY = isNarrow ? topSafeCorridorY : lerpRange(1.15, 0.85, k);
      targetZ = 0.1;
      targetYaw = -0.28;
      targetScale = isNarrow ? 0.26 : 0.7;
      folderDrop = k;
    } else {
      const k = (s - a.contact) / Math.max(0.01, 1 - a.contact);
      targetX = outerSideX * 0.9;
      targetY = isNarrow ? -1.48 : lerpRange(-0.75, -1.25, k);
      targetZ = -0.15;
      targetYaw = lerpRange(-0.28, -0.06, k);
      targetScale = isNarrow ? 0.24 : 0.64;
      folderDrop = 1;
    }

    const flyInZ = lerpRange(-9, targetZ, introEase);
    const flyInY = targetY;
    const flyInScale = lerpRange(0.25, targetScale, introEase);

    const root = droneRootRef.current;
    if (root) {
      const prevX = root.position.x;
      const prevY = root.position.y;

      const bobY = reducedMotion ? 0 : Math.sin(t * 1.75) * 0.032;
      root.position.x = THREE.MathUtils.damp(root.position.x, targetX, 5.5, dt);
      root.position.y = THREE.MathUtils.damp(root.position.y, flyInY + bobY, 5.5, dt);
      root.position.z = THREE.MathUtils.damp(root.position.z, flyInZ, 4.8, dt);
      root.scale.setScalar(THREE.MathUtils.damp(root.scale.x, flyInScale, 5.5, dt));

      const vx = (root.position.x - prevX) / Math.max(dt, 0.008);
      const vy = (root.position.y - prevY) / Math.max(dt, 0.008);

      scrollInfoRef.current.velocity = THREE.MathUtils.damp(
        scrollInfoRef.current.velocity,
        0,
        5,
        dt
      );

      const cursorTiltY = isPhone ? 0 : pointerRef.current.x * 0.24;
      const cursorTiltX = isPhone
        ? scrollInfoRef.current.velocity * 0.22
        : -pointerRef.current.y * 0.18;

      const bankRoll = THREE.MathUtils.clamp(-vx * 0.12 - cursorTiltY * 0.4, -0.4, 0.4);
      const pitchAngle = THREE.MathUtils.clamp(
        0.18 + vy * 0.05 + cursorTiltX,
        -0.3,
        0.48
      );

      root.rotation.y = THREE.MathUtils.damp(root.rotation.y, targetYaw + cursorTiltY, 5, dt);
      root.rotation.z = THREE.MathUtils.damp(root.rotation.z, bankRoll, 5.4, dt);
      root.rotation.x = THREE.MathUtils.damp(root.rotation.x, pitchAngle, 5.4, dt);
    }

    if (gimbalRef.current) {
      const scanAngle = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.14;
      gimbalRef.current.rotation.y = THREE.MathUtils.damp(
        gimbalRef.current.rotation.y,
        scanAngle + (isPhone ? 0 : pointerRef.current.x * 0.22),
        5,
        dt
      );
    }

    if (!reducedMotion) {
      rotorRefs.current.forEach((rotor, idx) => {
        if (!rotor) return;
        const dir = idx % 2 === 0 ? 1 : -1;
        rotor.rotation.y += dt * 34 * dir;
      });
    }

    if (folderRef.current) {
      const dropY = -0.22 - folderDrop * 1.8;
      folderRef.current.position.y = THREE.MathUtils.damp(
        folderRef.current.position.y,
        dropY,
        4.8,
        dt
      );
      folderRef.current.rotation.z = folderDrop * 0.22;
      folderRef.current.rotation.x = folderDrop * 0.35;
      const folderOpacity =
        folderDrop > 0.72 ? Math.max(0, 1 - (folderDrop - 0.72) * 3.6) : 1;
      assets.materials.manilaFolder.opacity = folderOpacity;
      assets.materials.redStamp.opacity = folderOpacity;
      folderRef.current.visible = folderOpacity > 0.02;
    }
  });

  const rotorOffsets: [number, number, number][] = [
    [0.54, 0.05, 0.54],
    [-0.54, 0.05, 0.54],
    [-0.54, 0.05, -0.54],
    [0.54, 0.05, -0.54],
  ];

  const armTransforms: { pos: [number, number, number]; rotY: number }[] = [
    { pos: [0.28, 0.015, 0.28], rotY: Math.PI / 4 },
    { pos: [-0.28, 0.015, 0.28], rotY: -Math.PI / 4 },
    { pos: [-0.28, 0.015, -0.28], rotY: Math.PI / 4 },
    { pos: [0.28, 0.015, -0.28], rotY: -Math.PI / 4 },
  ];

  return (
    <group ref={droneRootRef} position={[0, -1.8, 0.25]}>
      {/* Stealth Matte-Black Hull + Gold Perimeter Trim */}
      <mesh geometry={assets.hullGeo} material={assets.materials.matteBlack} />
      <mesh
        geometry={assets.goldTrimGeo}
        material={assets.materials.brushedGold}
        position={[0, 0.01, 0]}
      />

      {/* Dorsal Spine & Sensor Fin */}
      <mesh
        geometry={assets.spineGeo}
        material={assets.materials.darkBrownCarbon}
        position={[0, 0.11, -0.05]}
      />
      <mesh
        geometry={assets.spineTrimGeo}
        material={assets.materials.brushedGold}
        position={[0, 0.155, -0.04]}
      />
      <mesh
        geometry={assets.antennaGeo}
        material={assets.materials.brushedGold}
        position={[0, 0.19, -0.32]}
        rotation={[-0.25, 0, 0]}
      />

      {/* Four Quad Arms */}
      {armTransforms.map((arm, idx) => (
        <group key={`arm-${idx}`} position={arm.pos} rotation={[0, arm.rotY, 0]}>
          <mesh geometry={assets.armGeo} material={assets.materials.matteBlack} />
          <mesh
            geometry={assets.armAccentGeo}
            material={assets.materials.bronzeStrut}
            position={[0, 0.024, 0]}
          />
        </group>
      ))}

      {/* Four Motor Pods & Rotors */}
      {rotorOffsets.map((pos, idx) => (
        <group key={`rotor-mount-${idx}`} position={pos}>
          <mesh
            geometry={assets.motorPodGeo}
            material={assets.materials.matteBlack}
            position={[0, -0.01, 0]}
          />
          <mesh
            geometry={assets.motorCollarGeo}
            material={assets.materials.brushedGold}
            position={[0, 0.025, 0]}
          />
          <mesh
            geometry={assets.guardGeo}
            material={assets.materials.bronzeStrut}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0.052, 0]}
          />

          <group
            ref={(el) => {
              rotorRefs.current[idx] = el;
            }}
            position={[0, 0.06, 0]}
          >
            <mesh geometry={assets.rotorCapGeo} material={assets.materials.brushedGold} />
            <mesh geometry={assets.bladeGeo} material={assets.materials.matteBlack} />
            <mesh
              geometry={assets.bladeGeo}
              material={assets.materials.matteBlack}
              rotation={[0, Math.PI / 2, 0]}
            />
            {!reducedMotion && (
              <mesh
                geometry={assets.blurRingGeo}
                material={assets.materials.rotorBlur}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0.004, 0]}
              />
            )}
          </group>
        </group>
      ))}

      {/* Underside Optical Gimbal, Glowing Lens & Searchlight Beam */}
      <group ref={gimbalRef} position={[0, -0.11, 0.24]}>
        <mesh geometry={assets.gimbalGeo} material={assets.materials.bronzeStrut} />
        <mesh
          geometry={assets.bezelGeo}
          material={assets.materials.brushedGold}
          position={[0, -0.01, 0.075]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh
          geometry={assets.lensGeo}
          material={assets.materials.glowLens}
          position={[0, -0.01, 0.078]}
        />

        <group position={[0, -0.04, 0.06]} rotation={[0.16, 0, 0]}>
          <mesh
            geometry={assets.beamGeo}
            material={assets.materials.searchlightBeam}
            position={[0, -1.25, 0]}
          />
        </group>
      </group>

      {/* Miniature Manila Dossier Payload */}
      <group ref={folderRef} position={[0, -0.22, -0.14]}>
        <mesh geometry={assets.folderBodyGeo} material={assets.materials.manilaFolder} />
        <mesh
          geometry={assets.folderTabGeo}
          material={assets.materials.brushedGold}
          position={[0.1, 0.016, -0.11]}
        />
        <mesh
          geometry={assets.folderStampGeo}
          material={assets.materials.redStamp}
          position={[0, 0.016, 0.02]}
          rotation={[0, -0.12, 0]}
        />
      </group>
    </group>
  );
});

export const AuroraReconDrone = React.memo(function AuroraReconDrone({
  paused = false,
}: {
  paused?: boolean;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isTabActive, setIsTabActive] = useState(
    () => typeof document === 'undefined' || !document.hidden
  );
  const [isOnScreen, setIsOnScreen] = useState(true);
  const [isPhone, setIsPhone] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [targetDpr, setTargetDpr] = useState(() =>
    typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1
  );

  useEffect(() => {
    const onVisChange = () => setIsTabActive(!document.hidden);
    const onResize = () => {
      setIsPhone(window.innerWidth < 768);
      setTargetDpr(Math.min(window.devicePixelRatio || 1, 1.5));
    };

    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || paused) {
      setIsOnScreen(!paused);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setIsOnScreen(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [paused]);

  const isPaused = paused || !isTabActive || !isOnScreen;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[15] h-full w-full ${
        paused ? 'hidden' : ''
      }`}
    >
      <DroneErrorBoundary>
        <Canvas
          shadows={false}
          frameloop={isPaused ? 'never' : isPhone ? 'demand' : 'always'}
          dpr={isSoftwareGl ? 1 : targetDpr}
          camera={{ position: [0, 0.2, 5.2], fov: 44, near: 0.1, far: 40 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            gl.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
          }}
          style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
        >
          <PhoneFpsDriver isPhone={isPhone} paused={isPaused} />
          <ambientLight intensity={0.62} color="#18120B" />
          <hemisphereLight args={['#F4E9D2', '#000000', 1.2]} />
          <directionalLight position={[4, 6, 5]} intensity={2.6} color="#F4E9D2" />
          {/* Brighter Warm Gold Rim Lights */}
          <directionalLight position={[-5, 2.5, 3]} intensity={2.25} color="#E6C36A" />
          <directionalLight position={[-3.5, 3.5, -4]} intensity={2.65} color="#E8C66E" />
          <QuadcopterModel
            reducedMotion={prefersReducedMotion}
            isPhone={isPhone}
            paused={isPaused}
          />
        </Canvas>
      </DroneErrorBoundary>
    </div>
  );
});
