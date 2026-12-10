import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';
import type { Committee } from '../../data/committees';
import { useIsTouchDevice } from '../../hooks/useIsMobileViewport';

export interface HeroCommitteeAnchor {
  id: Committee['id'];
  label: string;
  color: string;
  /** Normalized XY cluster center in ~[-1, 1] brain mass coordinates */
  clusterNorm: { x: number; y: number };
  desktop: { xPct: number; yPct: number };
  mobile: { xPct: number; yPct: number };
}

/**
 * Six closely packed committee clusters hugging the luminous central core,
 * connected tightly to each other and the center starburst.
 */
export const HERO_COMMITTEE_ANCHORS: readonly HeroCommitteeAnchor[] = [
  {
    id: 'UNCSW',
    label: 'UNCSW',
    color: '#D87D90', // Brighter readable rose copper (#B76E79 family)
    clusterNorm: { x: -0.44, y: 0.42 },
    desktop: { xPct: 30, yPct: 26 },
    mobile: { xPct: 24, yPct: 21 },
  },
  {
    id: 'UNEP',
    label: 'UNEP',
    color: '#8FA68A', // Sage
    clusterNorm: { x: 0.04, y: 0.56 },
    desktop: { xPct: 52, yPct: 19 },
    mobile: { xPct: 51, yPct: 14 },
  },
  {
    id: 'AIPPM',
    label: 'AIPPM',
    color: '#D99A3D', // Amber
    clusterNorm: { x: 0.46, y: 0.38 },
    desktop: { xPct: 72, yPct: 28 },
    mobile: { xPct: 77, yPct: 22 },
  },
  {
    id: 'IPL',
    label: 'IPL',
    color: '#D9703A', // Ember
    clusterNorm: { x: -0.48, y: -0.36 },
    desktop: { xPct: 27, yPct: 68 },
    mobile: { xPct: 24, yPct: 71 },
  },
  {
    id: 'CBI',
    label: 'CBI',
    color: '#6FB3B8', // Ice teal
    clusterNorm: { x: 0.02, y: -0.58 },
    desktop: { xPct: 51, yPct: 79 },
    mobile: { xPct: 50, yPct: 81 },
  },
  {
    id: 'IPC',
    label: 'IPC',
    color: '#A57EA6', // Luminous plum (#8E6A8F family)
    clusterNorm: { x: 0.48, y: -0.38 },
    desktop: { xPct: 73, yPct: 69 },
    mobile: { xPct: 76, yPct: 71 },
  },
];

// Toned palette: ~70% gold & warm brown shades, ~30% split across copper, teal & plum at lower opacity
const PALETTE = {
  gold: new THREE.Color('#E0B04A'),
  goldWarm: new THREE.Color('#C9983A'),
  goldSoft: new THREE.Color('#F5E2B8'),
  warmBrown: new THREE.Color('#8B5A2B'),
  deepBronze: new THREE.Color('#5E3A1A'),
  copper: new THREE.Color('#B76E79'),
  teal: new THREE.Color('#6FB3B8'),
  plum: new THREE.Color('#8E6A8F'),
};

const GOLD_BROWN_SHADES: readonly THREE.Color[] = [
  PALETTE.gold,
  PALETTE.goldWarm,
  PALETTE.warmBrown,
  PALETTE.deepBronze,
  PALETTE.goldSoft,
];

// Even split across copper, teal, and plum for the 30% secondary accent nodes
const ACCENT_TRIO: readonly THREE.Color[] = [
  PALETTE.copper,
  PALETTE.teal,
  PALETTE.plum,
];

// Affinity mapping so cluster lobes still carry subtle thematic tinting across the 3 secondary colors
const CLUSTER_ACCENT_COLOR: readonly THREE.Color[] = [
  PALETTE.copper, // 0 UNCSW
  PALETTE.teal,   // 1 UNEP
  PALETTE.plum,   // 2 AIPPM
  PALETTE.copper, // 3 IPL
  PALETTE.teal,   // 4 CBI
  PALETTE.plum,   // 5 IPC
];

interface ConstellationOfVoicesProps {
  paused?: boolean;
  heroRef?: React.RefObject<HTMLElement | null>;
  hoveredCommitteeId?: Committee['id'] | null;
  baseOpacity?: number;
  disablePointerEffects?: boolean;
  fadeOnScroll?: boolean;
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

const CORE_STARBURST_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CORE_STARBURST_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uReducedMotion;
  uniform float uScrollFade;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float ang = atan(p.y, p.x);
    float pulse = 1.0 + 0.05 * sin(uTime * mix(1.4, 0.7, uReducedMotion));

    // Toned ~25% softer warm-gold starburst + gentle center dim behind title text
    float centerTitleCalm = mix(0.64, 1.0, smoothstep(0.06, 0.36, r));
    float coreWhite = exp(-r * r * 26.0) * 0.82 * centerTitleCalm;
    float innerGold = exp(-r * r * 7.8) * 0.62 * pulse * mix(0.76, 1.0, smoothstep(0.08, 0.42, r));
    float outerNebula = pow(max(0.0, 1.0 - r), 2.7) * 0.31;

    float ray4 = pow(abs(cos(ang * 2.0 + 0.12)), 26.0) * exp(-r * 3.1) * 0.40;
    float rayFine = pow(abs(sin(ang * 7.0 - uTime * 0.08 * mix(1.0, 0.2, uReducedMotion))), 36.0) * exp(-r * 2.8) * 0.20;

    vec3 cWhite = vec3(1.0, 0.98, 0.92);
    vec3 cGold = vec3(0.878, 0.690, 0.290);    // #E0B04A
    vec3 cBronze = vec3(0.545, 0.353, 0.169);  // warm bronze-brown

    vec3 col = cBronze * outerNebula + cGold * (innerGold + ray4 * 0.82 + rayFine) + cWhite * (coreWhite + ray4 * 0.38);
    float alpha = clamp(coreWhite + innerGold + outerNebula + ray4 + rayFine, 0.0, 0.78) * uScrollFade;
    gl_FragColor = vec4(col * uScrollFade, alpha);
  }
`;

const POINTS_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  attribute vec4 aSeed;
  attribute float aSector;

  uniform float uTime;
  uniform float uReducedMotion;
  uniform float uPixelRatio;
  uniform float uBaseSize;
  uniform float uScrollFade;
  uniform vec2 uMassScale;
  uniform vec2 uTextCenter;
  uniform vec2 uTextRadius;
  uniform vec2 uPointerWorld;
  uniform float uPointerStrength;
  uniform float uPullRadius;
  uniform float uHoveredSector;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vHot;

  void main() {
    // Cluster & stream coordinates scale cleanly to current viewport aspect
    vec3 pos = vec3(position.x * uMassScale.x, position.y * uMassScale.y + uTextCenter.y, position.z);

    // Subtle slow neural idle drift (reduced under prefers-reduced-motion)
    float driftScale = mix(1.0, 0.14, uReducedMotion);
    float isStream = (aSector > 5.5 && aSector < 6.5) ? 1.0 : 0.0;
    float sp = aSeed.y;
    pos.x += cos(uTime * 0.36 * sp + aSeed.x) * mix(0.065, 0.032, isStream) * driftScale;
    pos.y += sin(uTime * 0.30 * sp + aSeed.x * 1.31) * mix(0.065, 0.032, isStream) * driftScale;

    // Synaptic pulse wave propagating along lobes & beaded orbital arcs
    float distCore = length((pos.xy - uTextCenter) / max(uMassScale, vec2(0.5)));
    float waveRad = 0.5 + 0.5 * sin(uTime * 2.1 - distCore * 4.5 + aSeed.x * 0.3);
    float streamFlow = 0.5 + 0.5 * sin(uTime * 2.8 - aSeed.x * 3.5);
    float synapticPulse = mix(pow(waveRad, 2.2), pow(streamFlow, 2.6), isStream);

    // Cursor / touch gravitational pull + propagating ring pulse
    vec2 toPtr = uPointerWorld - pos.xy;
    float dPtr = length(toPtr);
    float prox = smoothstep(uPullRadius, 0.0, dPtr) * uPointerStrength;
    float ptrPulse = exp(-pow(dPtr - fract(uTime * 1.05) * 3.9, 2.0) * 3.2) * uPointerStrength * 0.72;
    if (dPtr > 0.001) {
      pos.xy += (toPtr / dPtr) * (prox * mix(0.42, 0.1, uReducedMotion));
    }

    float sectorMatch = (uHoveredSector >= 0.0 && abs(aSector - uHoveredSector) < 0.3) ? 1.0 : 0.0;

    // Stronger dimming behind central title and Delegate Registration button so text stays the focus
    float textDist = length((pos.xy - uTextCenter) / max(uTextRadius, vec2(0.3)));
    float textDim = mix(0.11, 1.0, smoothstep(0.42, 1.24, textDist));

    float twinkleTempo = mix(1.0, 0.68, uReducedMotion);
    float twinkle = 0.6 + 0.4 * sin(uTime * (1.3 + aSeed.y) * twinkleTempo + aSeed.x);

    float boost = clamp(prox + ptrPulse + sectorMatch * 0.85, 0.0, 1.25);
    vColor = aColor;
    vHot = clamp(synapticPulse * 0.36 + boost * 0.7, 0.0, 1.0);
    vAlpha = (0.30 + 0.24 * twinkle + 0.28 * synapticPulse + boost * 0.42) * aSeed.w * textDim * uScrollFade;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float sizeScale = aSeed.z * (0.85 + 0.24 * twinkle + 0.36 * synapticPulse + boost * 0.62);
    float pSize = uBaseSize * sizeScale * uPixelRatio * (12.0 / max(4.2, -mvPos.z));
    gl_PointSize = clamp(pSize, 1.5, 20.0);
  }
`;

const POINTS_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vHot;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r = length(uv) * 2.0;
    if (r > 1.0) discard;

    float core = exp(-r * r * 8.2);
    float halo = pow(max(0.0, 1.0 - r), 2.3) * 0.40;
    float shape = clamp(core + halo, 0.0, 1.0);

    vec3 whiteSpark = vec3(1.0, 0.96, 0.86);
    vec3 col = mix(vColor, whiteSpark, clamp(core * 0.34 + vHot * 0.42, 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(shape * vAlpha, 0.0, 0.76));
  }
`;

const LINES_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  attribute vec4 aSeed;
  attribute float aSector;

  uniform float uTime;
  uniform float uReducedMotion;
  uniform float uScrollFade;
  uniform vec2 uMassScale;
  uniform vec2 uTextCenter;
  uniform vec2 uTextRadius;
  uniform vec2 uPointerWorld;
  uniform float uPointerStrength;
  uniform float uPullRadius;
  uniform float uHoveredSector;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vPulse;

  void main() {
    vec3 pos = vec3(position.x * uMassScale.x, position.y * uMassScale.y + uTextCenter.y, position.z);

    float driftScale = mix(1.0, 0.14, uReducedMotion);
    float sp = aSeed.y;
    pos.x += cos(uTime * 0.36 * sp + aSeed.x) * 0.065 * driftScale;
    pos.y += sin(uTime * 0.30 * sp + aSeed.x * 1.31) * 0.065 * driftScale;

    // Travelling synaptic pulse waves along cluster webs, inter-committee bridges, and radial rays
    float distCore = length((pos.xy - uTextCenter) / max(uMassScale, vec2(0.5)));
    float waveOut = 0.5 + 0.5 * sin(uTime * 2.5 - distCore * 5.6 + aSeed.x * 0.4);
    float waveCross = 0.5 + 0.5 * cos(uTime * 1.65 + pos.x * 1.4 - pos.y * 1.2);
    float wavePulse = pow(waveOut * 0.65 + waveCross * 0.35, 3.0);

    vec2 toPtr = uPointerWorld - pos.xy;
    float dPtr = length(toPtr);
    float prox = smoothstep(uPullRadius, 0.0, dPtr) * uPointerStrength;
    float ptrRing = exp(-pow(dPtr - fract(uTime * 1.05) * 3.9, 2.0) * 3.0) * uPointerStrength * 0.9;
    if (dPtr > 0.001) {
      pos.xy += (toPtr / dPtr) * (prox * mix(0.42, 0.1, uReducedMotion));
    }

    float sectorMatch = (uHoveredSector >= 0.0 && abs(aSector - uHoveredSector) < 0.3) ? 1.0 : 0.0;

    // Stronger edge dimming behind central title & button
    float textDist = length((pos.xy - uTextCenter) / max(uTextRadius, vec2(0.3)));
    float textDim = mix(0.09, 1.0, smoothstep(0.45, 1.28, textDist));

    float totalPulse = clamp(wavePulse + ptrRing + prox * 0.72 + sectorMatch * 0.85, 0.0, 1.25);
    vColor = aColor;
    vPulse = clamp(totalPulse, 0.0, 1.0);
    // ~25% toned down edge intensity with smooth scroll fade
    vAlpha = (0.125 + totalPulse * 0.31) * aSeed.w * textDim * uScrollFade;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const LINES_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vPulse;

  void main() {
    if (vAlpha < 0.01) discard;
    vec3 goldWhite = vec3(1.0, 0.93, 0.75);
    vec3 col = mix(vColor, goldWhite, vPulse * 0.48);
    gl_FragColor = vec4(col, clamp(vAlpha, 0.0, 0.58));
  }
`;

interface NeuralNetworkAssets {
  pointsGeo: THREE.BufferGeometry;
  linesGeo: THREE.BufferGeometry;
  maxPoints: number;
  minPoints: number;
  edgeCountForLimit: (limit: number) => number;
}

function buildNeuralNetworkAssets(isMobile: boolean): NeuralNetworkAssets {
  // ~40% fewer points than previous 7000 / 3000 counts
  const maxPoints = isMobile ? 1800 : 4200;
  const minPoints = isMobile ? 540 : 1080;

  const posArr = new Float32Array(maxPoints * 3);
  const colArr = new Float32Array(maxPoints * 3);
  const seedArr = new Float32Array(maxPoints * 4);
  const sectorArr = new Float32Array(maxPoints);

  const tmpCol = new THREE.Color();

  // Proportional budgets inside the single points buffer (uniformly interleaved per index mod 25):
  // - 6 close committee spiky webs (c = 0..5, ~64% of points)
  // - Central starburst & radial ray endpoints (sector = 7, ~18% of points)
  // - Sweeping beaded Bezier orbital streams across frame (sector = 6, ~10% of points)
  // - Ambient stars filling peripheral deep space (sector = 8, ~8% of points)
  const slotTypes = [
    0, 1, 2, 7, 3, 4, 5, 6, 0, 1,
    2, 3, 7, 4, 5, 8, 0, 1, 2, 7,
    3, 4, 5, 6, 8,
  ] as const;

  const clusterIndices: number[][] = [[], [], [], [], [], []];
  const coreIndices: number[] = [];
  const rayTipIndices: number[] = [];

  // Sweeping Bezier stream curves: ~70% gold/warm-brown, ~30% muted copper/teal/plum
  const streamCurves: Array<{
    p0: [number, number];
    p1: [number, number];
    p2: [number, number];
    colA: THREE.Color;
    colB: THREE.Color;
    isAccent: boolean;
  }> = [
    {
      p0: [-1.45, -0.58],
      p1: [0.05, -0.18],
      p2: [1.45, -0.44],
      colA: PALETTE.gold,
      colB: PALETTE.warmBrown,
      isAccent: false,
    },
    {
      p0: [-1.42, 0.08],
      p1: [-0.08, -0.02],
      p2: [1.45, 0.16],
      colA: PALETTE.goldWarm,
      colB: PALETTE.deepBronze,
      isAccent: false,
    },
    {
      p0: [-1.38, 0.56],
      p1: [0.06, 0.18],
      p2: [1.4, -0.22],
      colA: PALETTE.copper,
      colB: PALETTE.plum,
      isAccent: true,
    },
    {
      p0: [-0.92, -1.05],
      p1: [-0.06, 0.04],
      p2: [1.18, 0.88],
      colA: PALETTE.goldSoft,
      colB: PALETTE.warmBrown,
      isAccent: false,
    },
    {
      p0: [1.22, -0.96],
      p1: [0.08, -0.05],
      p2: [-1.12, 0.96],
      colA: PALETTE.teal,
      colB: PALETTE.copper,
      isAccent: true,
    },
  ];

  // Track evenly spaced t per curve
  const streamCursor = [0, 0, 0, 0, 0];
  const approxStreamCount = Math.floor((maxPoints * 2) / 25);
  const perCurveCount = Math.max(10, Math.floor(approxStreamCount / streamCurves.length));

  for (let i = 0; i < maxPoints; i++) {
    const i3 = i * 3;
    const i4 = i * 4;
    const kind = slotTypes[i % slotTypes.length];

    if (kind <= 5) {
      // One of 6 close interconnected committee network clusters
      const c = kind;
      clusterIndices[c].push(i);
      const center = HERO_COMMITTEE_ANCHORS[c].clusterNorm;

      // Spiky polygonal cluster shape (reaches inward toward core AND slightly outward, interlocking neighbors)
      const angle = Math.random() * Math.PI * 2;
      const spikeLobe = 0.72 + 0.42 * Math.pow(Math.abs(Math.cos(angle * 3.0 + c)), 0.7);
      const rad = (0.08 + Math.pow(Math.random(), 0.65) * 0.48) * spikeLobe;

      const x = center.x + Math.cos(angle) * rad * 1.12;
      const y = center.y + Math.sin(angle) * rad * 0.96;
      const z = (Math.random() - 0.5) * 0.75;

      posArr[i3] = x;
      posArr[i3 + 1] = y;
      posArr[i3 + 2] = z;

      // ~70% global gold & warm-brown shades / ~30% global muted copper, teal, or plum at lower opacity
      const distFromCore = Math.hypot(x, y);
      const useSecondaryAccent = Math.random() < 0.36;
      if (useSecondaryAccent) {
        // Split evenly across copper, teal, plum while preserving cluster affinity
        const accentColor =
          Math.random() < 0.65 ? CLUSTER_ACCENT_COLOR[c] : ACCENT_TRIO[i % ACCENT_TRIO.length];
        tmpCol.copy(accentColor).lerp(PALETTE.warmBrown, 0.14);
        seedArr[i4 + 3] = 0.36 + Math.random() * 0.18;
      } else {
        const shadeA = GOLD_BROWN_SHADES[i % GOLD_BROWN_SHADES.length];
        const shadeB = GOLD_BROWN_SHADES[(i + 2) % GOLD_BROWN_SHADES.length];
        const coreWarmth = Math.max(0, Math.min(1, 1.0 - distFromCore / 0.5));
        tmpCol.copy(shadeA).lerp(shadeB, Math.random() * 0.6).lerp(PALETTE.gold, coreWarmth * 0.55);
        seedArr[i4 + 3] = 0.72 + Math.random() * 0.22;
      }

      colArr[i3] = tmpCol.r;
      colArr[i3 + 1] = tmpCol.g;
      colArr[i3 + 2] = tmpCol.b;
      sectorArr[i] = c;

      seedArr[i4] = Math.random() * Math.PI * 2;
      seedArr[i4 + 1] = 0.75 + Math.random() * 0.7;
      const isHotVertex = !useSecondaryAccent && Math.random() < 0.08;
      seedArr[i4 + 2] = isHotVertex ? 1.42 + Math.random() * 0.38 : 0.68 + Math.random() * 0.55;
    } else if (kind === 7) {
      // Glowing Gold / Warm-Bronze Core + Long Radial Starburst Ray Endpoints (100% gold/warm-brown family)
      const isOuterRayTip = coreIndices.length % 5 === 0;
      const angle = Math.random() * Math.PI * 2;

      if (isOuterRayTip) {
        rayTipIndices.push(i);
        const rayR = 0.78 + Math.random() * 0.78;
        posArr[i3] = Math.cos(angle) * rayR * 1.18;
        posArr[i3 + 1] = Math.sin(angle) * rayR * 0.94;
        posArr[i3 + 2] = (Math.random() - 0.5) * 0.6;
        tmpCol.copy(Math.random() < 0.6 ? PALETTE.goldWarm : PALETTE.warmBrown);
        seedArr[i4 + 2] = 0.8 + Math.random() * 0.36;
        seedArr[i4 + 3] = 0.64;
      } else {
        coreIndices.push(i);
        const rCore = Math.pow(Math.random(), 0.78) * 0.34;
        posArr[i3] = Math.cos(angle) * rCore * 1.15;
        posArr[i3 + 1] = Math.sin(angle) * rCore * 0.92;
        posArr[i3 + 2] = (Math.random() - 0.5) * 0.5;
        tmpCol
          .copy(Math.random() < 0.3 ? PALETTE.warmBrown : PALETTE.gold)
          .lerp(PALETTE.goldSoft, Math.random() * 0.45);
        seedArr[i4 + 2] = 0.92 + Math.random() * 0.72;
        seedArr[i4 + 3] = 0.84;
      }

      colArr[i3] = tmpCol.r;
      colArr[i3 + 1] = tmpCol.g;
      colArr[i3 + 2] = tmpCol.b;
      sectorArr[i] = 7;

      seedArr[i4] = Math.random() * Math.PI * 2;
      seedArr[i4 + 1] = 0.7 + Math.random() * 0.7;
    } else if (kind === 6) {
      // Sweeping beaded orbital arc streams (mostly gold/warm-brown with muted copper/teal/plum accents)
      const curveIdx = i % streamCurves.length;
      const stepIdx = streamCursor[curveIdx]++;
      const t = ((stepIdx % perCurveCount) + Math.random() * 0.25) / perCurveCount;
      const omt = 1 - t;
      const curve = streamCurves[curveIdx];

      const x = omt * omt * curve.p0[0] + 2 * omt * t * curve.p1[0] + t * t * curve.p2[0];
      const y = omt * omt * curve.p0[1] + 2 * omt * t * curve.p1[1] + t * t * curve.p2[1];
      posArr[i3] = x;
      posArr[i3 + 1] = y;
      posArr[i3 + 2] = -0.15 + Math.sin(t * Math.PI) * 0.25;

      tmpCol.copy(curve.colA).lerp(curve.colB, t);
      colArr[i3] = tmpCol.r;
      colArr[i3 + 1] = tmpCol.g;
      colArr[i3 + 2] = tmpCol.b;
      sectorArr[i] = 6;

      seedArr[i4] = t * Math.PI * 2;
      seedArr[i4 + 1] = 0.95;
      seedArr[i4 + 2] = 1.05 + Math.random() * 0.3;
      seedArr[i4 + 3] = curve.isAccent ? 0.44 : 0.78;
    } else {
      // Ambient stars: 70% gold/warm-brown, 30% lower-opacity copper/teal/plum
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.75 + Math.random() * 0.85;
      posArr[i3] = Math.cos(ang) * rad * 1.25;
      posArr[i3 + 1] = Math.sin(ang) * rad * 1.05;
      posArr[i3 + 2] = -0.8 - Math.random() * 1.4;

      const isAccentStar = Math.random() < 0.35;
      if (isAccentStar) {
        tmpCol.copy(ACCENT_TRIO[i % ACCENT_TRIO.length]);
        seedArr[i4 + 3] = 0.36;
      } else {
        tmpCol.copy(GOLD_BROWN_SHADES[i % GOLD_BROWN_SHADES.length]);
        seedArr[i4 + 3] = 0.62;
      }
      colArr[i3] = tmpCol.r;
      colArr[i3 + 1] = tmpCol.g;
      colArr[i3 + 2] = tmpCol.b;
      sectorArr[i] = 8;

      seedArr[i4] = Math.random() * Math.PI * 2;
      seedArr[i4 + 1] = 0.65 + Math.random() * 0.85;
      seedArr[i4 + 2] = 0.6 + Math.random() * 0.48;
    }
  }

  // Static k-nearest-neighbor edges (k = 3) across cluster + core nodes via fast spatial hash grid
  const kNeighbors = 3;
  const cellSize = isMobile ? 0.16 : 0.13;
  const grid = new Map<string, number[]>();

  // Index cluster + core nodes cleanly for crisp spiky polygonal filament webs
  for (let i = 0; i < maxPoints; i++) {
    const sec = Math.round(sectorArr[i]);
    if (sec === 6 || sec === 8) continue; // Keep beaded orbital streams & background stars clean dots
    const i3 = i * 3;
    const cx = Math.floor(posArr[i3] / cellSize);
    const cy = Math.floor(posArr[i3 + 1] / cellSize);
    const cz = Math.floor(posArr[i3 + 2] / cellSize);
    const key = `${cx},${cy},${cz}`;
    let list = grid.get(key);
    if (!list) {
      list = [];
      grid.set(key, list);
    }
    list.push(i);
  }

  interface EdgePair {
    a: number;
    b: number;
    maxIdx: number;
  }

  const edgePairs: EdgePair[] = [];
  const seenEdge = new Set<number>();

  const pushEdge = (u: number, v: number) => {
    if (u === v) return;
    const lo = u < v ? u : v;
    const hi = u < v ? v : u;
    const key = lo * maxPoints + hi;
    if (seenEdge.has(key)) return;
    seenEdge.add(key);
    edgePairs.push({ a: lo, b: hi, maxIdx: hi });
  };

  for (let i = 0; i < maxPoints; i++) {
    const sec = Math.round(sectorArr[i]);
    if (sec === 6 || sec === 8) continue;

    const i3 = i * 3;
    const px = posArr[i3];
    const py = posArr[i3 + 1];
    const pz = posArr[i3 + 2];
    const cx = Math.floor(px / cellSize);
    const cy = Math.floor(py / cellSize);
    const cz = Math.floor(pz / cellSize);

    const best: Array<{ idx: number; d2: number }> = [];

    const scanCells = (radCells: number) => {
      for (let dx = -radCells; dx <= radCells; dx++) {
        for (let dy = -radCells; dy <= radCells; dy++) {
          for (let dz = -radCells; dz <= radCells; dz++) {
            if (radCells === 2 && Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && Math.abs(dz) <= 1) {
              continue;
            }
            const bucket = grid.get(`${cx + dx},${cy + dy},${cz + dz}`);
            if (!bucket) continue;
            for (let m = 0; m < bucket.length; m++) {
              const j = bucket[m];
              if (j === i) continue;
              const j3 = j * 3;
              const vx = posArr[j3] - px;
              const vy = posArr[j3 + 1] - py;
              const vz = posArr[j3 + 2] - pz;
              const d2 = vx * vx + vy * vy + vz * vz;
              if (best.length < kNeighbors) {
                best.push({ idx: j, d2 });
                if (best.length === kNeighbors) best.sort((p, q) => p.d2 - q.d2);
              } else if (d2 < best[kNeighbors - 1].d2) {
                best[kNeighbors - 1] = { idx: j, d2 };
                best.sort((p, q) => p.d2 - q.d2);
              }
            }
          }
        }
      }
    };

    scanCells(1);
    if (best.length < kNeighbors) {
      scanCells(2);
    }

    for (let k = 0; k < best.length; k++) {
      pushEdge(i, best[k].idx);
    }
  }

  // Long radial starburst rays shooting cleanly from central core outward past clusters
  if (coreIndices.length > 0) {
    for (let r = 0; r < rayTipIndices.length; r++) {
      const tip = rayTipIndices[r];
      const coreNode = coreIndices[r % Math.min(coreIndices.length, 40)];
      pushEdge(coreNode, tip);
    }
  }

  // Committee-to-committee network & committee-to-core synaptic bridges (~40% fewer bridge strands)
  for (let c = 0; c < 6; c++) {
    const nodesA = clusterIndices[c];
    if (!nodesA.length) continue;

    // 1. Crisp lines linking each committee cluster directly into the glowing Core
    for (let s = 0; s < 3; s++) {
      const ca = nodesA[(s * 7) % Math.min(nodesA.length, 80)];
      const coreAnchor = coreIndices[(c * 5 + s) % coreIndices.length];
      if (ca !== undefined && coreAnchor !== undefined) {
        pushEdge(ca, coreAnchor);
      }
    }

    // 2. Adjacent + cross-core links connecting all 6 committees into one tight unified network
    for (const step of [1, 2, 3]) {
      const cNext = (c + step) % 6;
      const nodesB = clusterIndices[cNext];
      if (!nodesB.length) continue;
      const strands = step === 1 ? 3 : 1;
      for (let s = 0; s < strands; s++) {
        const a = nodesA[(s * 11 + step) % Math.min(nodesA.length, 90)];
        const b = nodesB[(s * 13 + c) % Math.min(nodesB.length, 90)];
        pushEdge(a, b);
      }
    }
  }

  // Sort edges ascending by maxIdx so adaptive FPS setDrawRange drops edges cleanly with 0 orphans
  edgePairs.sort((u, v) => u.maxIdx - v.maxIdx);

  const indexArr = new Uint16Array(edgePairs.length * 2);
  for (let e = 0; e < edgePairs.length; e++) {
    indexArr[e * 2] = edgePairs[e].a;
    indexArr[e * 2 + 1] = edgePairs[e].b;
  }

  const posAttr = new THREE.BufferAttribute(posArr, 3);
  const colAttr = new THREE.BufferAttribute(colArr, 3);
  const seedAttr = new THREE.BufferAttribute(seedArr, 4);
  const secAttr = new THREE.BufferAttribute(sectorArr, 1);

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute('position', posAttr);
  pointsGeo.setAttribute('aColor', colAttr);
  pointsGeo.setAttribute('aSeed', seedAttr);
  pointsGeo.setAttribute('aSector', secAttr);
  pointsGeo.setDrawRange(0, maxPoints);

  const linesGeo = new THREE.BufferGeometry();
  linesGeo.setAttribute('position', posAttr);
  linesGeo.setAttribute('aColor', colAttr);
  linesGeo.setAttribute('aSeed', seedAttr);
  linesGeo.setAttribute('aSector', secAttr);
  linesGeo.setIndex(new THREE.BufferAttribute(indexArr, 1));
  linesGeo.setDrawRange(0, indexArr.length);

  const edgeCountForLimit = (limit: number) => {
    let lo = 0;
    let hi = edgePairs.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (edgePairs[mid].maxIdx < limit) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  return { pointsGeo, linesGeo, maxPoints, minPoints, edgeCountForLimit };
}

export const ConstellationOfVoices = React.memo(function ConstellationOfVoices({
  paused = false,
  heroRef,
  hoveredCommitteeId = null,
  baseOpacity = 0.35,
  disablePointerEffects = false,
  fadeOnScroll = true,
}: ConstellationOfVoicesProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isMobile = useIsTouchDevice();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isTabActive, setIsTabActive] = useState(
    () => typeof document === 'undefined' || !document.hidden
  );
  const [isOnScreen, setIsOnScreen] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  const reducedMotionRef = useRef(prefersReducedMotion);
  reducedMotionRef.current = prefersReducedMotion;

  const baseOpacityRef = useRef(baseOpacity);
  baseOpacityRef.current = baseOpacity;

  const fadeOnScrollRef = useRef(fadeOnScroll);
  fadeOnScrollRef.current = fadeOnScroll;

  const hoveredSectorIdx = hoveredCommitteeId
    ? HERO_COMMITTEE_ANCHORS.findIndex((c) => c.id === hoveredCommitteeId)
    : -1;
  const hoveredSectorRef = useRef(hoveredSectorIdx);
  hoveredSectorRef.current = hoveredSectorIdx;

  useEffect(() => {
    const onVisChange = () => setIsTabActive(!document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  // Pause rendering immediately once hero section is fully off screen
  useEffect(() => {
    if (paused) return;
    const el = heroRef?.current || containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsOnScreen(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsOnScreen(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '0px', threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [paused, heroRef]);

  const shouldRender = !paused && isTabActive && isOnScreen && !contextLost;
  const isRunningRef = useRef(shouldRender);
  isRunningRef.current = shouldRender;

  const loopControlRef = useRef<{ resume: () => void } | null>(null);
  useEffect(() => {
    if (shouldRender) loopControlRef.current?.resume();
  }, [shouldRender]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || paused) return;

    const isSoftware = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isMobile && !isSoftware,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const dpr = isSoftware ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camZ = 12;
    const fovDeg = 46;
    const camera = new THREE.PerspectiveCamera(fovDeg, 1, 0.1, 60);
    camera.position.set(0, 0, camZ);

    const assets = buildNeuralNetworkAssets(isMobile);

    const bloomGeo = new THREE.PlaneGeometry(1, 1);
    const bloomUniforms = {
      uTime: { value: 0 },
      uReducedMotion: { value: reducedMotionRef.current ? 1.0 : 0.0 },
      uScrollFade: { value: baseOpacityRef.current },
    };
    const bloomMat = new THREE.ShaderMaterial({
      uniforms: bloomUniforms,
      vertexShader: CORE_STARBURST_VERTEX_SHADER,
      fragmentShader: CORE_STARBURST_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bloomMesh = new THREE.Mesh(bloomGeo, bloomMat);
    scene.add(bloomMesh);

    const massScaleVec = new THREE.Vector2(4.4, 3.2);
    const textCenterVec = new THREE.Vector2(0, 0.08);
    const textRadiusVec = new THREE.Vector2(2.4, 1.38);
    const pointerWorldVec = new THREE.Vector2(0, 0);

    const sharedUniforms = {
      uTime: { value: 0 },
      uReducedMotion: { value: reducedMotionRef.current ? 1.0 : 0.0 },
      uPixelRatio: { value: dpr },
      uBaseSize: { value: isMobile ? 7.6 : 8.4 },
      uScrollFade: { value: baseOpacityRef.current },
      uMassScale: { value: massScaleVec },
      uTextCenter: { value: textCenterVec },
      uTextRadius: { value: textRadiusVec },
      uPointerWorld: { value: pointerWorldVec },
      uPointerStrength: { value: 0 },
      uPullRadius: { value: isMobile ? 2.15 : 2.95 },
      uHoveredSector: { value: hoveredSectorRef.current },
    };

    const linesMat = new THREE.ShaderMaterial({
      uniforms: sharedUniforms,
      vertexShader: LINES_VERTEX_SHADER,
      fragmentShader: LINES_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const pointsMat = new THREE.ShaderMaterial({
      uniforms: sharedUniforms,
      vertexShader: POINTS_VERTEX_SHADER,
      fragmentShader: POINTS_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const linesMesh = new THREE.LineSegments(assets.linesGeo, linesMat);
    const pointsMesh = new THREE.Points(assets.pointsGeo, pointsMat);
    linesMesh.frustumCulled = false;
    pointsMesh.frustumCulled = false;
    scene.add(linesMesh);
    scene.add(pointsMesh);

    if (!isSoftware) {
      renderer.compile(scene, camera);
    }

    let worldHalfW = 6;
    let worldHalfH = 5;
    let scrollFadeTarget = baseOpacityRef.current;

    const updateScrollFadeTarget = () => {
      if (!fadeOnScrollRef.current) {
        scrollFadeTarget = baseOpacityRef.current;
        return;
      }
      const targetEl = heroRef?.current || container;
      const rect = targetEl.getBoundingClientRect();
      const h = Math.max(1, rect.height);
      const rawProgress = Math.min(1, Math.max(0, -rect.top / h));
      const t = rawProgress <= 0.05 ? 0 : rawProgress >= 0.82 ? 1 : (rawProgress - 0.05) / 0.77;
      const smooth = t * t * (3 - 2 * t);
      scrollFadeTarget = baseOpacityRef.current * (1.0 - smooth);
    };

    const syncLayout = () => {
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      const aspect = w / h;
      const phoneLayout = w < 768;

      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      worldHalfH = Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2) * camZ;
      worldHalfW = worldHalfH * aspect;

      // Close, expansive cluster mass matching percentage anchor ring (~±0.48 norm)
      const massRx = phoneLayout
        ? Math.min(worldHalfW * 1.08, 3.25)
        : Math.min(worldHalfW * 0.92, 7.6);
      const massRy = phoneLayout
        ? Math.min(worldHalfH * 0.84, 4.1)
        : Math.min(worldHalfH * 0.9, 4.65);
      massScaleVec.set(massRx, massRy);

      const centerY = phoneLayout ? worldHalfH * 0.06 : worldHalfH * 0.02;
      textCenterVec.set(0, centerY);

      // Wider center dimming behind title, subtitle & Delegate Registration button
      const excludeRx = phoneLayout ? Math.min(worldHalfW * 0.68, 2.15) : Math.min(worldHalfW * 0.35, 2.75);
      const excludeRy = phoneLayout ? 1.48 : 1.42;
      textRadiusVec.set(excludeRx, excludeRy);

      const bloomScale = phoneLayout ? 3.8 : 5.0;
      bloomMesh.position.set(0, centerY, -0.4);
      bloomMesh.scale.set(bloomScale, bloomScale * 0.92, 1);

      updateScrollFadeTarget();
    };

    syncLayout();
    window.addEventListener('scroll', updateScrollFadeTarget, { passive: true });
    window.addEventListener('resize', syncLayout, { passive: true });
    let resizeObs: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(syncLayout);
      resizeObs.observe(container);
    }

    const pointerTarget = { x: 0, y: 0 };
    let pointerActiveTarget = 0;
    let touchTimer = 0;

    const mapClientToWorld = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -(((clientY - rect.top) / rect.height) * 2 - 1);
      pointerTarget.x = ndcX * worldHalfW;
      pointerTarget.y = ndcY * worldHalfH;
      pointerActiveTarget = 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      mapClientToWorld(e.clientX, e.clientY);
      if (e.pointerType === 'touch') {
        window.clearTimeout(touchTimer);
        touchTimer = window.setTimeout(() => {
          pointerActiveTarget = 0;
        }, 700);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      mapClientToWorld(e.clientX, e.clientY);
      if (e.pointerType === 'touch') {
        window.clearTimeout(touchTimer);
        touchTimer = window.setTimeout(() => {
          pointerActiveTarget = 0;
        }, 750);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) mapClientToWorld(t.clientX, t.clientY);
    };

    const onPointerLeave = () => {
      pointerActiveTarget = 0;
    };

    if (!disablePointerEffects) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // Rolling 2-second adaptive quality check: drop 30% of points + edges if avg FPS < 45
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let activePoints = assets.maxPoints;
    let fpsFrames = 0;
    let fpsElapsed = 0;

    const tick = (now: number) => {
      rafId = 0;
      if (!isRunningRef.current) return;

      const rawDt = (now - lastTime) * 0.001;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      const isReduced = reducedMotionRef.current;
      sharedUniforms.uReducedMotion.value = isReduced ? 1.0 : 0.0;
      bloomUniforms.uReducedMotion.value = isReduced ? 1.0 : 0.0;
      sharedUniforms.uHoveredSector.value = hoveredSectorRef.current;

      elapsed += dt;
      sharedUniforms.uTime.value = elapsed;
      bloomUniforms.uTime.value = elapsed;

      if (rawDt > 0 && rawDt < 0.25) {
        fpsFrames += 1;
        fpsElapsed += rawDt;
        if (fpsElapsed >= 2.0) {
          const avgFps = fpsFrames / fpsElapsed;
          fpsFrames = 0;
          fpsElapsed = 0;
          if (avgFps < 45 && activePoints > assets.minPoints) {
            activePoints = Math.max(
              assets.minPoints,
              Math.floor(activePoints * 0.7)
            );
            const validEdges = assets.edgeCountForLimit(activePoints);
            assets.pointsGeo.setDrawRange(0, activePoints);
            assets.linesGeo.setDrawRange(0, validEdges * 2);
          }
        }
      }

      pointerWorldVec.x = THREE.MathUtils.damp(pointerWorldVec.x, pointerTarget.x, 9.5, dt);
      pointerWorldVec.y = THREE.MathUtils.damp(pointerWorldVec.y, pointerTarget.y, 9.5, dt);
      sharedUniforms.uPointerStrength.value = THREE.MathUtils.damp(
        sharedUniforms.uPointerStrength.value,
        pointerActiveTarget,
        7.5,
        dt
      );
      const dampedScrollFade = THREE.MathUtils.damp(
        sharedUniforms.uScrollFade.value,
        scrollFadeTarget,
        10.0,
        dt
      );
      sharedUniforms.uScrollFade.value = dampedScrollFade;
      bloomUniforms.uScrollFade.value = dampedScrollFade;

      renderer.render(scene, camera);
      if (isRunningRef.current) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (rafId || !isRunningRef.current) return;
      updateScrollFadeTarget();
      lastTime = performance.now();
      fpsFrames = 0;
      fpsElapsed = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    loopControlRef.current = { resume: startLoop };
    if (isRunningRef.current) startLoop();

    return () => {
      loopControlRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      window.clearTimeout(touchTimer);
      window.removeEventListener('scroll', updateScrollFadeTarget);
      window.removeEventListener('resize', syncLayout);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      scene.clear();
      bloomGeo.dispose();
      bloomMat.dispose();
      assets.pointsGeo.dispose();
      assets.linesGeo.dispose();
      pointsMat.dispose();
      linesMat.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [isMobile, paused, contextLost, disablePointerEffects]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden will-change-transform"
    />
  );
});

export default ConstellationOfVoices;
