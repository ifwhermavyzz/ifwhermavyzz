import * as THREE from 'three';

export interface IntroUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uPixelRatio: THREE.IUniform<number>;
  uStageGalToEcl: THREE.IUniform<number>;
  uStageEclToGlobe: THREE.IUniform<number>;
  uStageGlobeToBurst: THREE.IUniform<number>;
  uGlobalOpacity: THREE.IUniform<number>;
}

export const INTRO_NEBULA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const INTRO_NEBULA_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPhase;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm3(vec2 p) {
    float val = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      val += amp * noise(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return val;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    uv.x *= aspect;
    float r = length(uv);

    // Swirling volumetric golden-amber cloud field (optimized for laptop fill-rate)
    float swirlAngle = 1.6 / (r + 0.55) + uTime * 0.14;
    float ca = cos(swirlAngle);
    float sa = sin(swirlAngle);
    vec2 suv = mat2(ca, -sa, sa, ca) * uv;

    float n1 = fbm3(suv * 1.15 + vec2(uTime * 0.06, -uTime * 0.04));
    float n2 = noise(uv * 2.05 - vec2(uTime * 0.05, uTime * 0.07) + n1 * 0.85) * 0.65
             + noise(uv * 4.1 + vec2(uTime * 0.04, -uTime * 0.05)) * 0.35;
    float cloud = smoothstep(0.18, 0.88, n1 * 0.58 + n2 * 0.42);

    // Curved horizon glow during late phase
    float radialCore = exp(-r * r * 1.25);
    float ringGlow = exp(-pow(r - 0.72, 2.0) * 8.5) * smoothstep(0.3, 1.4, uPhase) * (1.0 - smoothstep(2.1, 2.9, uPhase));
    float centerShadow = mix(0.28, 1.0, smoothstep(0.16, 0.52, r));

    // Dark obsidian void during eclipse lens phase
    float eclipseVoid = smoothstep(0.85, 1.3, uPhase) * (1.0 - smoothstep(1.9, 2.45, uPhase));
    float voidMask = mix(1.0, centerShadow, eclipseVoid);

    vec3 deepEspresso = vec3(0.025, 0.016, 0.009);
    vec3 bronzeCloud = vec3(0.32, 0.16, 0.055);
    vec3 amberMist = vec3(0.76, 0.46, 0.14);
    vec3 goldHighlight = vec3(1.0, 0.86, 0.54);

    vec3 col = deepEspresso;
    col += bronzeCloud * cloud * (0.48 + radialCore * 0.7);
    col += amberMist * pow(cloud, 1.8) * radialCore * 0.42;
    col += goldHighlight * ringGlow * 0.34;
    col *= voidMask;

    // Gentle vignette toward edges
    col *= smoothstep(2.6, 0.2, r * 0.92);

    float alpha = clamp((cloud * 0.42 + radialCore * 0.28 + ringGlow * 0.38) * uOpacity, 0.0, 0.95);
    gl_FragColor = vec4(col * uOpacity, alpha);
  }
`;

export const INTRO_PARTICLES_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aEclipse;
  attribute vec3 aGlobe;
  attribute vec3 aBurst;
  attribute vec4 aMeta; // x: phase, y: size, z: globeWarmth (0..1), w: globeGroup
  attribute vec2 aEclMeta; // x: eclGroup (0=photon,1=disk,2=arch), y: eclWarmth (0..1)

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uStageGalToEcl;
  uniform float uStageEclToGlobe;
  uniform float uStageGlobeToBurst;
  uniform float uGlobalOpacity;

  varying float vWarmth;
  varying float vAlpha;
  varying float vFlash;

  mat3 rotY(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
  }

  mat3 rotX(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
  }

  mat3 rotZ(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0);
  }

  void main() {
    float seed = aMeta.x;
    float baseSize = aMeta.y;
    float globeWarmth = aMeta.z;
    float grp = aMeta.w;
    float eclGrp = aEclMeta.x;
    float eclWarmth = aEclMeta.y;

    // 1. Stage A: Rotating 3D Logarithmic Spiral Galaxy
    vec3 pGal = position;
    float galRad = length(pGal.xz);
    float galSpin = uTime * (0.48 / (galRad * 0.45 + 0.55));
    pGal = rotX(0.62) * rotY(galSpin) * pGal;

    // 2. Stage B: Gravitational Golden Eclipse / Accretion Disk (Keplerian swirl)
    vec3 pEcl = aEclipse;
    if (eclGrp < 0.5) {
      // Blazing photon ring tightly hugs the event horizon
      pEcl = rotY(uTime * 0.95) * pEcl;
    } else if (eclGrp < 1.5) {
      // Main accretion disk swirls faster near the core, slower at outer rim
      float er = length(pEcl.xz);
      float kepSpin = uTime * (1.85 / (er * 0.55 + 0.42));
      pEcl = rotY(kepSpin) * pEcl;
    } else {
      // Vertical Einstein lensing arches drift slowly over/under the shadow
      pEcl = rotY(uTime * 0.22) * pEcl;
    }
    pEcl = rotZ(-0.22) * rotX(0.24) * pEcl;

    // 3. Stage C: Precision MUN Globe + Counter-Rotating Astrolabe Tick Rings
    vec3 pGlobe = aGlobe;
    if (grp < 0.5) {
      // Inner particle globe spins steadily on its tilted axis
      pGlobe = rotZ(0.22) * rotY(uTime * 0.46) * pGlobe;
    } else if (grp < 1.5) {
      // Outer equatorial chronometer ring & ticks counter-rotate
      pGlobe = rotX(0.18) * rotY(-uTime * 0.36) * pGlobe;
    } else if (grp < 2.5) {
      // Diagonal orbital ring 1
      pGlobe = rotZ(-0.52) * rotY(uTime * 0.58) * pGlobe;
    } else if (grp < 3.5) {
      // Diagonal orbital ring 2
      pGlobe = rotZ(0.46) * rotX(0.12) * rotY(-uTime * 0.64) * pGlobe;
    } else {
      // Crown North Star + ambient stardust
      pGlobe = rotY(uTime * 0.22) * pGlobe;
    }

    // Smooth curved morph arcs between stages (with spiral swirl offset during transitions)
    float m1 = uStageGalToEcl;
    float m2 = uStageEclToGlobe;
    float m3 = uStageGlobeToBurst;

    vec3 pos = mix(pGal, pEcl, m1);
    float mid1 = sin(m1 * 3.14159265);
    pos = rotY(mid1 * (0.85 + seed * 0.45)) * pos;
    pos.z += mid1 * sin(seed * 12.0) * 0.7;

    pos = mix(pos, pGlobe, m2);
    float mid2 = sin(m2 * 3.14159265);
    pos = rotZ(mid2 * (seed - 0.5) * 0.9) * pos;
    pos += normalize(pos + vec3(0.001, 0.001, 0.001)) * mid2 * (0.55 + fract(seed * 7.1) * 0.75);

    // 4. Stage D: Forward warp burst sweeping cleanly past the camera into the Hero
    vec3 burstPos = mix(pos, aBurst, m3);
    float warpFlash = sin(m3 * 3.14159265);
    pos = burstPos;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float twinkle = 0.72 + 0.28 * sin(uTime * (2.6 + fract(seed * 13.7) * 2.4) + seed * 31.4);
    float depth = max(0.75, -mvPos.z);

    // Keep sizes razor-crisp and prevent giant additive overdraw on large laptop screens
    float transitionBoost = 1.0 + mid1 * 0.18 + mid2 * 0.24 + warpFlash * 0.34;
    float pointPx = baseSize * uPixelRatio * (16.5 / depth) * transitionBoost;
    gl_PointSize = clamp(pointPx, 1.25, 13.5);

    float nearFade = smoothstep(0.45, 1.65, -mvPos.z);
    float galWarmth = clamp(1.0 - galRad * 0.22, 0.25, 1.0);
    float stageWarmth = mix(mix(galWarmth, eclWarmth, m1), globeWarmth, m2);
    vWarmth = clamp(stageWarmth + mid2 * 0.14 + warpFlash * 0.25, 0.0, 1.0);
    vFlash = clamp(mid1 * 0.28 + mid2 * 0.34 + warpFlash * 0.48, 0.0, 1.0);
    vAlpha = twinkle * nearFade * uGlobalOpacity * (1.0 - smoothstep(0.72, 1.0, m3));
  }
`;

export const INTRO_PARTICLES_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying float vWarmth;
  varying float vAlpha;
  varying float vFlash;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;

    // Hot white-champagne specular core + silky volumetric amber halo
    float core = exp(-d * d * 11.5);
    float mid = exp(-d * d * 3.8) * 0.56;
    float halo = pow(max(0.0, 1.0 - d), 2.4) * 0.28;
    float intensity = clamp(core + mid + halo, 0.0, 1.0);

    vec3 cBronze = vec3(0.72, 0.42, 0.14);
    vec3 cGold = vec3(0.95, 0.72, 0.28);
    vec3 cIvory = vec3(1.0, 0.96, 0.86);

    vec3 baseCol = mix(cBronze, cGold, smoothstep(0.0, 0.65, vWarmth));
    vec3 col = mix(baseCol, cIvory, clamp(core * 0.72 + vWarmth * 0.25 + vFlash * 0.35, 0.0, 1.0));

    gl_FragColor = vec4(col * intensity, intensity * vAlpha);
  }
`;

/**
 * Simple deterministic continental landmass density estimate on a unit sphere
 * so the particle globe shows recognizable glowing land clusters vs ocean sparkle.
 */
function continentMask(lat: number, lon: number): number {
  const s1 = Math.sin(lat * 2.6 + 0.3) * Math.cos(lon * 2.1 - 0.5);
  const s2 = Math.sin(lat * 5.1 - lon * 3.3 + 1.2) * 0.55;
  const s3 = Math.cos(lat * 3.7 + lon * 4.4 - 0.7) * 0.42;
  const s4 = Math.sin(lat * 8.2 + lon * 6.5) * 0.22;
  return s1 + s2 + s3 + s4;
}

export function buildIntroParticleGeometry(count: number): THREE.BufferGeometry {
  const galPos = new Float32Array(count * 3);
  const eclPos = new Float32Array(count * 3);
  const globePos = new Float32Array(count * 3);
  const burstPos = new Float32Array(count * 3);
  const meta = new Float32Array(count * 4);
  const eclMeta = new Float32Array(count * 2);

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  const globeCount = Math.floor(count * 0.42);
  const bezelCount = Math.floor(count * 0.18);
  const ring1Count = Math.floor(count * 0.15);
  const ring2Count = Math.floor(count * 0.13);
  const starCount = Math.floor(count * 0.04);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const i4 = i * 4;
    const seed = Math.random();

    // ------------------------------------------------------------
    // 1. GALAXY (3-arm sweeping logarithmic spiral)
    // ------------------------------------------------------------
    const arm = i % 3;
    const radiusNorm = Math.pow(Math.random(), 0.72);
    const gRad = 0.22 + radiusNorm * 3.75;
    const armOffset = (arm * Math.PI * 2) / 3;
    const spiralTwist = gRad * 1.48;
    const scatter = (Math.random() - 0.5) * (0.28 + radiusNorm * 0.92);
    const gAngle = armOffset + spiralTwist + scatter;
    const gThickness = (Math.random() - 0.5) * Math.exp(-gRad * 0.52) * 0.72;

    galPos[i3] = Math.cos(gAngle) * gRad;
    galPos[i3 + 1] = gThickness;
    galPos[i3 + 2] = Math.sin(gAngle) * gRad;

    // ------------------------------------------------------------
    // 2. ECLIPSE / GARGANTUA GOLDEN ACCRETION DISK + LENSING ARCHES
    // ------------------------------------------------------------
    let eWarmth = 0.5;
    let eGroup = 0.0;
    if (i < count * 0.68) {
      // Main swirling accretion disk band outside dark shadow sphere (r = 1.16 -> 3.45)
      const bandT = Math.pow(Math.random(), 0.78);
      const eRad = 1.16 + bandT * 2.25;
      const eAng = Math.random() * Math.PI * 2;
      const diskH = (Math.random() - 0.5) * (0.04 + bandT * 0.14);
      eclPos[i3] = Math.cos(eAng) * eRad;
      eclPos[i3 + 1] = diskH;
      eclPos[i3 + 2] = Math.sin(eAng) * eRad;
      eWarmth = 1.0 - bandT * 0.75;
      eGroup = 1.0;
    } else if (i < count * 0.91) {
      // Bent gravitational lensing halo arching cleanly over & under the black core
      const topSign = i % 2 === 0 ? 1 : -1;
      const a = Math.random() * Math.PI;
      const archR = 1.12 + Math.pow(Math.random(), 1.6) * 0.38;
      eclPos[i3] = Math.cos(a) * archR * 1.06;
      eclPos[i3 + 1] = Math.sin(a) * archR * 0.98 * topSign;
      eclPos[i3 + 2] = (Math.random() - 0.5) * 0.18;
      eWarmth = 0.85 + Math.random() * 0.15;
      eGroup = 2.0;
    } else {
      // Crisp bright photon ring right around the dark event horizon
      const a = Math.random() * Math.PI * 2;
      const pr = 1.08 + (Math.random() - 0.5) * 0.05;
      eclPos[i3] = Math.cos(a) * pr;
      eclPos[i3 + 1] = (Math.random() - 0.5) * 0.04;
      eclPos[i3 + 2] = Math.sin(a) * pr;
      eWarmth = 1.0;
      eGroup = 0.0;
    }

    // ------------------------------------------------------------
    // 3. GLOBE + ASTROLABE WATCH-DIAL RINGS + NORTH STAR
    // ------------------------------------------------------------
    let gSize = 1.6;
    let gWarmth = eWarmth;
    let gGroup = 0.0;

    if (i < globeCount) {
      // Inner spherical Earth with glowing continental landmasses + crisp graticule meridians
      const t = i / globeCount;
      const y = 1 - t * 2;
      const rSlice = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const lon = Math.atan2(Math.sin(theta) * rSlice, Math.cos(theta) * rSlice);
      const lat = Math.asin(Math.max(-1, Math.min(1, y)));

      const cVal = continentMask(lat, lon);
      const isMeridian =
        Math.abs(Math.sin(lon * 6)) > 0.97 || Math.abs(Math.sin(lat * 6)) > 0.975;
      const sphereR = 1.04 + (cVal > 0.12 ? 0.025 : 0.0);

      globePos[i3] = Math.cos(theta) * rSlice * sphereR;
      globePos[i3 + 1] = y * sphereR;
      globePos[i3 + 2] = Math.sin(theta) * rSlice * sphereR;

      if (cVal > 0.12) {
        gWarmth = 0.8 + Math.random() * 0.2;
        gSize = 2.0 + Math.random() * 1.1;
      } else if (isMeridian) {
        gWarmth = 0.68;
        gSize = 1.55;
      } else {
        gWarmth = 0.22 + Math.random() * 0.2;
        gSize = 0.95 + Math.random() * 0.55;
      }
      gGroup = 0.0;
    } else if (i < globeCount + bezelCount) {
      // Dual equatorial precision chronometer bezel ring + 60 radial watch-dial tick marks
      const localIdx = i - globeCount;
      const isTick = localIdx < bezelCount * 0.36;
      if (isTick) {
        const tickSlot = localIdx % 60;
        const isMajor = tickSlot % 5 === 0;
        const ang = (tickSlot / 60) * Math.PI * 2;
        const tickLen = isMajor ? 0.16 : 0.08;
        const tickR = 1.48 + Math.random() * tickLen;
        globePos[i3] = Math.cos(ang) * tickR;
        globePos[i3 + 1] = (Math.random() - 0.5) * 0.028;
        globePos[i3 + 2] = Math.sin(ang) * tickR;
        gWarmth = isMajor ? 1.0 : 0.72;
        gSize = isMajor ? 2.1 : 1.35;
      } else {
        const ringAng = Math.random() * Math.PI * 2;
        const ringR = (Math.random() < 0.5 ? 1.44 : 1.66) + (Math.random() - 0.5) * 0.032;
        globePos[i3] = Math.cos(ringAng) * ringR;
        globePos[i3 + 1] = (Math.random() - 0.5) * 0.035;
        globePos[i3 + 2] = Math.sin(ringAng) * ringR;
        gWarmth = 0.85 + Math.random() * 0.15;
        gSize = 1.55 + Math.random() * 0.85;
      }
      gGroup = 1.0;
    } else if (i < globeCount + bezelCount + ring1Count) {
      // Diagonal orbital ring 1 (tilted in shader)
      const ang = Math.random() * Math.PI * 2;
      const rad = 1.88 + (Math.random() - 0.5) * 0.05;
      globePos[i3] = Math.cos(ang) * rad;
      globePos[i3 + 1] = (Math.random() - 0.5) * 0.04;
      globePos[i3 + 2] = Math.sin(ang) * rad;
      gWarmth = 0.78 + Math.random() * 0.22;
      gSize = 1.6 + Math.random() * 0.9;
      gGroup = 2.0;
    } else if (i < globeCount + bezelCount + ring1Count + ring2Count) {
      // Diagonal orbital ring 2 (counter-rotated in shader)
      const ang = Math.random() * Math.PI * 2;
      const rad = 2.06 + (Math.random() - 0.5) * 0.045;
      globePos[i3] = Math.cos(ang) * rad;
      globePos[i3 + 1] = (Math.random() - 0.5) * 0.035;
      globePos[i3 + 2] = Math.sin(ang) * rad;
      gWarmth = 0.65 + Math.random() * 0.35;
      gSize = 1.4 + Math.random() * 0.85;
      gGroup = 3.0;
    } else if (i < globeCount + bezelCount + ring1Count + ring2Count + starCount) {
      // Crown 4-point North Star above the summit globe
      const ray = i % 4;
      const dist = Math.pow(Math.random(), 1.4) * 0.42;
      const angle = (ray * Math.PI) / 2;
      globePos[i3] = Math.cos(angle) * dist;
      globePos[i3 + 1] = 1.72 + Math.sin(angle) * dist;
      globePos[i3 + 2] = (Math.random() - 0.5) * 0.05;
      gWarmth = 1.0;
      gSize = 2.4 + (1 - dist / 0.42) * 1.4;
      gGroup = 4.0;
    } else {
      // Deep peripheral drifting stardust
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const rad = 2.5 + Math.random() * 2.8;
      globePos[i3] = rad * Math.sin(phi) * Math.cos(theta);
      globePos[i3 + 1] = rad * Math.sin(phi) * Math.sin(theta) * 0.78;
      globePos[i3 + 2] = rad * Math.cos(phi);
      gWarmth = 0.45 + Math.random() * 0.55;
      gSize = 1.0 + Math.random() * 1.1;
      gGroup = 4.0;
    }

    // ------------------------------------------------------------
    // 4. FORWARD WARP BURST (shoots straight past the camera)
    // ------------------------------------------------------------
    const bAng = Math.atan2(globePos[i3 + 1], globePos[i3]);
    const bSpread = 3.8 + Math.random() * 7.5;
    burstPos[i3] = Math.cos(bAng) * bSpread;
    burstPos[i3 + 1] = Math.sin(bAng) * bSpread * 0.85;
    burstPos[i3 + 2] = 6.2 + Math.random() * 5.2;

    meta[i4] = seed;
    meta[i4 + 1] = gSize;
    meta[i4 + 2] = Math.max(0, Math.min(1, gWarmth));
    meta[i4 + 3] = gGroup;

    const i2 = i * 2;
    eclMeta[i2] = eGroup;
    eclMeta[i2 + 1] = Math.max(0, Math.min(1, eWarmth));
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(galPos, 3));
  geo.setAttribute('aEclipse', new THREE.BufferAttribute(eclPos, 3));
  geo.setAttribute('aGlobe', new THREE.BufferAttribute(globePos, 3));
  geo.setAttribute('aBurst', new THREE.BufferAttribute(burstPos, 3));
  geo.setAttribute('aMeta', new THREE.BufferAttribute(meta, 4));
  geo.setAttribute('aEclMeta', new THREE.BufferAttribute(eclMeta, 2));
  geo.computeBoundingSphere();

  return geo;
}
