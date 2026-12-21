import * as THREE from 'three';
import type { FinishPalette, LightMode, SegmentId } from '@/lib/canary3dData';
import type { CutawayStyle, EnvironmentBackdrop, Project3DProfile } from '@/lib/project3dCatalog';

export const FLOOR_HEIGHT = 0.56;

export interface SelectableItemMeta {
  id: string;
  label: string;
  subtitle: string;
  pos: [number, number];
  rotY: number;
  floors: number;
  floorHeight: number;
  baseY: number;
  availableVariantIndices?: number[];
}

export interface Neighbour3DCluster {
  id: string;
  name: string;
  subtitle: string;
  developer?: string;
  summary?: string;
  pos: [number, number];
  labelPos: [number, number, number];
  towerCount: number;
}

export interface UnifiedSceneHandles {
  scene: THREE.Scene;
  interactiveMeshes: THREE.Mesh[];
  itemMap: Record<string, SelectableItemMeta>;
  itemIds: string[];
  neighbours: Neighbour3DCluster[];
  heroLabelPos: [number, number, number];
  apartmentGroup: THREE.Group;
  cutawayAnchorPos: THREE.Vector3;
  cameraPresets: {
    skyline: { pos: [number, number, number]; target: [number, number, number] };
    twist: { pos: [number, number, number]; target: [number, number, number] };
    golf: { pos: [number, number, number]; target: [number, number, number] };
    surroundings: { pos: [number, number, number]; target: [number, number, number] };
  };
  applyFinish: (palette: FinishPalette) => void;
  applyLightMode: (mode: LightMode) => void;
  setTimeOfDay?: (t: number) => void;
  setNearbyRadiusKm?: (km: number | null) => void;
  setCutawayVariant: (segmentOrIdx: SegmentId | number) => void;
  highlightSelection: (itemId: string, floorNumber: number, isCutawayOpen: boolean) => void;
  onFrame?: (elapsedSec: number) => void;
}

export function configureCrispSunShadow(sunLight: THREE.DirectionalLight): void {
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 165;
  const extent = 52;
  sunLight.shadow.camera.left = -extent;
  sunLight.shadow.camera.right = extent;
  sunLight.shadow.camera.top = extent;
  sunLight.shadow.camera.bottom = -extent;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.025;
}

export function createCheckeredSideFinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#2B2F38';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const cols = 6;
    const rows = 30;
    const cw = canvas.width / cols;
    const ch = canvas.height / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#EAE5DB' : '#242830';
        ctx.fillRect(c * cw + 1, r * ch + 1, cw - 2, ch - 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWindowFacadeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep architectural aluminum curtain wall backing
    ctx.fillStyle = '#141923';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cols = 12;
    const rows = 24;
    const cellW = canvas.width / cols;
    const cellH = canvas.height / rows;

    for (let r = 0; r < rows; r++) {
      // Subtle floor spandrel line
      ctx.fillStyle = '#262C38';
      ctx.fillRect(0, r * cellH, canvas.width, 3);
      for (let c = 0; c < cols; c++) {
        const seed = Math.sin(r * 19.37 + c * 91.13) * 43758.5453;
        const rand = seed - Math.floor(seed);
        const padX = 4;
        const padY = 5;
        if (rand > 0.62) {
          const grad = ctx.createLinearGradient(0, r * cellH, 0, (r + 1) * cellH);
          grad.addColorStop(0, rand > 0.86 ? '#FFE2AE' : '#FFBF6B');
          grad.addColorStop(1, rand > 0.86 ? '#E89B4D' : '#965A2B');
          ctx.fillStyle = grad;
          ctx.fillRect(c * cellW + padX, r * cellH + padY, cellW - padX * 2, cellH - padY * 2);
        } else {
          const glassGrad = ctx.createLinearGradient(0, r * cellH, 0, (r + 1) * cellH);
          glassGrad.addColorStop(0, '#1D293A');
          glassGrad.addColorStop(1, '#111824');
          ctx.fillStyle = glassGrad;
          ctx.fillRect(c * cellW + padX, r * cellH + padY, cellW - padX * 2, cellH - padY * 2);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGrassTurfTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3600; i++) {
      const x = ((i * 73) % 256);
      const y = ((i * 139 + Math.floor(i / 20) * 19) % 256);
      const shade = 215 + ((i * 29) % 40);
      ctx.fillStyle = `rgb(${shade - 12}, ${shade}, ${shade - 15})`;
      ctx.fillRect(x, y, 2, 3);
    }
    // Subtle lawn mowing stripes
    ctx.fillStyle = 'rgba(0,0,0,0.045)';
    for (let s = 0; s < 256; s += 32) {
      ctx.fillRect(s, 0, 16, 256);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTravertineStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F3EFE7';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(0,0,0,0.07)';
    ctx.lineWidth = 1.5;
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    for (let x = 0; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createOakFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 22) {
      ctx.fillStyle = y % 44 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, y, 256, 21);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, y + 21, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWaterRippleBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      for (let x = 0; x < 256; x += 4) {
        const w1 = Math.sin(x * 0.14 + Math.cos(y * 0.12) * 1.4);
        const w2 = Math.cos(y * 0.18 + Math.sin(x * 0.1) * 1.2);
        const v = Math.round(128 + (w1 + w2) * 32);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function createRealisticWaterMaterial(rippleTex: THREE.CanvasTexture): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: '#197D96',
    emissive: '#0B3E52',
    emissiveIntensity: 0.34,
    roughness: 0.07,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    bumpMap: rippleTex,
    bumpScale: 0.08,
    envMapIntensity: 1.35,
  });
}

/** Procedural cracked tarmac & tire-scuffed aggregate texture for roads & aprons. */
export function createWeatheredAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#C8CDD6';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 6500; i++) {
      const x = (i * 89 + Math.floor(i / 25) * 13) % 256;
      const y = (i * 157 + Math.floor(i / 31) * 7) % 256;
      const tone = 165 + ((i * 41) % 72);
      ctx.fillStyle = `rgb(${tone},${tone + 2},${tone + 6})`;
      ctx.fillRect(x, y, 2, 2);
    }
    // Subtle dark tire-wear tracks & expansion seams
    ctx.fillStyle = 'rgba(20,24,30,0.14)';
    ctx.fillRect(54, 0, 28, 256);
    ctx.fillRect(174, 0, 28, 256);
    ctx.strokeStyle = 'rgba(15,18,22,0.28)';
    ctx.lineWidth = 1.5;
    for (let c = 0; c < 4; c++) {
      ctx.beginPath();
      ctx.moveTo((c * 67) % 256, 0);
      ctx.lineTo(((c * 67 + 22) % 256), 128);
      ctx.lineTo(((c * 67 - 12) % 256), 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural corrugated industrial steel ribbing bump map for warehouse bays & ISO containers. */
export function createCorrugatedSteelBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    for (let x = 0; x < 256; x++) {
      const wave = Math.sin((x / 256) * Math.PI * 32);
      const v = Math.round(128 + wave * 95);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, 0, 1, 128);
    }
    // Horizontal structural seam rivets
    ctx.fillStyle = 'rgba(60,60,60,0.35)';
    ctx.fillRect(0, 62, 256, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  return tex;
}

/** Procedural black-and-amber industrial safety caution stripe texture. */
export function createHazardStripeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EAB308';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#181B20';
    for (let i = -128; i < 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 16, 0);
      ctx.lineTo(i - 112, 128);
      ctx.lineTo(i - 128, 128);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** High-mast industrial floodlight tower with additive volumetric light cone. */
export function addHighMastFloodlight(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  rotY: number,
  bulbMat: THREE.MeshStandardMaterial,
  coneMats?: THREE.MeshBasicMaterial[],
): void {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotY;

  const steelMat = new THREE.MeshStandardMaterial({ color: '#39414E', metalness: 0.78, roughness: 0.34 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: '#4E535B', roughness: 0.88 });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.7, 6), concreteMat);
  plinth.position.y = 0.35;
  plinth.castShadow = true;

  const lowerMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 6.2, 8), steelMat);
  lowerMast.position.y = 3.5;
  lowerMast.castShadow = true;

  const upperMast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 5.2, 8), steelMat);
  upperMast.position.y = 9.0;
  upperMast.castShadow = true;

  const ringCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 10), steelMat);
  ringCollar.position.y = 6.55;

  const crossArm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.22), steelMat);
  crossArm.position.y = 11.6;

  group.add(plinth, lowerMast, upperMast, ringCollar, crossArm);

  [-0.78, 0, 0.78].forEach((ox) => {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.38), steelMat);
    housing.position.set(ox, 11.72, 0.12);
    housing.rotation.x = 0.36;
    const emitter = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.08), bulbMat);
    emitter.position.set(ox, 11.66, 0.31);
    emitter.rotation.x = 0.36;
    group.add(housing, emitter);
  });

  const coneMat = new THREE.MeshBasicMaterial({
    color: '#FFE4B5',
    transparent: true,
    opacity: 0.085,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const volCone = new THREE.Mesh(new THREE.ConeGeometry(4.6, 12.2, 18, 1, true), coneMat);
  volCone.position.set(0, 6.2, 2.5);
  volCone.rotation.x = -0.34;
  group.add(volCone);
  coneMats?.push(coneMat);

  scene.add(group);
}

/** Tactile rooftop HVAC chillers, ducting, safety guardrails, spinning exhaust fans & aviation strobe. */
export function addRooftopHVACCluster(
  group: THREE.Group,
  topY: number,
  width: number,
  depth: number,
  includeBeacon: boolean,
  beaconMats?: THREE.MeshStandardMaterial[],
  fanMeshes?: THREE.Object3D[],
): void {
  const metalMat = new THREE.MeshStandardMaterial({ color: '#586170', metalness: 0.76, roughness: 0.32 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#272C36', metalness: 0.65, roughness: 0.42 });
  const ductMat = new THREE.MeshStandardMaterial({ color: '#9DA6B3', metalness: 0.82, roughness: 0.28 });

  // Perimeter parapet rails
  const rw = Math.max(2.2, width - 0.5);
  const rd = Math.max(1.8, depth - 0.5);
  [
    [0, rd / 2, rw, 0.06],
    [0, -rd / 2, rw, 0.06],
    [-rw / 2, 0, 0.06, rd],
    [rw / 2, 0, 0.06, rd],
  ].forEach(([rx, rz, bw, bd]) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.05, bd), ductMat);
    rail.position.set(rx, topY + 0.38, rz);
    group.add(rail);
  });

  // Main chiller box + twin cooling fan shrouds
  const unitW = Math.min(2.1, rw * 0.46);
  const unitD = Math.min(1.25, rd * 0.46);
  const chiller = new THREE.Mesh(new THREE.BoxGeometry(unitW, 0.56, unitD), metalMat);
  chiller.position.set(-rw * 0.16, topY + 0.28, 0);
  chiller.castShadow = true;
  group.add(chiller);

  [-unitW * 0.24, unitW * 0.24].forEach((fx) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 12), darkMetalMat);
    ring.position.set(-rw * 0.16 + fx, topY + 0.58, 0);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 0.08), ductMat);
    blade.position.set(-rw * 0.16 + fx, topY + 0.62, 0);
    group.add(ring, blade);
    fanMeshes?.push(blade);
  });

  // Galvanized ducting + vertical exhaust flue
  const duct = new THREE.Mesh(new THREE.BoxGeometry(unitW * 0.55, 0.22, 0.28), ductMat);
  duct.position.set(rw * 0.18, topY + 0.16, -rd * 0.12);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.72, 12), ductMat);
  tank.rotation.z = Math.PI / 2;
  tank.position.set(rw * 0.2, topY + 0.28, rd * 0.18);
  group.add(duct, tank);

  if (includeBeacon) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 1.35, 8), darkMetalMat);
    pole.position.set(rw * 0.34, topY + 0.68, -rd * 0.3);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: '#FF3B30',
      emissive: '#FF2D20',
      emissiveIntensity: 1.9,
      roughness: 0.2,
    });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), beaconMat);
    beacon.position.set(rw * 0.34, topY + 1.38, -rd * 0.3);
    group.add(pole, beacon);
    beaconMats?.push(beaconMat);
  }
}

/** Detailed 18-wheeler logistics tractor-trailer rig with chrome exhaust, windshield & 10 wheels. */
export function addArticulatedCargoTruck(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  rotY: number,
  cabColor: string,
  corrugatedTex: THREE.CanvasTexture,
  containerColor = '#D6DCE5',
): void {
  const truck = new THREE.Group();
  truck.position.set(x, y, z);
  truck.rotation.y = rotY;

  const tireMat = new THREE.MeshStandardMaterial({ color: '#14171D', roughness: 0.92 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#AEB7C4', metalness: 0.85, roughness: 0.24 });
  const chassisMat = new THREE.MeshStandardMaterial({ color: '#22262E', metalness: 0.6, roughness: 0.5 });
  const trailerMat = new THREE.MeshStandardMaterial({
    color: containerColor,
    bumpMap: corrugatedTex,
    bumpScale: 0.045,
    roughness: 0.48,
    metalness: 0.32,
  });
  const cabMat = new THREE.MeshStandardMaterial({
    color: cabColor,
    roughness: 0.3,
    metalness: 0.52,
    envMapIntensity: 1.1,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#0D1724',
    roughness: 0.06,
    metalness: 0.35,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#FFF7E0',
    emissive: '#FFE4A8',
    emissiveIntensity: 1.8,
  });

  // Chassis rails
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 6.2), chassisMat);
  frame.position.set(0, 0.48, 0.1);
  truck.add(frame);

  // Corrugated 40ft container trailer
  const trailer = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.72, 4.35), trailerMat);
  trailer.position.set(0, 1.46, -0.85);
  trailer.castShadow = true;
  trailer.receiveShadow = true;
  truck.add(trailer);

  // Tractor sleeper cab + engine hood + armored windshield + chrome stacks
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.46, 1.38), cabMat);
  cab.position.set(0, 1.28, 2.22);
  cab.castShadow = true;
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.86, 0.88), cabMat);
  hood.position.set(0, 0.98, 3.22);
  hood.castShadow = true;
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.54, 0.12), glassMat);
  windshield.position.set(0, 1.56, 2.91);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 0.08), rimMat);
  grille.position.set(0, 0.96, 3.67);
  truck.add(cab, hood, windshield, grille);

  [-0.72, 0.72].forEach((sx) => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.65, 8), rimMat);
    stack.position.set(sx, 1.72, 1.56);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.06), headlightMat);
    hl.position.set(sx * 0.76, 0.76, 3.67);
    truck.add(stack, hl);
  });

  // 10 rubber tires across 5 axle positions
  [-2.35, -1.55, 1.45, 2.15, 3.1].forEach((wz) => {
    [-0.74, 0.74].forEach((wx) => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 14), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, 0.32, wz);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.25, 10), rimMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wx, 0.32, wz);
      truck.add(tire, hub);
    });
  });

  scene.add(truck);
}

/** Detailed executive sedan / tactical SUV prop for roads & commercial boulevards. */
export function addParkedSedan(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  rotY: number,
  bodyColor: string,
): void {
  const car = new THREE.Group();
  car.position.set(x, y, z);
  car.rotation.y = rotY;

  const paintMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    metalness: 0.65,
    roughness: 0.24,
    envMapIntensity: 1.25,
  });
  const cabinGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#0E1722',
    roughness: 0.06,
    metalness: 0.4,
    clearcoat: 1.0,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#14171D', roughness: 0.9 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 2.28), paintMat);
  body.position.y = 0.34;
  body.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.38, 1.26), cabinGlassMat);
  cabin.position.set(0, 0.68, -0.1);
  car.add(body, cabin);

  [-0.72, 0.72].forEach((wz) => {
    [-0.5, 0.5].forEach((wx) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.2, wz);
      car.add(wheel);
    });
  });

  scene.add(car);
}

/** Concrete Jersey barrier + security guard gatehouse boom arm. */
export function addConcreteBarrier(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  rotY: number,
  hazardTex?: THREE.CanvasTexture,
): void {
  const barrierMat = new THREE.MeshStandardMaterial({ color: '#6E737B', roughness: 0.9 });
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.38, 0.62), barrierMat);
  base.position.y = 0.19;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.44, 0.3), barrierMat);
  wall.position.y = 0.56;
  wall.castShadow = true;
  grp.add(base, wall);
  if (hazardTex) {
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.16, 0.34),
      new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.6 }),
    );
    cap.position.y = 0.76;
    grp.add(cap);
  }
  scene.add(grp);
}

export function addGuardGatehouse(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  rotY: number,
  accentColor: string,
  hazardTex: THREE.CanvasTexture,
): void {
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  grp.rotation.y = rotY;

  const boothMat = new THREE.MeshStandardMaterial({ color: '#262C36', metalness: 0.5, roughness: 0.45 });
  const roofMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.4, metalness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#9ED6FF',
    emissive: '#38BDF8',
    emissiveIntensity: 0.55,
    roughness: 0.15,
  });

  const booth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 1.8), boothMat);
  booth.position.y = 1.1;
  booth.castShadow = true;
  const windowBand = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.76, 1.86), glassMat);
  windowBand.position.y = 1.45;
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 2.8), roofMat);
  canopy.position.set(1.0, 2.42, 0);
  canopy.castShadow = true;
  const boomArm = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.12, 0.12),
    new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.5 }),
  );
  boomArm.position.set(2.8, 1.05, 0);
  grp.add(booth, windowBand, canopy, boomArm);
  scene.add(grp);
}

/** Heavy twin-engine widebody cargo aircraft silhouette parked by Jewar Airport runway. */
export function addParkedAirFreighter(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  rotY: number,
  airlineAccent: string,
): void {
  const plane = new THREE.Group();
  plane.position.set(x, y, z);
  plane.rotation.y = rotY;

  const hullMat = new THREE.MeshStandardMaterial({ color: '#DDE2EA', metalness: 0.42, roughness: 0.34 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1E242E', metalness: 0.68, roughness: 0.36 });
  const tailMat = new THREE.MeshStandardMaterial({ color: airlineAccent, roughness: 0.4 });

  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 11.5, 16), hullMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.y = 1.45;
  fuselage.castShadow = true;

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), hullMat);
  nose.scale.set(1, 0.92, 1.8);
  nose.position.set(0, 1.42, 5.75);

  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.95), darkMat);
  cockpit.position.set(0, 1.85, 5.6);

  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.16, 2.2), hullMat);
  mainWing.position.set(0, 1.35, 0.6);
  mainWing.castShadow = true;

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 2.0), tailMat);
  tailFin.position.set(0, 3.25, -4.9);
  tailFin.rotation.x = -0.22;

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.15), hullMat);
  hStab.position.set(0, 2.1, -5.2);

  [-2.8, 2.8].forEach((ex) => {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 1.8, 12), darkMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(ex, 0.95, 1.15);
    plane.add(pod);
  });

  plane.add(fuselage, nose, cockpit, mainWing, tailFin, hStab);
  scene.add(plane);
}

/** High-resolution teal-slate mullioned curtain wall glazing texture inspired by modernist podium & core glass. */
export function createArchitecturalCurtainGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const skyReflect = ctx.createLinearGradient(0, 0, 512, 512);
    skyReflect.addColorStop(0, '#2B6E7D');
    skyReflect.addColorStop(0.45, '#1D5261');
    skyReflect.addColorStop(1, '#123844');
    ctx.fillStyle = skyReflect;
    ctx.fillRect(0, 0, 512, 512);

    // Diagonal glass specular sheen band
    ctx.fillStyle = 'rgba(180, 236, 245, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, 120);
    ctx.lineTo(340, 0);
    ctx.lineTo(512, 160);
    ctx.lineTo(140, 512);
    ctx.closePath();
    ctx.fill();

    // Crisp vertical mullions
    ctx.fillStyle = '#1E272E';
    for (let x = 0; x <= 512; x += 32) {
      ctx.fillRect(x, 0, 4, 512);
    }
    // Horizontal spandrel & transom rails
    for (let y = 0; y <= 512; y += 64) {
      ctx.fillRect(0, y, 512, 5);
    }
    ctx.fillStyle = '#33414D';
    for (let y = 32; y < 512; y += 64) {
      ctx.fillRect(0, y, 512, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Adds architectural modernist tower details from the reference building:
 * - Stepped dark base plinth & double-height mullioned glass lobby skirt
 * - Cantilevered porte-cochere entrance canopy + twin cylindrical piers + glass doors
 * - Podium setback planter troughs & wrap-around cyan glass balustrade
 * - Vertical protruding elevator core spine with full-height recessed glass slit
 * - Stacked cantilevered side brise-soleil balcony louvers
 * - Penthouse setback lounge deck with glass railing, planters & overhanging C-portal canopy
 */
export function addModernistTowerDetails(
  tGroup: THREE.Group,
  opts: {
    fw: number;
    fd: number;
    floors: number;
    floorHeight: number;
    topY: number;
    curtainTex: THREE.CanvasTexture;
    claddingMat: THREE.Material;
    includePenthousePortal?: boolean;
  },
): void {
  const { fw, fd, floors, floorHeight, topY, curtainTex, claddingMat, includePenthousePortal = true } = opts;

  const plinthMat = new THREE.MeshStandardMaterial({ color: '#4B525C', roughness: 0.72, metalness: 0.14 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#1F252D', metalness: 0.74, roughness: 0.3 });
  const greenHedgeMat = new THREE.MeshStandardMaterial({ color: '#284E32', roughness: 0.88 });
  const curtainGlassMat = new THREE.MeshPhysicalMaterial({
    map: curtainTex,
    color: '#6BBBD0',
    roughness: 0.08,
    metalness: 0.38,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35,
  });
  const balustradeGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#8CD7EA',
    transparent: true,
    opacity: 0.42,
    roughness: 0.06,
    metalness: 0.18,
    clearcoat: 1.0,
  });

  // 1. Stepped Base Plinth + Double-Height Mullioned Glass Retail/Lobby Podium
  const podW = fw + 1.15;
  const podD = fd + 1.2;
  const stepBase = new THREE.Mesh(new THREE.BoxGeometry(podW + 0.35, 0.24, podD + 0.35), plinthMat);
  stepBase.position.set(0, 0.12, 0.08);
  stepBase.receiveShadow = true;

  const podH = Math.max(1.05, floorHeight * 1.45);
  const podiumGlass = new THREE.Mesh(new THREE.BoxGeometry(podW, podH, podD), curtainGlassMat);
  podiumGlass.position.set(0, 0.24 + podH / 2, 0.08);
  podiumGlass.castShadow = true;

  const podiumCornice = new THREE.Mesh(new THREE.BoxGeometry(podW + 0.22, 0.18, podD + 0.22), claddingMat);
  podiumCornice.position.set(0, 0.24 + podH + 0.09, 0.08);
  podiumCornice.castShadow = true;
  tGroup.add(stepBase, podiumGlass, podiumCornice);

  // Cantilevered Porte-Cochere Entrance Canopy + Twin Piers + Entry Doors
  const canopyZ = podD / 2 + 0.48;
  const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.4, fw * 0.44), 0.12, 0.95), darkMetalMat);
  canopyRoof.position.set(-fw * 0.12, 0.24 + podH * 0.68, canopyZ);
  canopyRoof.castShadow = true;
  const vestibule = new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.6, fw * 0.3), podH * 0.62, 0.14), darkMetalMat);
  vestibule.position.set(-fw * 0.12, 0.24 + podH * 0.31, podD / 2 + 0.1);
  tGroup.add(canopyRoof, vestibule);

  [-0.7, 0.7].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, podH * 0.66, 8), darkMetalMat);
    col.position.set(-fw * 0.12 + px * Math.min(1, fw * 0.24), 0.24 + podH * 0.33, podD / 2 + 0.84);
    tGroup.add(col);
  });

  // Podium Setback Planter Boxes + Perimeter Glass Rail
  const podTopY = 0.24 + podH + 0.18;
  [-podW * 0.28, podW * 0.28].forEach((px) => {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(podW * 0.3, 0.22, 0.34), claddingMat);
    planter.position.set(px, podTopY + 0.11, podD / 2 - 0.12);
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(podW * 0.26, 0.2, 0.24), greenHedgeMat);
    hedge.position.set(px, podTopY + 0.26, podD / 2 - 0.12);
    tGroup.add(planter, hedge);
  });

  // 2. Protruding Vertical Stair / Elevator Core Spine + Central Teal Glass Slit
  const shaftX = -fw * 0.32;
  const shaftW = Math.min(1.15, fw * 0.22);
  const shaftH = topY + 0.9;
  const shaftBody = new THREE.Mesh(new THREE.BoxGeometry(shaftW, shaftH, 0.56), claddingMat);
  shaftBody.position.set(shaftX, shaftH / 2 + 0.1, fd / 2 + 0.26);
  shaftBody.castShadow = true;
  const shaftGlassSlit = new THREE.Mesh(
    new THREE.BoxGeometry(shaftW * 0.38, shaftH - 0.45, 0.12),
    curtainGlassMat,
  );
  shaftGlassSlit.position.set(shaftX, shaftH / 2 + 0.05, fd / 2 + 0.52);
  tGroup.add(shaftBody, shaftGlassSlit);

  // 3. Stacked Cantilevered Right-Wing Brise-Soleil / Balcony Louvers
  const finInterval = floors > 14 ? 2 : 1;
  for (let f = 2; f < floors; f += finInterval) {
    const ly = 0.55 + f * floorHeight;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, fd * 0.54), claddingMat);
    fin.position.set(fw / 2 + 0.16, ly, -fd * 0.06);
    fin.castShadow = true;
    tGroup.add(fin);
  }

  // 4. Tiered Penthouse Setback, Solid Roof Terrace Slab, Glass Balustrade, Planters & C-Portal
  if (includePenthousePortal) {
    const rw = fw + 0.36;
    const rd = fd + 0.36;
    // Flush structural roof terrace slab resting directly atop the top floorplate
    const roofDeckSlab = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.18, 0.48, rd + 0.22), claddingMat);
    roofDeckSlab.position.set(0, topY - 0.17, 0.06);
    roofDeckSlab.castShadow = true;
    roofDeckSlab.receiveShadow = true;
    tGroup.add(roofDeckSlab);

    const deckSurfaceY = topY + 0.07;
    const railH = 0.52;
    [
      [0, rd / 2, rw, 0.05],
      [0, -rd / 2, rw, 0.05],
      [-rw / 2, 0, 0.05, rd],
      [rw / 2, 0, 0.05, rd],
    ].forEach(([rx, rz, bw, bd]) => {
      const gPane = new THREE.Mesh(new THREE.BoxGeometry(bw, railH, bd), balustradeGlassMat);
      gPane.position.set(rx, deckSurfaceY + railH / 2, rz);
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.02, 0.05, bd + 0.02), darkMetalMat);
      topRail.position.set(rx, deckSurfaceY + railH, rz);
      tGroup.add(gPane, topRail);
    });

    // Potted corner rooftop greenery
    [
      [rw * 0.36, rd * 0.34],
      [-rw * 0.36, rd * 0.34],
    ].forEach(([gx, gz]) => {
      const pot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.38), claddingMat);
      pot.position.set(gx, deckSurfaceY + 0.14, gz);
      const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), greenHedgeMat);
      shrub.position.set(gx, deckSurfaceY + 0.38, gz);
      tGroup.add(pot, shrub);
    });

    // Enclosed Penthouse Core + Overhanging C-Portal Canopy Frame
    const phW = rw * 0.66;
    const phD = rd * 0.48;
    const phCore = new THREE.Mesh(new THREE.BoxGeometry(phW, 1.18, phD), claddingMat);
    phCore.position.set(rw * 0.12, deckSurfaceY + 0.59, -rd * 0.18);
    phCore.castShadow = true;
    const phGlazing = new THREE.Mesh(new THREE.BoxGeometry(phW * 0.86, 0.72, 0.08), curtainGlassMat);
    phGlazing.position.set(rw * 0.12, deckSurfaceY + 0.62, -rd * 0.18 + phD / 2 + 0.02);

    const portalWallBack = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.82, 1.72, 0.24), claddingMat);
    portalWallBack.position.set(rw * 0.06, deckSurfaceY + 0.86, -rd * 0.42);
    portalWallBack.castShadow = true;
    const portalRoofSlab = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.82, 0.24, rd * 0.68), claddingMat);
    portalRoofSlab.position.set(rw * 0.06, deckSurfaceY + 1.84, -rd * 0.12);
    portalRoofSlab.castShadow = true;
    tGroup.add(phCore, phGlazing, portalWallBack, portalRoofSlab);
  }
}

/** Modernist multi-tier clubhouse pavilion with mullioned glass curtain base, porte-cochere & rooftop glass deck. */
export function addModernistClubhousePodium(
  scene: THREE.Scene,
  x: number,
  baseY: number,
  z: number,
  width: number,
  depth: number,
  curtainTex: THREE.CanvasTexture,
  claddingMat: THREE.Material,
  accentMat: THREE.Material,
): void {
  const club = new THREE.Group();
  club.position.set(x, baseY, z);

  const plinthMat = new THREE.MeshStandardMaterial({ color: '#4B525C', roughness: 0.72 });
  const greenMat = new THREE.MeshStandardMaterial({ color: '#295432', roughness: 0.86 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    map: curtainTex,
    color: '#6BBBD0',
    roughness: 0.08,
    metalness: 0.36,
    clearcoat: 1.0,
    envMapIntensity: 1.35,
  });
  const railGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#8CD7EA',
    transparent: true,
    opacity: 0.42,
    roughness: 0.06,
    clearcoat: 1.0,
  });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.9, 0.3, depth + 0.9), plinthMat);
  plinth.position.y = 0.15;
  plinth.receiveShadow = true;

  const lowerCurtain = new THREE.Mesh(new THREE.BoxGeometry(width, 1.45, depth), glassMat);
  lowerCurtain.position.y = 1.02;
  lowerCurtain.castShadow = true;

  const midSlab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.45, 0.24, depth + 0.45), claddingMat);
  midSlab.position.y = 1.86;
  midSlab.castShadow = true;

  // Porte-Cochere Entry Canopy
  const porte = new THREE.Mesh(new THREE.BoxGeometry(width * 0.42, 0.16, 1.35), accentMat);
  porte.position.set(-width * 0.18, 1.35, depth / 2 + 0.62);
  porte.castShadow = true;

  // Upper Setback Penthouse Suite + Overhanging C-Portal Frame + Glass Deck Rail
  const upperSuite = new THREE.Mesh(new THREE.BoxGeometry(width * 0.56, 1.25, depth * 0.58), claddingMat);
  upperSuite.position.set(width * 0.16, 2.58, -depth * 0.12);
  upperSuite.castShadow = true;
  const upperPortalRoof = new THREE.Mesh(new THREE.BoxGeometry(width * 0.64, 0.2, depth * 0.72), claddingMat);
  upperPortalRoof.position.set(width * 0.14, 3.28, -depth * 0.05);
  upperPortalRoof.castShadow = true;

  const deckRailFront = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.5, 0.06), railGlassMat);
  deckRailFront.position.set(0, 2.22, depth / 2 + 0.18);
  const deckHedge = new THREE.Mesh(new THREE.BoxGeometry(width * 0.42, 0.24, 0.35), greenMat);
  deckHedge.position.set(-width * 0.24, 2.08, depth / 2 - 0.1);

  club.add(plinth, lowerCurtain, midSlab, porte, upperSuite, upperPortalRoof, deckRailFront, deckHedge);
  scene.add(club);
}

export function addPalmTree(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  scale = 1,
): void {
  const palmGroup = new THREE.Group();
  palmGroup.position.set(x, y, z);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#5A4535', roughness: 0.92 });
  const frondMat = new THREE.MeshStandardMaterial({ color: '#2F683A', roughness: 0.72 });

  const segs = 5;
  const leanX = ((Math.sin(x * 3.1 + z * 1.7) * 0.28) || 0.14) * scale;
  let curX = 0;
  let curY = 0;
  for (let s = 0; s < segs; s++) {
    const h = 0.65 * scale;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry((0.12 - s * 0.015) * scale, (0.15 - s * 0.015) * scale, h, 7),
      trunkMat,
    );
    curX += leanX * 0.18;
    curY += h * 0.45;
    seg.position.set(curX, curY, 0);
    seg.rotation.z = -leanX * 0.25;
    seg.castShadow = true;
    palmGroup.add(seg);
    curY += h * 0.48;
  }

  // 7 arching feathered palm fronds
  for (let f = 0; f < 7; f++) {
    const yaw = (f / 7) * Math.PI * 2 + (x % 1);
    const frondPivot = new THREE.Group();
    frondPivot.position.set(curX, curY, 0);
    frondPivot.rotation.y = yaw;

    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.28 * scale, 0.05 * scale, 1.55 * scale),
      frondMat,
    );
    blade.position.set(0, 0.08 * scale, 0.72 * scale);
    blade.rotation.x = 0.34;
    blade.castShadow = true;
    frondPivot.add(blade);

    const tip = new THREE.Mesh(
      new THREE.BoxGeometry(0.18 * scale, 0.04 * scale, 0.85 * scale),
      frondMat,
    );
    tip.position.set(0, -0.25 * scale, 1.68 * scale);
    tip.rotation.x = 0.72;
    frondPivot.add(tip);

    palmGroup.add(frondPivot);
  }

  scene.add(palmGroup);
}

export function addOakTree(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  scale = 1,
): void {
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#463426', roughness: 0.92 });
  const canopyA = new THREE.MeshStandardMaterial({ color: '#264D2C', roughness: 0.86 });
  const canopyB = new THREE.MeshStandardMaterial({ color: '#316037', roughness: 0.84 });

  const tree = new THREE.Group();
  tree.position.set(x, y, z);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.17 * scale, 1.45 * scale, 8), trunkMat);
  trunk.position.y = 0.72 * scale;
  trunk.castShadow = true;
  tree.add(trunk);

  const puffs: [number, number, number, number, THREE.Material][] = [
    [0, 1.75, 0, 0.88, canopyA],
    [-0.45, 1.48, 0.3, 0.65, canopyB],
    [0.44, 1.52, -0.28, 0.62, canopyB],
    [0.12, 2.08, 0.14, 0.56, canopyA],
  ];
  puffs.forEach(([px, py, pz, r, m]) => {
    const c = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 10, 10), m);
    c.position.set(px * scale, py * scale, pz * scale);
    c.castShadow = true;
    tree.add(c);
  });

  scene.add(tree);
}

export function addCabanaLoungerSet(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  rotY: number,
): void {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.rotation.y = rotY;
  const wood = new THREE.MeshStandardMaterial({ color: '#6E4C34', roughness: 0.7 });
  const cushion = new THREE.MeshStandardMaterial({ color: '#EFECE6', roughness: 0.9 });
  const pole = new THREE.MeshStandardMaterial({ color: '#2A2E37', metalness: 0.5 });

  [-0.55, 0.55].forEach((lx) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 1.35), wood);
    base.position.set(lx, 0.08, 0);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 1.25), cushion);
    pad.position.set(lx, 0.18, 0);
    group.add(base, pad);
  });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 8), pole);
  shaft.position.set(0, 0.8, -0.15);
  const umbrella = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.42, 8), cushion);
  umbrella.position.set(0, 1.58, -0.15);
  umbrella.castShadow = true;
  group.add(shaft, umbrella);
  scene.add(group);
}

export function addBollardLamp(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  bulbMat: THREE.MeshStandardMaterial,
): void {
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 0.58, 8),
    new THREE.MeshStandardMaterial({ color: '#1F232B', metalness: 0.6 }),
  );
  post.position.set(x, y + 0.29, z);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), bulbMat);
  glow.position.set(x, y + 0.62, z);
  scene.add(post, glow);
}

/**
 * Creates a 1024x1024 aerial terrain CanvasTexture immediately seeded with realistic
 * parcel/road photography, then asynchronously composites a 3x3 grid of real Esri
 * World Imagery satellite tiles centered on the property's exact (lat, lng).
 */
export function createAerialSatelliteGroundTexture(lat = 28.4235, lng = 77.4888): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Realistic base earth & urban patchwork fallback before satellite tiles resolve
    ctx.fillStyle = '#333C32';
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 420; i++) {
      const x = (i * 197) % 1024;
      const y = (i * 313 + Math.floor(i / 14) * 53) % 1024;
      const w = 28 + ((i * 19) % 58);
      const h = 24 + ((i * 23) % 48);
      ctx.fillStyle =
        i % 3 === 0 ? 'rgba(62, 74, 54, 0.45)' : i % 3 === 1 ? 'rgba(46, 52, 44, 0.5)' : 'rgba(78, 72, 60, 0.35)';
      ctx.fillRect(x, y, w, h);
    }
    ctx.strokeStyle = 'rgba(110, 112, 116, 0.35)';
    ctx.lineWidth = 5;
    for (let g = 128; g < 1024; g += 256) {
      ctx.beginPath();
      ctx.moveTo(0, g);
      ctx.lineTo(1024, g);
      ctx.moveTo(g, 0);
      ctx.lineTo(g, 1024);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  if (typeof window !== 'undefined' && Number.isFinite(lat) && Number.isFinite(lng)) {
    const zoom = 16;
    const n = Math.pow(2, zoom);
    const latRad = (lat * Math.PI) / 180;
    const exactX = ((lng + 180) / 360) * n;
    const exactY = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
    const centerTileX = Math.floor(exactX);
    const centerTileY = Math.floor(exactY);
    const subX = (exactX - centerTileX) * 256;
    const subY = (exactY - centerTileY) * 256;
    const tilePx = 342; // 1024 / 3
    const scale = tilePx / 256;

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const tx = centerTileX + dx;
        const ty = centerTileY + dy;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (!ctx) return;
          const destX = 512 + dx * tilePx - subX * scale;
          const destY = 512 + dy * tilePx - subY * scale;
          ctx.drawImage(img, destX, destY, tilePx + 1, tilePx + 1);
          // Soft horizon blend rim so outer edge melts seamlessly into fog
          const edgeGrad = ctx.createRadialGradient(512, 512, 310, 512, 512, 512);
          edgeGrad.addColorStop(0, 'rgba(18, 24, 30, 0)');
          edgeGrad.addColorStop(1, 'rgba(18, 24, 30, 0.55)');
          ctx.fillStyle = edgeGrad;
          ctx.fillRect(0, 0, 1024, 1024);
          tex.needsUpdate = true;
        };
        img.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${tx}`;
      }
    }
  }

  return tex;
}

export function createSkyDomeShader(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#0E162B') },
      uMidColor: { value: new THREE.Color('#462E43') },
      uHorizonColor: { value: new THREE.Color('#E08346') },
      uBottomColor: { value: new THREE.Color('#0B0D14') },
      uSunDir: { value: new THREE.Vector3(-0.45, 0.24, -0.86).normalize() },
      uTime: { value: 0 },
      uNightFactor: { value: 0.35 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uBottomColor;
      uniform vec3 uSunDir;
      uniform float uTime;
      uniform float uNightFactor;
      varying vec3 vWorldPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = rot * p * 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = uHorizonColor;
        if (h > 0.0) {
          float t1 = smoothstep(0.0, 0.24, h);
          float t2 = smoothstep(0.18, 0.68, h);
          col = mix(uHorizonColor, uMidColor, t1);
          col = mix(col, uTopColor, t2);
        } else {
          col = mix(uHorizonColor, uBottomColor, smoothstep(0.0, -0.22, h));
        }

        // Mie forward scattering solar glare + golden horizon haze
        vec3 sunDir = normalize(uSunDir);
        float sunAmt = max(dot(dir, sunDir), 0.0);
        float dayWarm = 1.0 - uNightFactor * 0.82;
        col += vec3(1.0, 0.56, 0.26) * pow(sunAmt, 10.0) * 0.48 * dayWarm;
        col += vec3(1.0, 0.86, 0.62) * pow(sunAmt, 220.0) * 1.15 * dayWarm;

        // Volumetric cumulus cloud deck above horizon
        if (h > 0.025) {
          vec2 cloudUv = dir.xz / (h + 0.16) * 0.72 + vec2(uTime * 0.004, uTime * 0.002);
          float n = fbm(cloudUv * 2.2);
          float cloudMask = smoothstep(0.46, 0.78, n) * smoothstep(0.025, 0.18, h) * (1.0 - smoothstep(0.65, 0.95, h));
          float lit = fbm(cloudUv * 2.2 + sunDir.xz * 0.14);
          vec3 cloudBright = mix(vec3(0.98, 0.96, 0.93), vec3(1.0, 0.70, 0.44), clamp(pow(sunAmt, 2.0) + (1.0 - uSunDir.y) * 0.55, 0.0, 1.0));
          cloudBright = mix(cloudBright, vec3(0.16, 0.21, 0.34), uNightFactor * 0.78);
          vec3 cloudDark = mix(vec3(0.48, 0.56, 0.66), vec3(0.07, 0.10, 0.18), uNightFactor * 0.85);
          vec3 cloudCol = mix(cloudDark, cloudBright, smoothstep(0.35, 0.75, n - (lit - n) * 1.6));
          col = mix(col, cloudCol, cloudMask * 0.85);
        }

        // Subtle starry night sky when Night factor high
        if (uNightFactor > 0.55 && h > 0.08) {
          vec2 starCell = floor(dir.xz / max(0.12, h) * 180.0);
          float starRand = hash21(starCell);
          if (starRand > 0.9965) {
            col += vec3(0.75, 0.85, 1.0) * smoothstep(0.55, 0.95, uNightFactor) * 0.9;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export interface CutawayMaterials {
  floor: THREE.MeshStandardMaterial;
  wall: THREE.MeshStandardMaterial;
  cabinet: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  sofa: THREE.MeshStandardMaterial;
  rug: THREE.MeshStandardMaterial;
  accentArt: THREE.MeshStandardMaterial;
  woodTrim: THREE.MeshStandardMaterial;
  pendantBulb: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  glassRail: THREE.MeshPhysicalMaterial;
  slabEdge: THREE.MeshStandardMaterial;
  bedding: THREE.MeshStandardMaterial;
  greenery: THREE.MeshStandardMaterial;
  plungeWater: THREE.MeshPhysicalMaterial;
}

export function createSharedCutawayMaterials(palette: FinishPalette): CutawayMaterials {
  const oakTex = createOakFloorTexture();
  const stoneTex = createTravertineStoneTexture();
  const rippleTex = createWaterRippleBumpTexture();

  return {
    floor: new THREE.MeshStandardMaterial({
      color: palette.floorColor,
      map: oakTex,
      roughness: 0.48,
      metalness: 0.06,
    }),
    wall: new THREE.MeshStandardMaterial({ color: palette.wallColor, roughness: 0.85, metalness: 0.02 }),
    cabinet: new THREE.MeshStandardMaterial({ color: palette.cabinetColor, roughness: 0.42, metalness: 0.14 }),
    stone: new THREE.MeshStandardMaterial({
      color: palette.stoneColor,
      map: stoneTex,
      roughness: 0.24,
      metalness: 0.08,
    }),
    sofa: new THREE.MeshStandardMaterial({ color: palette.sofaColor, roughness: 0.88, metalness: 0.02 }),
    rug: new THREE.MeshStandardMaterial({ color: palette.rugColor, roughness: 0.95 }),
    accentArt: new THREE.MeshStandardMaterial({ color: palette.accentArtColor, roughness: 0.6 }),
    woodTrim: new THREE.MeshStandardMaterial({
      color: palette.woodTrimColor,
      map: oakTex,
      roughness: 0.46,
      metalness: 0.06,
    }),
    pendantBulb: new THREE.MeshStandardMaterial({
      color: '#FFF4DE',
      emissive: '#FFB96E',
      emissiveIntensity: 1.65,
      roughness: 0.2,
    }),
    metal: new THREE.MeshStandardMaterial({ color: '#1E2128', roughness: 0.28, metalness: 0.82 }),
    glassRail: new THREE.MeshPhysicalMaterial({
      color: '#B5D4E8',
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      metalness: 0.12,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
    }),
    slabEdge: new THREE.MeshStandardMaterial({ color: '#171920', roughness: 0.6, metalness: 0.25 }),
    bedding: new THREE.MeshStandardMaterial({ color: '#ECE7DF', roughness: 0.9 }),
    greenery: new THREE.MeshStandardMaterial({ color: '#37613E', roughness: 0.78 }),
    plungeWater: createRealisticWaterMaterial(rippleTex),
  };
}

export function applyFinishToMaterials(mats: CutawayMaterials, palette: FinishPalette): void {
  mats.floor.color.set(palette.floorColor);
  mats.wall.color.set(palette.wallColor);
  mats.cabinet.color.set(palette.cabinetColor);
  mats.stone.color.set(palette.stoneColor);
  mats.sofa.color.set(palette.sofaColor);
  mats.rug.color.set(palette.rugColor);
  mats.accentArt.color.set(palette.accentArtColor);
  mats.woodTrim.color.set(palette.woodTrimColor);
}

function clearCutawayGroup(group: THREE.Group, interiorLights: THREE.PointLight[]): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
    }
  }
  interiorLights.length = 0;
}

function addCutawayBox(
  group: THREE.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  group.add(m);
  return m;
}

export function populateCanaryCutaway(
  group: THREE.Group,
  segmentId: SegmentId,
  mats: CutawayMaterials,
  interiorLights: THREE.PointLight[],
): void {
  clearCutawayGroup(group, interiorLights);

  const isElite = segmentId === '3bhk-elite';
  const isDeluxe = segmentId === '3bhk-deluxe';
  const is4Bhk = segmentId === '4bhk-luxury';
  const isPenthouse = segmentId === 'duplex-penthouse';

  const plateW = isPenthouse ? 10.6 : is4Bhk ? 10.2 : isElite ? 7.4 : isDeluxe ? 7.8 : 8.4;
  const plateD = isPenthouse ? 8.2 : is4Bhk ? 7.6 : isElite ? 6.4 : isDeluxe ? 6.8 : 7.3;
  const deckDepth = isPenthouse ? 1.95 : is4Bhk ? 1.65 : isElite ? 1.05 : isDeluxe ? 1.3 : 1.45;
  const interiorD = plateD - deckDepth;
  const halfW = plateW / 2;
  const wallH = isPenthouse ? 1.75 : 1.62;
  const deckCenterZ = interiorD / 2;
  const backZ = -deckDepth / 2 - interiorD / 2;
  const frontGlassZ = deckCenterZ - deckDepth / 2;
  const deckFrontZ = deckCenterZ + deckDepth / 2 - 0.05;

  addCutawayBox(group, plateW + 0.3, 0.24, plateD + 0.2, 0, -0.14, 0.2, mats.slabEdge);
  addCutawayBox(group, plateW, 0.06, interiorD, 0, 0, -deckDepth / 2, mats.floor);
  addCutawayBox(group, plateW, 0.06, deckDepth, 0, -0.01, deckCenterZ, mats.woodTrim);

  addCutawayBox(group, plateW + 0.1, wallH, 0.16, 0, wallH / 2, backZ, mats.wall);
  addCutawayBox(group, 0.16, wallH, interiorD, -halfW + 0.08, wallH / 2, -deckDepth / 2, mats.wall);
  addCutawayBox(group, 0.16, wallH, interiorD, halfW - 0.08, wallH / 2, -deckDepth / 2, mats.wall);

  const wingSplitZ = backZ + interiorD * 0.42;
  addCutawayBox(group, plateW * 0.33, wallH, 0.14, -halfW + plateW * 0.17, wallH / 2, wingSplitZ, mats.wall);
  addCutawayBox(group, plateW * 0.33, wallH, 0.14, halfW - plateW * 0.17, wallH / 2, wingSplitZ, mats.wall);
  addCutawayBox(group, plateW * 0.16, wallH, 0.14, 0, wallH / 2, wingSplitZ, mats.wall);

  if (is4Bhk) {
    addCutawayBox(group, 0.12, wallH, interiorD * 0.41, -halfW * 0.42, wallH / 2, (backZ + wingSplitZ) / 2, mats.wall);
    addCutawayBox(group, 0.12, wallH, interiorD * 0.41, 0, wallH / 2, (backZ + wingSplitZ) / 2, mats.wall);
    addCutawayBox(group, 0.12, wallH, interiorD * 0.41, halfW * 0.42, wallH / 2, (backZ + wingSplitZ) / 2, mats.wall);
  } else {
    addCutawayBox(group, 0.12, wallH, interiorD * 0.41, -halfW * 0.25, wallH / 2, (backZ + wingSplitZ) / 2, mats.wall);
    addCutawayBox(group, 0.12, wallH, interiorD * 0.41, halfW * 0.25, wallH / 2, (backZ + wingSplitZ) / 2, mats.wall);
  }

  addCutawayBox(group, plateW - 0.1, 0.05, 0.06, 0, wallH - 0.02, frontGlassZ, mats.metal);
  addCutawayBox(group, plateW - 0.1, wallH - 0.08, 0.03, 0, wallH / 2, frontGlassZ, mats.glassRail);
  addCutawayBox(group, plateW, 0.85, 0.04, 0, 0.44, deckFrontZ, mats.glassRail);
  addCutawayBox(group, plateW + 0.06, 0.05, 0.06, 0, 0.88, deckFrontZ, mats.metal);
  const railPosts = is4Bhk || isPenthouse ? 5 : 4;
  for (let i = -railPosts; i <= railPosts; i++) {
    addCutawayBox(group, 0.05, 0.88, 0.05, (i * (halfW - 0.15)) / railPosts, 0.44, deckFrontZ, mats.metal);
  }

  const livingCenterX = -halfW * 0.52;
  const livingCenterZ = (wingSplitZ + frontGlassZ) / 2;
  addCutawayBox(group, is4Bhk || isPenthouse ? 3.4 : 2.7, 0.025, 2.1, livingCenterX, 0.04, livingCenterZ, mats.rug);
  addCutawayBox(group, is4Bhk || isPenthouse ? 2.8 : 2.1, 0.32, 0.9, livingCenterX, 0.19, livingCenterZ + 0.55, mats.sofa);
  addCutawayBox(group, is4Bhk || isPenthouse ? 2.8 : 2.1, 0.42, 0.18, livingCenterX, 0.46, livingCenterZ + 0.92, mats.sofa);
  // Plush accent throw cushions
  addCutawayBox(group, 0.36, 0.26, 0.14, livingCenterX - 0.6, 0.44, livingCenterZ + 0.78, mats.accentArt);
  addCutawayBox(group, 0.36, 0.26, 0.14, livingCenterX + 0.6, 0.44, livingCenterZ + 0.78, mats.bedding);

  const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 24), mats.stone);
  coffee.position.set(livingCenterX, 0.3, livingCenterZ - 0.15);
  group.add(coffee);

  addCutawayBox(group, 2.0, 0.32, 0.4, livingCenterX, 0.18, wingSplitZ + 0.3, mats.cabinet);
  addCutawayBox(group, 1.4, 0.8, 0.05, livingCenterX, 0.92, wingSplitZ + 0.12, mats.metal);
  addCutawayBox(group, 0.04, 0.72, 0.62, -halfW + 0.19, 1.0, livingCenterZ - 0.1, mats.accentArt);

  const kitX = halfW * 0.48;
  addCutawayBox(group, 0.65, 0.78, 2.5, halfW - 0.42, 0.41, livingCenterZ - 0.25, mats.cabinet);
  addCutawayBox(group, 0.67, 0.06, 2.52, halfW - 0.42, 0.82, livingCenterZ - 0.25, mats.stone);
  addCutawayBox(group, is4Bhk || isPenthouse ? 2.4 : 1.95, 0.78, 0.88, kitX, 0.41, livingCenterZ - 0.4, mats.stone);

  for (let i = -1; i <= 1; i++) {
    const px = kitX + i * 0.56;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.85, 8), mats.metal);
    cord.position.set(px, 1.75, livingCenterZ - 0.4);
    group.add(cord);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), mats.pendantBulb);
    globe.position.set(px, 1.32, livingCenterZ - 0.4);
    group.add(globe);
  }

  const diningSeats = is4Bhk || isPenthouse ? 4 : 3;
  addCutawayBox(group, is4Bhk || isPenthouse ? 2.35 : 1.85, 0.07, 0.9, kitX - 0.15, 0.62, livingCenterZ + 0.85, mats.woodTrim);
  for (let i = 0; i < diningSeats; i++) {
    const cx = kitX - 0.15 + (i - (diningSeats - 1) / 2) * 0.52;
    addCutawayBox(group, 0.34, 0.42, 0.34, cx, 0.23, livingCenterZ + 0.44, mats.sofa);
    addCutawayBox(group, 0.34, 0.42, 0.34, cx, 0.23, livingCenterZ + 1.26, mats.sofa);
  }

  const rearZ = (backZ + wingSplitZ) / 2;
  const addBedSet = (bx: number, bedW = 1.65) => {
    addCutawayBox(group, bedW, 0.28, 1.85, bx, 0.16, rearZ, mats.woodTrim);
    addCutawayBox(group, bedW - 0.1, 0.22, 1.75, bx, 0.36, rearZ + 0.04, mats.bedding);
    addCutawayBox(group, bedW + 0.14, 0.82, 0.12, bx, 0.46, backZ + 0.18, mats.sofa);
  };

  if (is4Bhk) {
    addBedSet(-halfW * 0.72, 1.65);
    addBedSet(-halfW * 0.22, 1.45);
    addBedSet(halfW * 0.22, 1.45);
    addBedSet(halfW * 0.72, 1.45);
  } else if (isElite || isDeluxe) {
    addBedSet(-halfW * 0.62, 1.6);
    addBedSet(0, 1.38);
    addBedSet(halfW * 0.62, 1.38);
  } else {
    addBedSet(-halfW * 0.62, 1.72);
    addCutawayBox(group, 1.35, 0.62, 0.5, 0, 0.33, backZ + 0.38, mats.stone);
    addCutawayBox(group, 0.75, 0.44, 1.15, 0.25, 0.24, rearZ + 0.25, mats.stone);
    addCutawayBox(group, 1.6, 0.06, 0.65, halfW * 0.62, 0.62, backZ + 0.52, mats.woodTrim);
    addCutawayBox(group, 0.46, 0.52, 0.46, halfW * 0.62, 0.28, rearZ + 0.2, mats.sofa);
  }

  addCutawayBox(group, 0.68, 0.28, 0.7, -1.2, 0.17, deckCenterZ, mats.sofa);
  addCutawayBox(group, 0.68, 0.28, 0.7, 0.4, 0.17, deckCenterZ, mats.sofa);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.34, 14), mats.stone);
  pot.position.set(-halfW + 0.55, 0.2, deckCenterZ);
  const plant = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 14), mats.greenery);
  plant.position.set(-halfW + 0.55, 0.56, deckCenterZ);
  group.add(pot, plant);

  if (isPenthouse) {
    const upperY = 1.78;
    addCutawayBox(group, 2.5, 0.18, 1.35, halfW - 1.55, 0.06, deckCenterZ, mats.stone);
    addCutawayBox(group, 2.15, 0.12, 1.05, halfW - 1.55, 0.11, deckCenterZ, mats.plungeWater);
    for (let s = 0; s < 8; s++) {
      addCutawayBox(group, 0.95, 0.07, 0.34, 0.15, 0.22 + s * 0.2, livingCenterZ - 0.55 + s * 0.28, mats.woodTrim);
    }
    addCutawayBox(group, plateW * 0.96, 0.18, interiorD * 0.68, 0, upperY, backZ + interiorD * 0.34, mats.slabEdge);
    addCutawayBox(group, plateW * 0.94, 0.05, interiorD * 0.65, 0, upperY + 0.1, backZ + interiorD * 0.34, mats.floor);
    const mezzRailZ = backZ + interiorD * 0.66;
    addCutawayBox(group, plateW * 0.94, 0.76, 0.04, 0, upperY + 0.48, mezzRailZ, mats.glassRail);
    addCutawayBox(group, plateW * 0.94, 0.05, 0.06, 0, upperY + 0.87, mezzRailZ, mats.metal);
    addCutawayBox(group, plateW * 0.96, 1.45, 0.14, 0, upperY + 0.78, backZ + 0.1, mats.wall);
    addCutawayBox(group, 0.14, 1.45, interiorD * 0.64, -halfW + 0.22, upperY + 0.78, backZ + interiorD * 0.34, mats.wall);
    addCutawayBox(group, 0.14, 1.45, interiorD * 0.64, halfW - 0.22, upperY + 0.78, backZ + interiorD * 0.34, mats.wall);
    addCutawayBox(group, 0.12, 1.45, interiorD * 0.62, 0.2, upperY + 0.78, backZ + interiorD * 0.34, mats.wall);
    addCutawayBox(group, 2.05, 0.3, 2.1, -halfW * 0.48, upperY + 0.25, backZ + 1.45, mats.woodTrim);
    addCutawayBox(group, 1.9, 0.22, 1.95, -halfW * 0.48, upperY + 0.46, backZ + 1.5, mats.bedding);
    addCutawayBox(group, 2.2, 0.82, 0.12, -halfW * 0.48, upperY + 0.56, backZ + 0.28, mats.sofa);
    addCutawayBox(group, 2.2, 0.75, 0.72, halfW * 0.52, upperY + 0.48, backZ + 0.65, mats.cabinet);
    addCutawayBox(group, 2.24, 0.06, 0.76, halfW * 0.52, upperY + 0.88, backZ + 0.65, mats.stone);
    addCutawayBox(group, 2.1, 0.32, 0.85, halfW * 0.52, upperY + 0.26, backZ + 2.15, mats.sofa);

    const upperLight = new THREE.PointLight('#FFD29D', 3.4, 10);
    upperLight.position.set(0, upperY + 1.8, backZ + 1.6);
    group.add(upperLight);
    interiorLights.push(upperLight);
  }

  const l1 = new THREE.PointLight('#FFC078', 3.4, 10);
  l1.position.set(livingCenterX, 2.2, livingCenterZ);
  const l2 = new THREE.PointLight('#FFD199', 3.6, 10);
  l2.position.set(kitX, 2.1, livingCenterZ);
  const l3 = new THREE.PointLight('#FFBD7A', 2.8, 9);
  l3.position.set(-halfW * 0.4, 2.0, rearZ);
  group.add(l1, l2, l3);
  interiorLights.push(l1, l2, l3);
}

export function populateAssetCutaway(
  group: THREE.Group,
  style: CutawayStyle,
  variantIdx: number,
  mats: CutawayMaterials,
  interiorLights: THREE.PointLight[],
): void {
  if (style === 'apartment') {
    const segOrder: SegmentId[] = ['3bhk-elite', '3bhk-deluxe', '3bhk-luxury', '4bhk-luxury', 'duplex-penthouse'];
    populateCanaryCutaway(group, segOrder[Math.min(variantIdx, segOrder.length - 1)], mats, interiorLights);
    return;
  }

  clearCutawayGroup(group, interiorLights);
  const scaleFactor = 1 + Math.min(variantIdx, 4) * 0.14;

  if (style === 'villa-resort') {
    const w = 9.4 * scaleFactor * 0.88;
    const d = 7.4;
    addCutawayBox(group, w + 0.4, 0.28, d + 0.6, 0, -0.15, 0.2, mats.slabEdge);
    addCutawayBox(group, w, 0.06, d * 0.62, 0, 0, -d * 0.18, mats.floor);
    addCutawayBox(group, w, 0.06, d * 0.36, 0, -0.01, d * 0.3, mats.woodTrim);
    addCutawayBox(group, 3.2, 0.16, 1.8, w * 0.24, 0.04, d * 0.3, mats.stone);
    addCutawayBox(group, 2.9, 0.12, 1.5, w * 0.24, 0.09, d * 0.3, mats.plungeWater);
    addCutawayBox(group, 0.72, 0.26, 1.5, -w * 0.28, 0.14, d * 0.3, mats.sofa);
    addCutawayBox(group, 0.72, 0.26, 1.5, -w * 0.14, 0.14, d * 0.3, mats.sofa);
    addCutawayBox(group, w, 1.65, 0.16, 0, 0.82, -d * 0.49, mats.wall);
    addCutawayBox(group, 0.16, 1.65, d * 0.62, -w / 2 + 0.08, 0.82, -d * 0.18, mats.wall);
    addCutawayBox(group, 0.16, 1.65, d * 0.62, w / 2 - 0.08, 0.82, -d * 0.18, mats.wall);
    addCutawayBox(group, w - 0.2, 0.85, 0.04, 0, 0.44, d * 0.47, mats.glassRail);
    addCutawayBox(group, 2.8, 0.03, 2.0, -w * 0.2, 0.05, -0.1, mats.rug);
    addCutawayBox(group, 2.5, 0.35, 0.9, -w * 0.2, 0.2, 0.35, mats.sofa);
    addCutawayBox(group, 2.1, 0.75, 0.85, w * 0.22, 0.4, -0.25, mats.stone);
    addCutawayBox(group, 1.8, 0.32, 1.9, -w * 0.26, 0.18, -d * 0.32, mats.woodTrim);
    addCutawayBox(group, 1.68, 0.22, 1.8, -w * 0.26, 0.38, -d * 0.32, mats.bedding);
    addCutawayBox(group, 1.7, 0.32, 1.9, w * 0.25, 0.18, -d * 0.32, mats.woodTrim);
    addCutawayBox(group, 1.58, 0.22, 1.8, w * 0.25, 0.38, -d * 0.32, mats.bedding);
    // Warm pendant glow
    [-0.4, 0.4].forEach((ox) => {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), mats.pendantBulb);
      bulb.position.set(w * 0.22 + ox, 1.35, -0.25);
      group.add(bulb);
    });
  } else if (style === 'plot-villa') {
    const plotW = 7.4 * scaleFactor;
    const plotD = 8.4 * Math.min(scaleFactor, 1.35);
    addCutawayBox(group, plotW + 0.3, 0.2, plotD + 0.3, 0, -0.12, 0, mats.slabEdge);
    addCutawayBox(group, plotW, 0.08, plotD, 0, -0.02, 0, mats.greenery);
    addCutawayBox(group, plotW * 0.26, 0.09, plotD * 0.42, -plotW * 0.31, 0, plotD * 0.26, mats.stone);
    addCutawayBox(group, plotW, 0.42, 0.12, 0, 0.2, -plotD / 2 + 0.06, mats.wall);
    addCutawayBox(group, 0.12, 0.42, plotD, -plotW / 2 + 0.06, 0.2, 0, mats.wall);
    addCutawayBox(group, 0.12, 0.42, plotD, plotW / 2 - 0.06, 0.2, 0, mats.wall);
    addCutawayBox(group, 0.36, 0.72, 0.36, -plotW * 0.45, 0.36, plotD / 2 - 0.18, mats.woodTrim);
    addCutawayBox(group, 0.36, 0.72, 0.36, plotW * 0.45, 0.36, plotD / 2 - 0.18, mats.woodTrim);

    const vw = plotW * 0.64;
    const vd = plotD * 0.56;
    addCutawayBox(group, vw, 0.12, vd, 0.35, 0.06, -0.5, mats.floor);
    addCutawayBox(group, vw, 1.48, 0.14, 0.35, 0.82, -0.5 - vd / 2, mats.wall);
    addCutawayBox(group, 0.14, 1.48, vd, 0.35 - vw / 2, 0.82, -0.5, mats.wall);
    addCutawayBox(group, 0.14, 1.48, vd, 0.35 + vw / 2, 0.82, -0.5, mats.wall);
    addCutawayBox(group, vw - 0.2, 1.42, 0.04, 0.35, 0.8, -0.5 + vd / 2, mats.glassRail);
    addCutawayBox(group, vw * 0.38, 0.32, 0.85, -0.5, 0.28, 0.2, mats.sofa);
    addCutawayBox(group, 1.45, 0.3, 1.65, 1.1, 0.26, -1.2, mats.woodTrim);
    addCutawayBox(group, 1.35, 0.2, 1.55, 1.1, 0.46, -1.2, mats.bedding);
    // Pergola timber slats over villa roof
    for (let s = -2; s <= 2; s++) {
      addCutawayBox(group, vw + 0.35, 0.08, 0.22, 0.35, 1.62, -0.5 - vd * 0.22 + s * 0.48, mats.woodTrim);
    }
    [-plotW * 0.38, plotW * 0.38].forEach((tx, idx) => {
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), mats.greenery);
      canopy.position.set(tx, 0.88, idx === 0 ? -plotD * 0.28 : plotD * 0.28);
      group.add(canopy);
    });
  } else if (style === 'agro-pavilion') {
    const plotW = 8.4 * scaleFactor * 0.92;
    const plotD = 8.4 * Math.min(scaleFactor * 0.92, 1.25);
    addCutawayBox(group, plotW + 0.3, 0.22, plotD + 0.3, 0, -0.12, 0, mats.slabEdge);
    addCutawayBox(group, plotW, 0.08, plotD, 0, -0.02, 0, mats.greenery);
    addCutawayBox(group, plotW, 0.1, 0.7, 0, 0.02, -plotD * 0.42, mats.plungeWater);
    addCutawayBox(group, 4.6, 0.18, 4.2, 0, 0.12, 0.4, mats.woodTrim);
    addCutawayBox(group, 4.3, 1.5, 0.14, 0, 0.9, -1.55, mats.wall);
    addCutawayBox(group, 0.14, 1.5, 3.2, -2.08, 0.9, 0.05, mats.wall);
    addCutawayBox(group, 2.0, 0.34, 0.85, -0.6, 0.34, 0.3, mats.sofa);
    addCutawayBox(group, 1.5, 0.3, 1.75, 1.0, 0.32, -0.4, mats.woodTrim);
    addCutawayBox(group, 1.4, 0.2, 1.65, 1.0, 0.5, -0.4, mats.bedding);
    addCutawayBox(group, 2.2, 0.08, 1.1, -plotW * 0.28, 0.65, -plotD * 0.24, mats.metal);
    for (let tx = -plotW * 0.38; tx <= plotW * 0.38; tx += 2.1) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.9, 8), mats.woodTrim);
      trunk.position.set(tx, 0.45, plotD * 0.36);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 10), mats.greenery);
      crown.position.set(tx, 1.15, plotD * 0.36);
      group.add(trunk, crown);
    }
  } else if (style === 'office-retail') {
    const w = 8.6 * scaleFactor * 0.9;
    const d = 6.8;
    addCutawayBox(group, w + 0.3, 0.24, d + 0.3, 0, -0.14, 0, mats.slabEdge);
    addCutawayBox(group, w, 0.06, d, 0, 0, 0, mats.stone);
    addCutawayBox(group, w, 1.72, 0.16, 0, 0.86, -d / 2 + 0.08, mats.wall);
    addCutawayBox(group, 0.16, 1.72, d, -w / 2 + 0.08, 0.86, 0, mats.wall);
    addCutawayBox(group, w - 0.1, 1.65, 0.04, 0, 0.84, d / 2 - 0.08, mats.glassRail);
    addCutawayBox(group, 2.6, 0.82, 0.72, -w * 0.22, 0.42, d * 0.2, mats.cabinet);
    addCutawayBox(group, 2.66, 0.08, 0.76, -w * 0.22, 0.86, d * 0.2, mats.stone);
    addCutawayBox(group, 3.0, 0.08, 1.25, w * 0.22, 0.65, -0.6, mats.woodTrim);
    for (let i = -1; i <= 1; i++) {
      addCutawayBox(group, 0.36, 0.48, 0.36, w * 0.22 + i * 0.85, 0.26, -1.4, mats.sofa);
      addCutawayBox(group, 0.36, 0.48, 0.36, w * 0.22 + i * 0.85, 0.26, 0.2, mats.sofa);
    }
    addCutawayBox(group, 2.8, 0.06, 0.75, -w * 0.2, 0.62, -1.6, mats.stone);
    addCutawayBox(group, 2.2, 0.9, 0.06, -w * 0.2, 1.05, -d / 2 + 0.22, mats.accentArt);
  } else {
    const w = 9.4 * scaleFactor * 0.9;
    const d = 7.4;
    const hazardTex = createHazardStripeTexture();
    const safetyOrangeMat = new THREE.MeshStandardMaterial({ color: '#EA580C', roughness: 0.48, metalness: 0.35 });
    const forkliftYellowMat = new THREE.MeshStandardMaterial({ color: '#EAB308', roughness: 0.42, metalness: 0.25 });
    const tireRubberMat = new THREE.MeshStandardMaterial({ color: '#14171D', roughness: 0.92 });
    const hazardApronMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.6 });

    addCutawayBox(group, w + 0.35, 0.28, d + 0.45, 0, -0.15, 0, mats.slabEdge);
    addCutawayBox(group, w, 0.08, d * 0.76, 0, 0, -d * 0.1, mats.stone);
    addCutawayBox(group, w, 0.08, d * 0.24, 0, -0.16, d * 0.38, mats.metal);
    // Hazard chevron loading dock threshold stripe
    addCutawayBox(group, w, 0.04, 0.36, 0, 0.04, d * 0.27, hazardApronMat);
    addCutawayBox(group, w, 2.25, 0.16, 0, 1.12, -d * 0.48, mats.wall);
    addCutawayBox(group, 0.16, 2.25, d * 0.76, -w / 2 + 0.08, 1.12, -d * 0.1, mats.wall);

    // Structural steel H-columns + high-bay ceiling luminaires
    for (let cx = -w * 0.38; cx <= w * 0.38; cx += w * 0.38) {
      addCutawayBox(group, 0.18, 2.28, 0.18, cx, 1.14, -d * 0.42, mats.metal);
      const luminaire = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.24), mats.pendantBulb);
      luminaire.position.set(cx, 2.26, -0.6);
      group.add(luminaire);
    }

    // Heavy-duty steel pallet racking with vertical uprights & shrink-wrapped freight pallets
    for (let row = -1; row <= 1; row += 2) {
      const rz = -1.05 + row * 1.18;
      [-w * 0.32, 0.2, w * 0.38].forEach((ux) => {
        addCutawayBox(group, 0.1, 1.95, 0.88, ux, 0.98, rz, safetyOrangeMat);
      });
      for (let tier = 0; tier < 3; tier++) {
        addCutawayBox(group, w * 0.72, 0.07, 0.88, 0.2, 0.42 + tier * 0.6, rz, mats.metal);
        addCutawayBox(group, w * 0.26, 0.38, 0.64, -w * 0.12, 0.64 + tier * 0.6, rz, mats.woodTrim);
        addCutawayBox(group, w * 0.26, 0.38, 0.64, w * 0.22, 0.64 + tier * 0.6, rz, tier % 2 === 0 ? mats.accentArt : mats.cabinet);
      }
    }

    // Detailed yellow 3D Forklift positioned inside central warehouse aisle
    const fl = new THREE.Group();
    fl.position.set(-0.6, 0.04, 0.45);
    fl.rotation.y = 0.28;
    const flChassis = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 1.15), forkliftYellowMat);
    flChassis.position.set(0, 0.32, 0);
    const flCage = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.64, 0.68), mats.metal);
    flCage.position.set(0, 0.84, -0.08);
    const flMast = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.35, 0.12), mats.metal);
    flMast.position.set(0, 0.76, 0.62);
    const flLoad = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.44, 0.66), mats.woodTrim);
    flLoad.position.set(0, 0.46, 0.96);
    fl.add(flChassis, flCage, flMast, flLoad);
    [-0.36, 0.36].forEach((tx) => {
      [-0.38, 0.4].forEach((tz) => {
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12), tireRubberMat);
        t.rotation.z = Math.PI / 2;
        t.position.set(tx, 0.16, tz);
        fl.add(t);
      });
    });
    group.add(fl);

    // Docked insulated trailers outside loading shutters
    addCutawayBox(group, 1.45, 1.38, 2.85, -w * 0.24, 0.56, d * 0.32, mats.cabinet);
    addCutawayBox(group, 1.4, 1.32, 2.8, w * 0.16, 0.56, d * 0.32, mats.wall);
  }

  const lightA = new THREE.PointLight('#FFC988', 3.4, 12);
  lightA.position.set(-1.8, 2.6, 0.8);
  const lightB = new THREE.PointLight('#FFE0B5', 3.4, 12);
  lightB.position.set(1.8, 2.6, -0.8);
  group.add(lightA, lightB);
  interiorLights.push(lightA, lightB);
}

export interface BackdropMaterials {
  waterMaterial: THREE.MeshStandardMaterial;
  roadMat: THREE.MeshStandardMaterial;
  roadMarkMat: THREE.MeshStandardMaterial;
  parkLawnMat: THREE.MeshStandardMaterial;
  fairwayMat: THREE.MeshStandardMaterial;
  greenMat: THREE.MeshStandardMaterial;
  bunkerMat: THREE.MeshStandardMaterial;
  pondMat: THREE.MeshPhysicalMaterial;
  hillMat: THREE.MeshStandardMaterial;
  heroBorderMat: THREE.MeshStandardMaterial;
  rippleTex: THREE.CanvasTexture;
  trainMesh?: THREE.Mesh;
  strobeMats: THREE.MeshStandardMaterial[];
}

export function buildEnvironmentContext(
  scene: THREE.Scene,
  backdrop: EnvironmentBackdrop,
  heroBounds: { cx: number; cz: number; w: number; d: number },
  accentColor: string,
  coords: { lat: number; lng: number } = { lat: 28.4235, lng: 77.4888 },
): BackdropMaterials {
  const turfTex = createGrassTurfTexture();
  const stoneTex = createTravertineStoneTexture();
  const asphaltTex = createWeatheredAsphaltTexture();
  const satGroundTex = createAerialSatelliteGroundTexture(coords.lat, coords.lng);
  const rippleTex = createWaterRippleBumpTexture();
  const strobeMats: THREE.MeshStandardMaterial[] = [];

  const waterMaterial = new THREE.MeshStandardMaterial({
    color: '#A5B0BA',
    map: satGroundTex,
    roughness: 0.9,
    metalness: 0.04,
  });
  const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), waterMaterial);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.5;
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);

  const roadMat = new THREE.MeshStandardMaterial({
    color: '#1F242D',
    map: asphaltTex,
    bumpMap: asphaltTex,
    bumpScale: 0.035,
    roughness: 0.86,
  });
  const curbMat = new THREE.MeshStandardMaterial({ color: '#6E6B64', map: stoneTex, roughness: 0.78 });
  const roadMarkMat = new THREE.MeshStandardMaterial({
    color: '#9AA2AE',
    emissive: '#FFB56B',
    emissiveIntensity: 0.14,
    roughness: 0.7,
  });
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: '#FFF4DE',
    emissive: '#FFBA70',
    emissiveIntensity: 1.4,
  });
  const parkLawnMat = new THREE.MeshStandardMaterial({ color: '#1B4329', map: turfTex, roughness: 0.88 });
  const fairwayMat = new THREE.MeshStandardMaterial({ color: '#245934', map: turfTex, roughness: 0.84 });
  const greenMat = new THREE.MeshStandardMaterial({ color: '#337B44', roughness: 0.74 });
  const bunkerMat = new THREE.MeshStandardMaterial({ color: '#C6B392', roughness: 0.94 });
  const pondMat = createRealisticWaterMaterial(rippleTex);
  const hillMat = new THREE.MeshStandardMaterial({ color: '#1D3324', roughness: 0.92 });

  // Outer Arterial Road Grid + Raised Sidewalk Curbs + Pathway Bollards
  const northRoadZ = backdrop === 'himalayan-ganga' ? heroBounds.cz - heroBounds.d / 2 - 2 : heroBounds.cz - heroBounds.d / 2 - 18;
  [
    [heroBounds.cx - heroBounds.w / 2 - 4, heroBounds.cz, 3.8, 138, true],
    [heroBounds.cx + heroBounds.w / 2 + 4, heroBounds.cz + 6, 3.6, 124, true],
    [heroBounds.cx, heroBounds.cz + heroBounds.d / 2 + 4, 148, 4.0, false],
    [heroBounds.cx, northRoadZ, 152, 4.2, false],
  ].forEach(([rx, rz, rw, rd, isVert]) => {
    const roadMesh = new THREE.Mesh(new THREE.BoxGeometry(rw as number, 0.08, rd as number), roadMat);
    roadMesh.position.set(rx as number, -0.44, rz as number);
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);

    // Concrete curb edges
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(isVert ? (rw as number) + 0.6 : (rw as number), 0.06, isVert ? (rd as number) : (rd as number) + 0.6),
      curbMat,
    );
    curb.position.set(rx as number, -0.46, rz as number);
    scene.add(curb);

    // Dashed centerline markers
    const segs = 12;
    const len = isVert ? (rd as number) : (rw as number);
    for (let s = 0; s < segs; s++) {
      const offset = -len / 2 + 8 + (s * (len - 16)) / segs;
      const dash = new THREE.Mesh(
        new THREE.BoxGeometry(isVert ? 0.14 : 4.2, 0.095, isVert ? 4.2 : 0.14),
        roadMarkMat,
      );
      dash.position.set(isVert ? (rx as number) : (rx as number) + offset, -0.43, isVert ? (rz as number) + offset : (rz as number));
      scene.add(dash);
    }
  });

  // Hero Site Perimeter Outline + Bollard Lights
  const heroBorderMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.42,
    roughness: 0.4,
  });
  const bx1 = heroBounds.cx;
  const bz1 = heroBounds.cz;
  [
    [bx1, bz1 - heroBounds.d / 2, heroBounds.w, 0.3],
    [bx1, bz1 + heroBounds.d / 2, heroBounds.w, 0.3],
    [bx1 - heroBounds.w / 2, bz1, 0.3, heroBounds.d],
    [bx1 + heroBounds.w / 2, bz1, 0.3, heroBounds.d],
  ].forEach(([x, z, w, d]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), heroBorderMat);
    bar.position.set(x, -0.41, z);
    scene.add(bar);
  });
  [-heroBounds.w * 0.38, heroBounds.w * 0.38].forEach((ox) => {
    addBollardLamp(scene, bx1 + ox, -0.45, bz1 + heroBounds.d / 2 - 0.6, lampBulbMat);
    addBollardLamp(scene, bx1 + ox, -0.45, bz1 - heroBounds.d / 2 + 0.6, lampBulbMat);
  });

  let trainMesh: THREE.Mesh | undefined;

  if (backdrop === 'golf-park' || backdrop === 'park-front' || backdrop === 'yamuna-orchards') {
    const golfBase = new THREE.Mesh(new THREE.CircleGeometry(56, 48), parkLawnMat);
    golfBase.rotation.x = -Math.PI / 2;
    golfBase.position.set(20, -0.47, -36);
    golfBase.receiveShadow = true;
    scene.add(golfBase);

    [
      [14, -24, 24, 9, -0.4],
      [28, -36, 26, 9.5, 0.25],
      [4, -36, 20, 8, -0.75],
    ].forEach(([fx, fz, fw, fd, rot]) => {
      const strip = new THREE.Mesh(new THREE.CircleGeometry(1, 32), fairwayMat);
      strip.rotation.x = -Math.PI / 2;
      strip.rotation.z = rot;
      strip.scale.set(fw / 2, fd / 2, 1);
      strip.position.set(fx, -0.45, fz);
      scene.add(strip);
    });

    const lake = new THREE.Mesh(new THREE.CircleGeometry(6.2, 32), pondMat);
    lake.rotation.x = -Math.PI / 2;
    lake.scale.set(1.5, 0.9, 1);
    lake.position.set(18, -0.43, -24);
    scene.add(lake);

    const flagPoleMat = new THREE.MeshStandardMaterial({ color: '#F4F1EA', roughness: 0.3 });
    const flagClothMat = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.35 });
    [
      [12, -19],
      [27, -26],
      [21, -39],
    ].forEach(([gx, gz]) => {
      const g = new THREE.Mesh(new THREE.CircleGeometry(3.4, 24), greenMat);
      g.rotation.x = -Math.PI / 2;
      g.position.set(gx, -0.44, gz);
      const bunker = new THREE.Mesh(new THREE.CircleGeometry(1.5, 16), bunkerMat);
      bunker.rotation.x = -Math.PI / 2;
      bunker.scale.set(1.4, 0.8, 1);
      bunker.position.set(gx + 3.2, -0.43, gz + 1.2);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), flagPoleMat);
      pole.position.set(gx, 0.65, gz);
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.4, 0.05), flagClothMat);
      cloth.position.set(gx + 0.32, 1.55, gz);
      scene.add(g, bunker, pole, cloth);
    });

    addPalmTree(scene, 11, -0.45, -18, 1.25);
    addPalmTree(scene, 24, -0.45, -20, 1.1);
    addOakTree(scene, 5, -0.45, -28, 1.4);
    addOakTree(scene, 33, -0.45, -31, 1.5);
  }

  if (backdrop === 'cricket-academy') {
    const oval = new THREE.Mesh(new THREE.CircleGeometry(1, 36), fairwayMat);
    oval.rotation.x = -Math.PI / 2;
    oval.scale.set(12, 9.5, 1);
    oval.position.set(-28, -0.44, -22);
    const pitch = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.08, 1.3), bunkerMat);
    pitch.position.set(-28, -0.41, -22);
    scene.add(oval, pitch);
    [[-38, -28], [-18, -16]].forEach(([lx, lz]) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 8, 8), roadMat);
      mast.position.set(lx, 3.5, lz);
      const head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, 0.4), lampBulbMat);
      head.position.set(lx, 7.6, lz);
      scene.add(mast, head);
    });
  }

  if (backdrop === 'expressway-metro') {
    const viaduct = new THREE.Mesh(new THREE.BoxGeometry(155, 0.52, 2.6), curbMat);
    viaduct.position.set(0, 4.2, -32);
    scene.add(viaduct);
    [-45, -20, 5, 30, 55].forEach((px) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.95, 4.6, 0.95), curbMat);
      pier.position.set(px, 1.75, -32);
      scene.add(pier);
    });
    trainMesh = new THREE.Mesh(
      new THREE.BoxGeometry(18, 1.25, 1.45),
      new THREE.MeshStandardMaterial({
        color: '#38BDF8',
        emissive: '#0EA5E9',
        emissiveIntensity: 0.48,
        metalness: 0.6,
        roughness: 0.22,
      }),
    );
    trainMesh.position.set(-6, 5.1, -32);
    scene.add(trainMesh);
  }

  if (backdrop === 'jewar-airport') {
    const runway = new THREE.Mesh(new THREE.BoxGeometry(92, 0.16, 8.2), roadMat);
    runway.position.set(14, -0.42, -52);
    runway.rotation.y = -0.15;
    scene.add(runway);
    for (let r = -38; r <= 38; r += 7.6) {
      const centerStripe = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.18, 0.24), roadMarkMat);
      centerStripe.position.set(14 + r, -0.41, -52 + r * 0.15);
      centerStripe.rotation.y = -0.15;
      scene.add(centerStripe);

      const approachMat = new THREE.MeshStandardMaterial({
        color: r < -20 ? '#FF4D3A' : '#FFF4DE',
        emissive: r < -20 ? '#FF3B28' : '#FFBA70',
        emissiveIntensity: 1.75,
      });
      strobeMats.push(approachMat);
      const lightL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), approachMat);
      lightL.position.set(14 + r, -0.32, -52 + r * 0.15 - 3.6);
      const lightR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), approachMat);
      lightR.position.set(14 + r, -0.32, -52 + r * 0.15 + 3.6);
      scene.add(lightL, lightR);
    }
    // Air Traffic Control Tower + Radar Radome + Red Aviation Strobe
    const atcShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 15, 12), curbMat);
    atcShaft.position.set(42, 7.0, -56);
    const atcPod = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 1.4, 2.2, 12),
      new THREE.MeshStandardMaterial({ color: '#38BDF8', emissive: '#38BDF8', emissiveIntensity: 0.72 }),
    );
    atcPod.position.set(42, 14.8, -56);
    const radarSphere = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 14), curbMat);
    radarSphere.position.set(42, 17.0, -56);
    const atcBeaconMat = new THREE.MeshStandardMaterial({
      color: '#FF3B30',
      emissive: '#FF2A1A',
      emissiveIntensity: 2.2,
    });
    strobeMats.push(atcBeaconMat);
    const atcBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), atcBeaconMat);
    atcBeacon.position.set(42, 18.4, -56);
    scene.add(atcShaft, atcPod, radarSphere, atcBeacon);

    // Widebody cargo freighter parked on apron
    addParkedAirFreighter(scene, -16, -0.34, -46, -0.15, accentColor);
  }

  if (backdrop === 'ganga-riverfront' || backdrop === 'himalayan-ganga' || backdrop === 'yamuna-orchards') {
    const riverZ = backdrop === 'himalayan-ganga' ? -38 : -48;
    const river = new THREE.Mesh(new THREE.BoxGeometry(195, 0.16, 22), pondMat);
    river.position.set(0, -0.42, riverZ);
    if (backdrop !== 'himalayan-ganga') {
      river.rotation.y = 0.18;
    }
    scene.add(river);

    if (backdrop === 'himalayan-ganga') {
      // South Tapovan Stepped Riverbank Ghats & North Shore Bank
      for (let step = 0; step < 3; step++) {
        const ghat = new THREE.Mesh(new THREE.BoxGeometry(140, 0.35, 2.2), curbMat);
        ghat.position.set(0, 0.15 - step * 0.25, -24.5 - step * 1.4);
        ghat.receiveShadow = true;
        scene.add(ghat);
      }
      const northBank = new THREE.Mesh(new THREE.BoxGeometry(190, 0.65, 16), curbMat);
      northBank.position.set(0, -0.2, -57);
      scene.add(northBank);

      // Authentic Bajrang Setu Glass-Deck Suspension Bridge spanning South->North across the Ganga
      const bx = 10;
      const deckY = 2.8;
      const pylonZSouth = -31.5;
      const pylonZNorth = -44.5;
      const abutSouthZ = -24.5;
      const abutNorthZ = -51.5;

      const stonePortalMat = new THREE.MeshStandardMaterial({
        color: '#E6DEC8',
        map: stoneTex,
        roughness: 0.45,
      });
      const goldCrownMat = new THREE.MeshStandardMaterial({
        color: '#D9A84E',
        emissive: '#B8832E',
        emissiveIntensity: 0.22,
        metalness: 0.55,
        roughness: 0.3,
      });
      const glassDeckMat = new THREE.MeshPhysicalMaterial({
        color: '#8CE0FF',
        emissive: '#1D749E',
        emissiveIntensity: 0.32,
        transparent: true,
        opacity: 0.72,
        roughness: 0.08,
        clearcoat: 1.0,
      });
      const steelCableMat = new THREE.MeshStandardMaterial({
        color: '#D8DEE6',
        metalness: 0.85,
        roughness: 0.22,
      });

      // Bank Abutments
      [abutSouthZ, abutNorthZ].forEach((az) => {
        const abut = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.6, 2.6), stonePortalMat);
        abut.position.set(bx, 1.1, az);
        abut.castShadow = true;
        scene.add(abut);
      });

      // Continuous Bridge Deck + Side Walkways + Center Illuminated Glass Skywalk
      const deckLen = Math.abs(abutNorthZ - abutSouthZ) + 1.2;
      const deckCenterZ = (abutSouthZ + abutNorthZ) / 2;
      const baseDeck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.32, deckLen), stonePortalMat);
      baseDeck.position.set(bx, deckY, deckCenterZ);
      baseDeck.castShadow = true;
      const glassCenter = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.36, deckLen - 1), glassDeckMat);
      glassCenter.position.set(bx, deckY + 0.02, deckCenterZ);
      scene.add(baseDeck, glassCenter);

      // Twin Temple-Arched Suspension Pylon Towers standing on river caissons
      [pylonZSouth, pylonZNorth].forEach((pz) => {
        const caisson = new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.4, 3.0), curbMat);
        caisson.position.set(bx, -0.1, pz);
        scene.add(caisson);
        [-1.85, 1.85].forEach((lx) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.68, 12.2, 0.78), stonePortalMat);
          leg.position.set(bx + lx, 5.7, pz);
          leg.castShadow = true;
          scene.add(leg);
        });
        const midTie = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.65, 0.82), goldCrownMat);
        midTie.position.set(bx, 7.6, pz);
        const topCrown = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.85, 0.92), goldCrownMat);
        topCrown.position.set(bx, 11.4, pz);
        const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.4, 6), goldCrownMat);
        kalash.position.set(bx, 12.4, pz);
        scene.add(midTie, topCrown, kalash);
      });

      // Catenary Suspension Main Cables + Vertical Hanger Suspenders on both sides
      [-1.85, 1.85].forEach((sideX) => {
        const xPos = bx + sideX;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(xPos, deckY + 0.6, abutSouthZ),
          new THREE.Vector3(xPos, 6.8, (abutSouthZ + pylonZSouth) / 2),
          new THREE.Vector3(xPos, 11.6, pylonZSouth),
          new THREE.Vector3(xPos, 7.2, (pylonZSouth + pylonZNorth) / 2),
          new THREE.Vector3(xPos, 11.6, pylonZNorth),
          new THREE.Vector3(xPos, 6.8, (pylonZNorth + abutNorthZ) / 2),
          new THREE.Vector3(xPos, deckY + 0.6, abutNorthZ),
        ]);
        const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.085, 6, false), steelCableMat);
        scene.add(cable);

        // Vertical hanger cables along main river span & side spans
        const zPoints = [-26.5, -28.8, -33.6, -35.8, -38.0, -40.2, -42.4, -46.8, -49.2];
        zPoints.forEach((zp) => {
          const u = (zp - abutSouthZ) / (abutNorthZ - abutSouthZ);
          const pt = curve.getPoint(Math.max(0, Math.min(1, u)));
          const rodH = Math.max(0.4, pt.y - (deckY + 0.16));
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, rodH, 6), steelCableMat);
          rod.position.set(xPos, deckY + 0.16 + rodH / 2, zp);
          scene.add(rod);
        });
      });
    }
  }

  if (backdrop === 'shivalik-hills' || backdrop === 'himalayan-ganga') {
    const zShift = backdrop === 'himalayan-ganga' ? -22 : -4;
    const ridgeGeom = new THREE.PlaneGeometry(230, 88, 56, 26);
    ridgeGeom.rotateX(-Math.PI / 2);
    const posAttr = ridgeGeom.attributes.position;
    const colors: number[] = [];
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const ridgeEnv = Math.max(0, 1 - Math.abs(vz) / 42);
      const h1 = Math.sin(vx * 0.045) * Math.cos(vz * 0.08) * 14.0;
      const h2 = Math.sin(vx * 0.11 + 1.4) * Math.sin(vz * 0.15 + 0.8) * 6.5;
      const h3 = Math.cos(vx * 0.23 + vz * 0.19) * 2.4;
      const elev = Math.max(0, ridgeEnv * (11.5 + h1 + h2 + h3));
      posAttr.setY(i, elev - 0.55);
      // Pine green lower slopes -> slate rocky alpine peaks
      const rockMix = Math.min(1, Math.max(0, (elev - 11) / 14));
      colors.push(
        THREE.MathUtils.lerp(0.11, 0.28, rockMix),
        THREE.MathUtils.lerp(0.22, 0.29, rockMix),
        THREE.MathUtils.lerp(0.15, 0.31, rockMix),
      );
    }
    ridgeGeom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    ridgeGeom.computeVertexNormals();
    const mountainMesh = new THREE.Mesh(
      ridgeGeom,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true }),
    );
    mountainMesh.position.set(0, 0, -68 + zShift);
    mountainMesh.receiveShadow = true;
    scene.add(mountainMesh);
  }

  // Atmospheric Outer Horizon Metropolitan Skyline Silhouettes for realistic aerial perspective
  const horizonBlockMat = new THREE.MeshStandardMaterial({
    color: '#202631',
    roughness: 0.68,
    metalness: 0.25,
  });
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2 + 0.22;
    const rad = 86 + (i % 3) * 16;
    const bx = Math.cos(ang) * rad;
    const bz = Math.sin(ang) * rad;
    if (backdrop === 'jewar-airport' && bz < -30) continue;
    const bh = 6 + ((i * 13) % 14);
    const bw = 4.5 + (i % 4) * 1.4;
    const bd = 4.0 + ((i + 1) % 3) * 1.2;
    const block = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), horizonBlockMat);
    block.position.set(bx, bh / 2 - 0.5, bz);
    block.rotation.y = ang * 0.5;
    scene.add(block);
  }

  return {
    waterMaterial,
    roadMat,
    roadMarkMat,
    parkLawnMat,
    fairwayMat,
    greenMat,
    bunkerMat,
    pondMat,
    hillMat,
    heroBorderMat,
    rippleTex,
    trainMesh,
    strobeMats,
  };
}

export interface NeighbourMaterialRef {
  windowMat: THREE.MeshStandardMaterial;
  bodyMat: THREE.MeshStandardMaterial;
  podiumMat: THREE.MeshStandardMaterial;
}

export function buildDynamicNeighbours(
  scene: THREE.Scene,
  names: string[],
  profile: Project3DProfile,
  windowTex: THREE.CanvasTexture,
  parkLawnMat: THREE.MeshStandardMaterial,
): { clusters: Neighbour3DCluster[]; matRefs: NeighbourMaterialRef[] } {
  const spots: [number, number][] =
    profile.backdrop === 'himalayan-ganga'
      ? [
          [-44, -6],
          [-42, 22],
          [44, -8],
          [46, 20],
          [-24, 34],
        ]
      : [
          [-42, -8],
          [-22, -46],
          [46, -40],
          [50, 12],
          [-34, 38],
        ];
  const matRefs: NeighbourMaterialRef[] = [];
  const clusters: Neighbour3DCluster[] = [];

  names.slice(0, spots.length).forEach((name, idx) => {
    const [cx, cz] = spots[idx];
    const windowMat = new THREE.MeshPhysicalMaterial({
      color: '#192938',
      map: windowTex,
      emissiveMap: windowTex,
      emissive: new THREE.Color('#FFD9A6'),
      emissiveIntensity: 0.24,
      roughness: 0.14,
      metalness: 0.45,
      clearcoat: 1.0,
      envMapIntensity: 1.25,
    });
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#9BA2AB', roughness: 0.65, metalness: 0.12 });
    const podiumMat = new THREE.MeshStandardMaterial({ color: '#393E47', roughness: 0.78 });
    matRefs.push({ windowMat, bodyMat, podiumMat });

    const group = new THREE.Group();
    group.position.set(cx, -0.5, cz);
    const podium = new THREE.Mesh(new THREE.BoxGeometry(16, 0.55, 14), podiumMat);
    podium.position.y = 0.27;
    const court = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.58, 7.5), parkLawnMat);
    court.position.y = 0.28;
    group.add(podium, court);

    const towerCount = profile.archetype === 'plotted-township' || profile.archetype === 'logistics-warehouse' ? 4 : 5;
    let peakH = 11;
    for (let t = 0; t < towerCount; t++) {
      const ang = (t / towerCount) * Math.PI * 2 + idx * 0.5;
      const h = profile.archetype === 'logistics-warehouse' ? 5.5 : 8.5 + ((t * 17 + idx * 11) % 6);
      peakH = Math.max(peakH, h);
      const tx = Math.cos(ang) * 5.6;
      const tz = Math.sin(ang) * 4.5;
      const mass = new THREE.Mesh(new THREE.BoxGeometry(2.6, h, 2.3), [
        windowMat,
        windowMat,
        bodyMat,
        bodyMat,
        windowMat,
        windowMat,
      ]);
      mass.position.set(tx, 0.52 + h / 2, tz);
      mass.castShadow = true;
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.25, 2.5), bodyMat);
      parapet.position.set(tx, 0.52 + h + 0.12, tz);
      group.add(mass, parapet);
    }

    scene.add(group);
    clusters.push({
      id: `nearby-${idx}`,
      name,
      subtitle: 'Adjacent Hub · 3D',
      pos: [cx, cz],
      labelPos: [cx, peakH + 2.2, cz],
      towerCount,
    });
  });

  return { clusters, matRefs };
}

/**
 * Renders the Genplan dashed gold (`#D6B47C`) 3D perimeter circle ring + subtle translucent disc
 * centered on the hero complex, dynamically scaled by the user's Nearby km radius slider.
 */
export function createNearbyRadiusRingController(
  scene: THREE.Scene,
  cx: number,
  cz: number,
): (radiusKm: number | null) => void {
  const ringGroup = new THREE.Group();
  ringGroup.position.set(cx, -0.34, cz);
  ringGroup.visible = false;

  const discMat = new THREE.MeshBasicMaterial({
    color: '#D6B47C',
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 72), discMat);
  disc.rotation.x = -Math.PI / 2;
  ringGroup.add(disc);

  const dashPoints: THREE.Vector3[] = [];
  const segCount = 96;
  for (let i = 0; i < segCount; i++) {
    const a1 = (i / segCount) * Math.PI * 2;
    const a2 = ((i + 0.55) / segCount) * Math.PI * 2;
    dashPoints.push(new THREE.Vector3(Math.cos(a1), 0.05, Math.sin(a1)));
    dashPoints.push(new THREE.Vector3(Math.cos(a2), 0.05, Math.sin(a2)));
  }
  const dashGeom = new THREE.BufferGeometry().setFromPoints(dashPoints);
  const dashMat = new THREE.LineBasicMaterial({ color: '#D6B47C', transparent: true, opacity: 0.88 });
  const dashRing = new THREE.LineSegments(dashGeom, dashMat);
  ringGroup.add(dashRing);
  scene.add(ringGroup);

  return (radiusKm: number | null) => {
    if (radiusKm === null || radiusKm <= 0) {
      ringGroup.visible = false;
      return;
    }
    ringGroup.visible = true;
    // Map 0.5..3.0 km cleanly to 3D world radius (28..78m) framing hero + surroundings
    const worldRadius = THREE.MathUtils.clamp(22 + radiusKm * 18, 28, 82);
    ringGroup.scale.set(worldRadius, 1, worldRadius);
  };
}

/** Smooth 3-stop Daylight -> Golden Sunset -> Starry Twilight Night lighting interpolator for curved sun slider. */
export function interpolateTimeOfDayLighting(
  tRaw: number,
  skyMaterial: THREE.ShaderMaterial,
  scene: THREE.Scene,
  hemiLight: THREE.HemisphereLight,
  sunLight: THREE.DirectionalLight,
  fillLight: THREE.DirectionalLight,
): { isEveningLike: boolean; sunElevationFactor: number } {
  const t = THREE.MathUtils.clamp(tRaw, 0, 1);
  // 0.0 = Daylight, 0.45 = Golden Sunset, 1.0 = Deep Night
  const dayTop = new THREE.Color('#4B86C4');
  const sunsetTop = new THREE.Color('#0E162B');
  const nightTop = new THREE.Color('#050812');

  const dayMid = new THREE.Color('#A7C9E6');
  const sunsetMid = new THREE.Color('#462E43');
  const nightMid = new THREE.Color('#0D1629');

  const dayHor = new THREE.Color('#EFE7D6');
  const sunsetHor = new THREE.Color('#E08346');
  const nightHor = new THREE.Color('#192842');

  const dayBot = new THREE.Color('#2E4252');
  const sunsetBot = new THREE.Color('#0B0E14');
  const nightBot = new THREE.Color('#06080D');

  const dayFog = new THREE.Color('#C5D8E6');
  const sunsetFog = new THREE.Color('#1B1D2B');
  const nightFog = new THREE.Color('#080C16');

  const u = t <= 0.48 ? t / 0.48 : (t - 0.48) / 0.52;
  if (t <= 0.48) {
    skyMaterial.uniforms.uTopColor.value.copy(dayTop).lerp(sunsetTop, u);
    skyMaterial.uniforms.uMidColor.value.copy(dayMid).lerp(sunsetMid, u);
    skyMaterial.uniforms.uHorizonColor.value.copy(dayHor).lerp(sunsetHor, u);
    skyMaterial.uniforms.uBottomColor.value.copy(dayBot).lerp(sunsetBot, u);
    scene.fog = new THREE.FogExp2(dayFog.clone().lerp(sunsetFog, u), THREE.MathUtils.lerp(0.0022, 0.0034, u));
    hemiLight.color.copy(new THREE.Color('#DCE9F7')).lerp(new THREE.Color('#8BA6D1'), u);
    hemiLight.intensity = THREE.MathUtils.lerp(1.42, 1.15, u);
    sunLight.color.copy(new THREE.Color('#FFF6E3')).lerp(new THREE.Color('#FFB270'), u);
    sunLight.intensity = THREE.MathUtils.lerp(2.7, 2.35, u);
    fillLight.intensity = THREE.MathUtils.lerp(1.05, 0.9, u);
  } else {
    skyMaterial.uniforms.uTopColor.value.copy(sunsetTop).lerp(nightTop, u);
    skyMaterial.uniforms.uMidColor.value.copy(sunsetMid).lerp(nightMid, u);
    skyMaterial.uniforms.uHorizonColor.value.copy(sunsetHor).lerp(nightHor, u);
    skyMaterial.uniforms.uBottomColor.value.copy(sunsetBot).lerp(nightBot, u);
    scene.fog = new THREE.FogExp2(sunsetFog.clone().lerp(nightFog, u), THREE.MathUtils.lerp(0.0034, 0.0045, u));
    hemiLight.color.copy(new THREE.Color('#8BA6D1')).lerp(new THREE.Color('#476296'), u);
    hemiLight.intensity = THREE.MathUtils.lerp(1.15, 0.85, u);
    sunLight.color.copy(new THREE.Color('#FFB270')).lerp(new THREE.Color('#6F8FC9'), u);
    sunLight.intensity = THREE.MathUtils.lerp(2.35, 1.25, u);
    fillLight.intensity = THREE.MathUtils.lerp(0.9, 0.65, u);
  }

  const nightAmt = t <= 0.48 ? u * 0.35 : 0.35 + u * 0.65;
  if (skyMaterial.uniforms.uNightFactor) {
    skyMaterial.uniforms.uNightFactor.value = nightAmt;
  }

  // Sun arc movement across sky + sky dome solar scatter sync
  const sunAngle = THREE.MathUtils.lerp(0.95, 0.16, t);
  const sunPos = new THREE.Vector3(
    THREE.MathUtils.lerp(-22, -46, t),
    8 + Math.sin(sunAngle) * 32,
    THREE.MathUtils.lerp(24, -44, t),
  );
  sunLight.position.copy(sunPos);
  if (skyMaterial.uniforms.uSunDir) {
    skyMaterial.uniforms.uSunDir.value.copy(sunPos).normalize();
  }

  return { isEveningLike: t > 0.28, sunElevationFactor: 1 - t };
}
