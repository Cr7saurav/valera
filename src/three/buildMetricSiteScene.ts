import * as THREE from 'three';
import type { PropertyDigitalTwinRecord, TwinStructureSpec } from '@/lib/project3dRecords';
import {
  buildStreetscapeDetails,
  createFacadeEmissiveTexture,
  createFacadeMullionTexture,
} from '@/three/buildStreetscapeDetails';

export interface MetricFloorEntry {
  structureId: string;
  floorNumber: number;
  mesh: THREE.Mesh;
  outlineMesh: THREE.LineSegments;
  baseColor: string;
  baseEmissive: string;
  windowGlowMat?: THREE.MeshStandardMaterial;
}

export interface MetricSiteSceneBundle {
  siteRoot: THREE.Group;
  interactiveMeshes: THREE.Mesh[];
  entries: MetricFloorEntry[];
  conceptVillaGroup: THREE.Group;
  waterRippleTex: THREE.CanvasTexture;
  highlightSelection: (structureId: string | null, floorNumber: number) => void;
  setTimeOfDay: (t: number) => void;
  setConceptVillaVisible: (visible: boolean) => void;
  dispose: () => void;
}

function createWindowGlassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1E272E';
    ctx.fillRect(0, 0, 512, 256);
    const cols = 10;
    const rows = 4;
    const cw = 512 / cols;
    const ch = 256 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const seed = Math.sin((r + 1) * 31.7 + (c + 1) * 71.3) * 43758.54;
        const rnd = seed - Math.floor(seed);
        if (rnd > 0.68) {
          const g = ctx.createLinearGradient(0, r * ch, 0, (r + 1) * ch);
          g.addColorStop(0, '#F5CE93');
          g.addColorStop(1, '#9E6E3B');
          ctx.fillStyle = g;
        } else {
          const g = ctx.createLinearGradient(0, r * ch, 0, (r + 1) * ch);
          g.addColorStop(0, '#2B4254');
          g.addColorStop(1, '#192936');
          ctx.fillStyle = g;
        }
        ctx.fillRect(c * cw + 4, r * ch + 5, cw - 8, ch - 10);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStonePlasterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#E8DFCF';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const x = (i * 97) % 256;
      const y = (i * 163) % 256;
      const delta = (i % 14) - 7;
      ctx.fillStyle = `rgb(${232 + delta},${223 + delta},${207 + delta})`;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.strokeStyle = 'rgba(110,95,75,0.08)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWaterRippleTex(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      for (let x = 0; x < 256; x += 4) {
        const w = Math.sin(x * 0.14 + Math.cos(y * 0.12) * 1.4) + Math.cos(y * 0.18);
        const v = Math.round(128 + w * 28);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function addMetricTree(
  parent: THREE.Group,
  x: number,
  z: number,
  speciesIdx: number,
  scale = 1,
  uplightMat?: THREE.MeshBasicMaterial,
): void {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = (x * 1.3 + z * 0.7) % (Math.PI * 2);

  const barkMat = new THREE.MeshStandardMaterial({ color: '#543D2D', roughness: 0.92 });
  const soilMat = new THREE.MeshStandardMaterial({ color: '#3B3025', roughness: 0.95 });
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.95 * scale, 1.05 * scale, 0.16, 10), soilMat);
  soil.position.y = 0.08;
  soil.receiveShadow = true;
  grp.add(soil);

  if (uplightMat) {
    const uplight = new THREE.Mesh(new THREE.RingGeometry(0.45 * scale, 1.55 * scale, 14), uplightMat);
    uplight.rotation.x = -Math.PI / 2;
    uplight.position.y = 0.2;
    grp.add(uplight);
  }

  if (speciesIdx % 3 === 0) {
    // Multi-canopy orchard shade tree (mango / kadamba)
    const canopyColors = ['#2A5530', '#35663A', '#41713F'];
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.36 * scale, 3.2 * scale, 8), barkMat);
    trunk.position.y = 1.6 * scale;
    trunk.castShadow = true;
    grp.add(trunk);
    [
      [0, 4.1, 0, 2.3],
      [-1.1, 3.4, 0.8, 1.65],
      [1.15, 3.6, -0.7, 1.55],
      [0.2, 5.1, 0.3, 1.4],
    ].forEach(([cx, cy, cz, r], i) => {
      const m = new THREE.MeshStandardMaterial({ color: canopyColors[i % canopyColors.length], roughness: 0.86 });
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(r * scale, 1), m);
      leaf.position.set(cx * scale, cy * scale, cz * scale);
      leaf.castShadow = true;
      grp.add(leaf);
    });
  } else if (speciesIdx % 3 === 1) {
    // Upright Ashoka / Botanical Cypress tree along paths
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.24 * scale, 2.2 * scale, 7), barkMat);
    trunk.position.y = 1.1 * scale;
    trunk.castShadow = true;
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry(1.45 * scale, 5.8 * scale, 9),
      new THREE.MeshStandardMaterial({ color: '#244A2B', roughness: 0.88 }),
    );
    crown.position.y = 4.5 * scale;
    crown.castShadow = true;
    grp.add(trunk, crown);
  } else {
    // Poolside Royal Palm
    const segs = 4;
    for (let s = 0; s < segs; s++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.21 * scale, 1.5 * scale, 7), barkMat);
      seg.position.set(s * 0.12 * scale, 0.75 * scale + s * 1.42 * scale, 0);
      seg.castShadow = true;
      grp.add(seg);
    }
    const frondMat = new THREE.MeshStandardMaterial({ color: '#336B3D', roughness: 0.76, side: THREE.DoubleSide });
    for (let f = 0; f < 6; f++) {
      const ang = (f / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.42 * scale, 0.08 * scale, 2.5 * scale), frondMat);
      leaf.position.set(
        (0.36 + Math.cos(ang) * 1.1) * scale,
        6.1 * scale,
        Math.sin(ang) * 1.1 * scale,
      );
      leaf.rotation.y = -ang + Math.PI / 2;
      leaf.rotation.x = 0.25;
      grp.add(leaf);
    }
  }

  parent.add(grp);
}

/**
 * Constructs a faithful 1:1 metre architectural & landscape 3D group (`siteRoot`) rotated by `record.bearingDeg`
 * so the same geometry powers BOTH the standalone `Aerial` studio canvas AND the georeferenced MapLibre `CustomLayer`.
 */
export function buildMetricSiteScene(
  record: PropertyDigitalTwinRecord,
  options?: { accentColor?: string; enableShadows?: boolean },
): MetricSiteSceneBundle {
  const enableShadows = options?.enableShadows ?? true;
  const siteRoot = new THREE.Group();
  // Rotate clockwise by bearingDeg around +Y (-bearingRad in right-handed Y-up: -Z North -> +bearing NNE/E)
  siteRoot.rotation.y = (-record.bearingDeg * Math.PI) / 180;

  const stoneTex = createStonePlasterTexture();
  const glassTex = createWindowGlassTexture();
  const waterRippleTex = createWaterRippleTex();

  const warmLimestoneMat = new THREE.MeshStandardMaterial({
    color: '#DDD1BE',
    map: stoneTex,
    roughness: 0.62,
    metalness: 0.06,
  });
  const warmSandstoneMat = new THREE.MeshStandardMaterial({
    color: '#C7B094',
    map: stoneTex,
    roughness: 0.68,
    metalness: 0.05,
  });
  const spanishTerracottaMat = new THREE.MeshStandardMaterial({
    color: '#8D5840',
    roughness: 0.72,
    metalness: 0.06,
  });
  const spanishClubGreenRoofMat = new THREE.MeshStandardMaterial({
    color: '#2A4E37',
    roughness: 0.68,
    metalness: 0.08,
  });
  const glassRecessMat = new THREE.MeshPhysicalMaterial({
    color: '#5B6C74',
    map: glassTex,
    emissiveMap: glassTex,
    emissive: new THREE.Color('#E8B574'),
    emissiveIntensity: 0.22,
    roughness: 0.24,
    metalness: 0.28,
    clearcoat: 0.4,
  });
  const poolWaterMat = new THREE.MeshPhysicalMaterial({
    color: '#248CA3',
    emissive: '#0B3E52',
    emissiveIntensity: 0.22,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    bumpMap: waterRippleTex,
    bumpScale: 0.06,
  });

  // Site Parcel Base Polygon (from exact boundaryLocalM!)
  const siteShape = new THREE.Shape();
  record.boundaryLocalM.forEach(([x, z], idx) => {
    if (idx === 0) siteShape.moveTo(x, -z);
    else siteShape.lineTo(x, -z);
  });
  siteShape.closePath();

  const parcelGeom = new THREE.ShapeGeometry(siteShape);
  parcelGeom.rotateX(-Math.PI / 2);
  const lawnMat = new THREE.MeshStandardMaterial({ color: '#2E4C2D', roughness: 0.9 });
  const parcelMesh = new THREE.Mesh(parcelGeom, lawnMat);
  parcelMesh.position.y = 0.05;
  parcelMesh.receiveShadow = enableShadows;
  siteRoot.add(parcelMesh);

  // Lazy-created curtain-wall mullion & warm window-emissive textures shared across towers
  let sharedMullionTex: THREE.CanvasTexture | null = null;
  let sharedEmissiveTex: THREE.CanvasTexture | null = null;
  const getFacadeMullionTex = (): THREE.CanvasTexture => {
    if (!sharedMullionTex) sharedMullionTex = createFacadeMullionTexture();
    return sharedMullionTex;
  };
  const getFacadeEmissiveTex = (): THREE.CanvasTexture => {
    if (!sharedEmissiveTex) sharedEmissiveTex = createFacadeEmissiveTexture();
    return sharedEmissiveTex;
  };

  // Clean subtle champagne gold / limestone boundary curb around verified parcel
  const perimeterPts = record.boundaryLocalM.map(([x, z]) => new THREE.Vector3(x, 0.45, z));
  perimeterPts.push(perimeterPts[0].clone());
  const perimLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(perimeterPts),
    new THREE.LineBasicMaterial({ color: '#D6B47C', transparent: true, opacity: 0.72 }),
  );
  siteRoot.add(perimLine);

  // Peripheral internal fire-tender drive loop inside Pious Orchards boundary (or standard driveway loop)
  if (record.boundaryLocalM.length >= 4) {
    const driveMat = new THREE.MeshStandardMaterial({ color: '#393B40', roughness: 0.88 });
    const xs = record.boundaryLocalM.map((p) => p[0]);
    const zs = record.boundaryLocalM.map((p) => p[1]);
    const minX = Math.min(...xs) + 5;
    const maxX = Math.max(...xs) - 5;
    const minZ = Math.min(...zs) + 6;
    const maxZ = Math.max(...zs) - 6;
    const spanX = maxX - minX;
    const spanZ = maxZ - minZ;

    [
      [0, minZ, spanX, 4.5],
      [0, maxZ, spanX, 4.5],
      [minX, 0, 4.5, spanZ],
      [maxX, 0, 4.5, spanZ],
    ].forEach(([dx, dz, dw, dd]) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.14, dd), driveMat);
      strip.position.set(dx, 0.1, dz);
      strip.receiveShadow = enableShadows;
      siteRoot.add(strip);
    });
  }

  // Amenities (Swimming pool, Sunken Amphitheatre, Hedge Maze, Sports Courts, Central Gardens)
  record.amenities.forEach((am) => {
    const [ax, az] = am.localPosM;
    if (am.kind === 'pool') {
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(am.widthM + 4, 0.4, am.depthM + 4),
        warmLimestoneMat,
      );
      deck.position.set(ax, 0.25, az);
      deck.receiveShadow = enableShadows;
      const water = new THREE.Mesh(
        new THREE.BoxGeometry(am.widthM, 0.24, am.depthM),
        poolWaterMat,
      );
      water.position.set(ax, 0.38, az);
      siteRoot.add(deck, water);
    } else if (am.kind === 'amphitheatre') {
      for (let ring = 0; ring < 3; ring++) {
        const r = am.widthM * (0.48 - ring * 0.11);
        const step = new THREE.Mesh(
          new THREE.CylinderGeometry(r, r + 0.8, 0.45 + ring * 0.35, 24),
          ring % 2 === 0 ? warmLimestoneMat : warmSandstoneMat,
        );
        step.position.set(ax, 0.25 + ring * 0.18, az);
        step.receiveShadow = enableShadows;
        siteRoot.add(step);
      }
      const centerStage = new THREE.Mesh(
        new THREE.CylinderGeometry(am.widthM * 0.18, am.widthM * 0.18, 0.3, 20),
        spanishTerracottaMat,
      );
      centerStage.position.set(ax, 0.35, az);
      siteRoot.add(centerStage);
    } else if (am.kind === 'maze') {
      const mazeMat = new THREE.MeshStandardMaterial({ color: '#1F4222', roughness: 0.9 });
      for (let r = -2; r <= 2; r++) {
        const hedge = new THREE.Mesh(new THREE.BoxGeometry(am.widthM * 0.86, 1.2, 1.4), mazeMat);
        hedge.position.set(ax, 0.65, az + r * 3.1);
        hedge.castShadow = enableShadows;
        siteRoot.add(hedge);
      }
      for (let c = -1; c <= 1; c += 2) {
        const cross = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, am.depthM * 0.72), mazeMat);
        cross.position.set(ax + c * 4.2, 0.65, az);
        cross.castShadow = enableShadows;
        siteRoot.add(cross);
      }
    } else if (am.kind === 'basketball' || am.kind === 'tennis' || am.kind === 'badminton' || am.kind === 'cricket') {
      const courtCol =
        am.kind === 'basketball'
          ? '#8A3E2E'
          : am.kind === 'tennis'
            ? '#2A594B'
            : am.kind === 'badminton'
              ? '#34586E'
              : '#A88E68';
      const pad = new THREE.Mesh(
        new THREE.BoxGeometry(am.widthM, 0.22, am.depthM),
        new THREE.MeshStandardMaterial({ color: courtCol, roughness: 0.84 }),
      );
      pad.position.set(ax, 0.18, az);
      pad.receiveShadow = enableShadows;
      siteRoot.add(pad);
    } else if (am.kind === 'orchard-lawn') {
      const pathMat = new THREE.MeshStandardMaterial({ color: '#BFA98B', roughness: 0.85 });
      const splineCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ax - 8, 0.2, az - am.depthM * 0.42),
        new THREE.Vector3(ax + 10, 0.2, az - am.depthM * 0.1),
        new THREE.Vector3(ax - 6, 0.2, az + am.depthM * 0.22),
        new THREE.Vector3(ax + 6, 0.2, az + am.depthM * 0.44),
      ]);
      const trailGeom = new THREE.TubeGeometry(splineCurve, 28, 1.4, 6, false);
      trailGeom.scale(1, 0.12, 1);
      const trail = new THREE.Mesh(trailGeom, pathMat);
      siteRoot.add(trail);
    }
  });

  // Shared night accent materials for luxury cornice cove wash & tree uplights
  const crownGlowMat = new THREE.MeshStandardMaterial({
    color: '#D6B47C',
    emissive: '#FFCA72',
    emissiveIntensity: 0.08,
    roughness: 0.35,
  });
  const treeUplightMat = new THREE.MeshBasicMaterial({
    color: '#FFD27A',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  // Scatter multi-species orchard, boulevard palm & perimeter grove trees across every project
  const bXs = record.boundaryLocalM.map((p) => p[0]);
  const bZs = record.boundaryLocalM.map((p) => p[1]);
  const siteHalfW = bXs.length ? Math.max(...bXs.map(Math.abs)) : 80;
  const siteHalfD = bZs.length ? Math.max(...bZs.map(Math.abs)) : 76;

  if (record.slug === 'ats-pious-orchards-sector-150-noida') {
    const treeCoords: [number, number, number][] = [
      [-12, -52, 1.15],
      [14, -52, 1.05],
      [16, -24, 1.2],
      [-20, -10, 1.0],
      [14, 10, 1.25],
      [-18, 26, 1.1],
      [16, 40, 1.05],
      [-16, 62, 1.2],
      [12, 74, 1.1],
      [-14, 96, 1.15],
      [14, 96, 1.0],
      [-48, -110, 1.25],
      [50, -32, 1.15],
      [50, 56, 1.1],
    ];
    treeCoords.forEach(([tx, tz, sc], i) => addMetricTree(siteRoot, tx, tz, i, sc, treeUplightMat));
  } else {
    // 1. Royal Palms flanking primary entry boulevard
    const pGate = record.accessGatesLocalM[0] ?? [0, siteHalfD];
    for (let k = 1; k <= 3; k += 1) {
      const f = 1 - k * 0.22;
      addMetricTree(siteRoot, pGate[0] * f - 8.5, pGate[1] * f, 2, 1.15, treeUplightMat);
      addMetricTree(siteRoot, pGate[0] * f + 8.5, pGate[1] * f, 2, 1.15, treeUplightMat);
    }
    // 2. Perimeter Ashoka & Shade Tree Grove inside compound wall
    const perimCount = 16;
    for (let i = 0; i < perimCount; i += 1) {
      const ang = (i / perimCount) * Math.PI * 2 + 0.19;
      const px = Math.cos(ang) * (siteHalfW - 4.2);
      const pz = Math.sin(ang) * (siteHalfD - 4.2);
      if (Math.hypot(px - pGate[0], pz - pGate[1]) < 15) continue;
      addMetricTree(siteRoot, px, pz, i % 3, 1.05 + (i % 2) * 0.18, treeUplightMat);
    }
    // 3. Central Courtyard Palm & Canopy Ring (avoid structure centers)
    for (let i = 0; i < 10; i += 1) {
      const ang = (i / 10) * Math.PI * 2;
      const cx = Math.cos(ang) * Math.min(34, siteHalfW * 0.34);
      const cz = Math.sin(ang) * Math.min(30, siteHalfD * 0.34);
      const hitsStructure = record.structures.some(
        (st) => Math.hypot(cx - st.localPosM[0], cz - st.localPosM[1]) < Math.max(st.widthM, st.depthM) * 0.65
      );
      if (!hitsStructure) {
        addMetricTree(siteRoot, cx, cz, (i + 1) % 3, 1.05, treeUplightMat);
      }
    }
  }

  // Build All Structures (Metric Selectable Floors / Plots / Clubhouse)
  const interactiveMeshes: THREE.Mesh[] = [];
  const entries: MetricFloorEntry[] = [];
  const conceptVillaGroup = new THREE.Group();
  conceptVillaGroup.visible = false;
  siteRoot.add(conceptVillaGroup);

  const outlineGeomCache = new Map<string, THREE.EdgesGeometry>();
  const getEdgesGeom = (w: number, h: number, d: number) => {
    const key = `${w.toFixed(1)}-${h.toFixed(1)}-${d.toFixed(1)}`;
    let g = outlineGeomCache.get(key);
    if (!g) {
      g = new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.35, h + 0.25, d + 0.35));
      outlineGeomCache.set(key, g);
    }
    return g;
  };

  record.structures.forEach((spec: TwinStructureSpec, sIdx: number) => {
    const grp = new THREE.Group();
    grp.position.set(spec.localPosM[0], spec.baseElevationM || 0, spec.localPosM[1]);
    grp.rotation.y = spec.rotYRad;

    if (spec.kind === 'plot') {
      const statusCol =
        spec.plotMeta?.status === 'Available'
          ? '#2D5A3D'
          : spec.plotMeta?.status === 'Reserved'
            ? '#70582C'
            : '#3D4249';
      const baseColor = statusCol;
      const plotMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.85,
        metalness: 0.05,
      });
      const plotMesh = new THREE.Mesh(
        new THREE.BoxGeometry(spec.widthM, 0.45, spec.depthM),
        plotMat,
      );
      plotMesh.position.y = 0.28;
      plotMesh.castShadow = enableShadows;
      plotMesh.receiveShadow = enableShadows;
      plotMesh.userData = { structureId: spec.id, floorNumber: 1 };
      grp.add(plotMesh);

      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(spec.widthM + 0.6, 0.24, spec.depthM + 0.6),
        warmLimestoneMat,
      );
      curb.position.y = 0.14;
      grp.add(curb);

      const outline = new THREE.LineSegments(
        getEdgesGeom(spec.widthM, 0.55, spec.depthM),
        new THREE.LineBasicMaterial({ color: '#D6B47C', transparent: true, opacity: 0.25 }),
      );
      outline.position.y = 0.32;
      grp.add(outline);

      interactiveMeshes.push(plotMesh);
      entries.push({
        structureId: spec.id,
        floorNumber: 1,
        mesh: plotMesh,
        outlineMesh: outline,
        baseColor,
        baseEmissive: '#000000',
      });

      // Optional Concept Villa Envelope (explicitly separated into conceptVillaGroup!)
      if (spec.plotMeta?.hasProposedConceptVilla) {
        const villaEnvelope = new THREE.Group();
        villaEnvelope.position.set(spec.localPosM[0], 0.5, spec.localPosM[1]);
        villaEnvelope.rotation.y = spec.rotYRad;
        const ghostMat = new THREE.MeshStandardMaterial({
          color: '#E7DEC8',
          transparent: true,
          opacity: 0.72,
          roughness: 0.55,
        });
        const vBody = new THREE.Mesh(
          new THREE.BoxGeometry(spec.widthM * 0.58, 5.8, spec.depthM * 0.52),
          ghostMat,
        );
        vBody.position.y = 2.9;
        vBody.castShadow = enableShadows;
        villaEnvelope.add(vBody);
        conceptVillaGroup.add(villaEnvelope);
      }
    } else if (spec.kind === 'clubhouse') {
      // Cream Spanish Colonnade Clubhouse + Multi-Tier Green Hipped Roofs (per homekraft.in gallery!)
      const stilt = new THREE.Mesh(
        new THREE.BoxGeometry(spec.widthM + 1.4, 0.6, spec.depthM + 1.4),
        warmSandstoneMat,
      );
      stilt.position.y = 0.3;
      stilt.receiveShadow = enableShadows;
      grp.add(stilt);

      const mainMass = new THREE.Mesh(
        new THREE.BoxGeometry(spec.widthM, 9.2, spec.depthM),
        warmLimestoneMat,
      );
      mainMass.position.y = 5.0;
      mainMass.castShadow = enableShadows;
      mainMass.userData = { structureId: spec.id, floorNumber: 1 };
      grp.add(mainMass);

      // Arched glazed windows along Clubhouse facade
      const colonnadeGlass = new THREE.Mesh(
        new THREE.BoxGeometry(spec.widthM * 0.88, 6.2, spec.depthM + 0.3),
        glassRecessMat,
      );
      colonnadeGlass.position.y = 5.1;
      grp.add(colonnadeGlass);

      // Crisp green hipped pitched roofs matching reference render
      const hipMain = new THREE.Mesh(
        new THREE.ConeGeometry(Math.max(spec.widthM, spec.depthM) * 0.68, 4.6, 4),
        spanishClubGreenRoofMat,
      );
      hipMain.rotation.y = Math.PI / 4;
      hipMain.position.y = 11.8;
      hipMain.castShadow = enableShadows;
      grp.add(hipMain);

      const outline = new THREE.LineSegments(
        getEdgesGeom(spec.widthM, 9.2, spec.depthM),
        new THREE.LineBasicMaterial({ color: '#D6B47C', transparent: true, opacity: 0.1 }),
      );
      outline.position.y = 5.0;
      grp.add(outline);

      interactiveMeshes.push(mainMass);
      entries.push({
        structureId: spec.id,
        floorNumber: 1,
        mesh: mainMass,
        outlineMesh: outline,
        baseColor: '#DDD1BE',
        baseEmissive: '#000000',
      });
    } else if (spec.kind === 'warehouse-bay' || spec.kind === 'commercial-block') {
      const totalH = spec.floors * spec.floorHeightM;
      const col = spec.kind === 'warehouse-bay' ? '#3B424D' : '#263442';
      const isComm = spec.kind === 'commercial-block';
      const mullionMap = isComm ? getFacadeMullionTex() : null;
      const commEmissiveMap = isComm ? getFacadeEmissiveTex() : null;
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        map: mullionMap,
        emissiveMap: commEmissiveMap,
        emissive: new THREE.Color(isComm ? '#FFD185' : '#000000'),
        emissiveIntensity: isComm ? 0.1 : 0,
        roughness: 0.36,
        metalness: 0.5,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(spec.widthM, totalH, spec.depthM), mat);
      mesh.position.y = totalH / 2 + 0.2;
      mesh.castShadow = enableShadows;
      mesh.receiveShadow = enableShadows;
      mesh.userData = { structureId: spec.id, floorNumber: 1 };
      grp.add(mesh);

      const outline = new THREE.LineSegments(
        getEdgesGeom(spec.widthM, totalH, spec.depthM),
        new THREE.LineBasicMaterial({ color: '#D6B47C', transparent: true, opacity: 0.1 }),
      );
      outline.position.y = totalH / 2 + 0.2;
      grp.add(outline);

      if (spec.isSelectable) {
        interactiveMeshes.push(mesh);
        entries.push({
          structureId: spec.id,
          floorNumber: 1,
          mesh,
          outlineMesh: outline,
          baseColor: col,
          baseEmissive: isComm ? '#FFD185' : '#000000',
          windowGlowMat: isComm ? mat : undefined,
        });
      }
    } else {
      // High-Rise Tower with Vertical Structural Piers, Recessed Glazing, Balcony Depth & Spanish/Arched Crown
      const w = spec.widthM;
      const d = spec.depthM;
      const totalH = spec.floors * spec.floorHeightM;
      const podiumH = 4.6;

      // Ground Stilt / Double-Height Lobby Podium
      const lobby = new THREE.Mesh(
        new THREE.BoxGeometry(w + 2.4, podiumH, d + 2.4),
        warmSandstoneMat,
      );
      lobby.position.y = podiumH / 2;
      lobby.castShadow = enableShadows;
      lobby.receiveShadow = enableShadows;
      grp.add(lobby);

      // Vertical Spanish Stucco Architectural Piers framing the 2-to-a-floor wings (prevents boxy striped look!)
      [-w * 0.45, -w * 0.04, w * 0.04, w * 0.45].forEach((px) => {
        const pier = new THREE.Mesh(
          new THREE.BoxGeometry(1.55, totalH + 1.2, d + 0.8),
          warmLimestoneMat,
        );
        pier.position.set(px, podiumH + (totalH + 1.2) / 2 - 0.6, 0);
        pier.castShadow = enableShadows;
        grp.add(pier);
      });

      // Floor-by-floor selectable structural & glazed floor plates
      for (let f = 1; f <= spec.floors; f++) {
        const fy = podiumH + (f - 0.5) * spec.floorHeightM;
        const floorMat = glassRecessMat.clone();
        floorMat.map = getFacadeMullionTex();
        floorMat.emissiveMap = getFacadeEmissiveTex();
        floorMat.emissive.set('#FFD185');
        floorMat.needsUpdate = true;
        const floorMesh = new THREE.Mesh(
          new THREE.BoxGeometry(w - 0.6, spec.floorHeightM * 0.72, d - 0.4),
          floorMat,
        );
        floorMesh.position.set(0, fy, 0);
        floorMesh.castShadow = enableShadows;
        floorMesh.userData = { structureId: spec.id, floorNumber: f };
        grp.add(floorMesh);

        // Recessed limestone balcony edge slab (subtle sand tone, never thick pure white stripes)
        const slab = new THREE.Mesh(
          new THREE.BoxGeometry(w + 1.1, spec.floorHeightM * 0.24, d + 1.2),
          warmSandstoneMat,
        );
        slab.position.set(0, fy - spec.floorHeightM * 0.36, 0);
        grp.add(slab);

        const outline = new THREE.LineSegments(
          getEdgesGeom(w + 1.15, spec.floorHeightM * 0.86, d + 1.25),
          new THREE.LineBasicMaterial({ color: '#D6B47C', transparent: true, opacity: 0.0 }),
        );
        outline.position.set(0, fy, 0);
        grp.add(outline);

        interactiveMeshes.push(floorMesh);
        entries.push({
          structureId: spec.id,
          floorNumber: f,
          mesh: floorMesh,
          outlineMesh: outline,
          baseColor: '#5B6C74',
          baseEmissive: '#E8B574',
          windowGlowMat: floorMat,
        });
      }

      // Roof Crown — Arched Colonnade & Terracotta Hip/Gable Cornice (matching homekraft.in & brochure p.2!)
      const crownY = podiumH + totalH;
      const cornice = new THREE.Mesh(
        new THREE.BoxGeometry(w + 2.2, 1.4, d + 2.2),
        warmLimestoneMat,
      );
      cornice.position.y = crownY + 0.7;
      cornice.castShadow = enableShadows;
      const crownCove = new THREE.Mesh(
        new THREE.BoxGeometry(w + 2.35, 0.35, d + 2.35),
        crownGlowMat,
      );
      crownCove.position.y = crownY + 0.12;
      grp.add(cornice, crownCove);

      if (spec.archStyle === 'pious-spanish') {
        [-w * 0.28, 0, w * 0.28].forEach((ax) => {
          const pavilion = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.24, 3.6, d * 0.56),
            warmLimestoneMat,
          );
          pavilion.position.set(ax, crownY + 3.0, 0);
          pavilion.castShadow = enableShadows;
          const arch = new THREE.Mesh(
            new THREE.TorusGeometry(1.6, 0.38, 8, 12, Math.PI),
            warmSandstoneMat,
          );
          arch.position.set(ax, crownY + 2.4, d * 0.28);
          const cap = new THREE.Mesh(
            new THREE.ConeGeometry(Math.max(w * 0.22, d * 0.44), 2.8, 4),
            spanishTerracottaMat,
          );
          cap.rotation.y = Math.PI / 4;
          cap.position.set(ax, crownY + 6.0, 0);
          grp.add(pavilion, arch, cap);
        });
      }

      // Stagger subtle aviation beacon on tallest perimeter corners
      if (sIdx % 3 === 0) {
        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.45, 8, 8),
          new THREE.MeshStandardMaterial({ color: '#FF3B30', emissive: '#FF2D20', emissiveIntensity: 1.5 }),
        );
        beacon.position.set(0, crownY + 8.0, 0);
        grp.add(beacon);
      }
    }

    siteRoot.add(grp);
  });

  const streetscape = buildStreetscapeDetails(record, { enableShadows });
  siteRoot.add(streetscape.group);

  let currentGlow = 0.04;
  let selectedStructRef: string | null = null;
  let selectedFloorRef = -1;

  const restingWindowGlow = (floorNumber: number) =>
    0.05 + currentGlow * (1.25 + (floorNumber % 3) * 0.22);

  const highlightSelection = (structureId: string | null, floorNumber: number) => {
    selectedStructRef = structureId;
    selectedFloorRef = floorNumber;
    entries.forEach((e) => {
      const mat = e.mesh.material as THREE.MeshStandardMaterial;
      const outlineMat = e.outlineMesh.material as THREE.LineBasicMaterial;
      const isSelected = Boolean(structureId) && e.structureId === structureId && e.floorNumber === floorNumber;
      const isSameStructure = Boolean(structureId) && e.structureId === structureId;

      if (isSelected) {
        mat.color.set('#E6CA82');
        mat.emissive.set('#D6B47C');
        mat.emissiveIntensity = 0.85;
        outlineMat.opacity = 0.95;
      } else if (isSameStructure) {
        mat.color.set('#6D7E87');
        mat.emissive.set(e.baseEmissive);
        mat.emissiveIntensity = Math.max(0.35, restingWindowGlow(e.floorNumber));
        outlineMat.opacity = 0.25;
      } else {
        mat.color.set(e.baseColor);
        mat.emissive.set(e.baseEmissive);
        mat.emissiveIntensity = e.windowGlowMat ? restingWindowGlow(e.floorNumber) : 0;
        outlineMat.opacity = e.outlineMesh.parent && e.structureId.startsWith('P') ? 0.25 : 0;
      }
    });
  };

  const setTimeOfDay = (tRaw: number) => {
    const t = THREE.MathUtils.clamp(tRaw, 0, 1);
    const glow = THREE.MathUtils.clamp((t - 0.18) / 0.82, 0, 1);
    currentGlow = glow;
    glassRecessMat.emissiveIntensity = 0.05 + glow * 1.45;
    poolWaterMat.emissiveIntensity = 0.12 + glow * 0.95;
    crownGlowMat.emissiveIntensity = 0.08 + glow * 1.65;
    treeUplightMat.opacity = glow > 0.1 ? glow * 0.58 : 0;
    lawnMat.color.copy(new THREE.Color('#3C6639')).lerp(new THREE.Color('#1B301C'), glow);
    entries.forEach((e) => {
      if (!e.windowGlowMat) return;
      const isSelected =
        Boolean(selectedStructRef) &&
        e.structureId === selectedStructRef &&
        e.floorNumber === selectedFloorRef;
      if (!isSelected) {
        e.windowGlowMat.emissiveIntensity = restingWindowGlow(e.floorNumber);
      }
    });
    streetscape.setTimeOfDay(tRaw);
  };

  const setConceptVillaVisible = (visible: boolean) => {
    conceptVillaGroup.visible = visible;
  };

  const dispose = () => {
    glassTex.dispose();
    stoneTex.dispose();
    waterRippleTex.dispose();
    if (sharedMullionTex) sharedMullionTex.dispose();
    if (sharedEmissiveTex) sharedEmissiveTex.dispose();
    streetscape.dispose();
    outlineGeomCache.forEach((g) => g.dispose());
    siteRoot.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
  };

  return {
    siteRoot,
    interactiveMeshes,
    entries,
    conceptVillaGroup,
    waterRippleTex,
    highlightSelection,
    setTimeOfDay,
    setConceptVillaVisible,
    dispose,
  };
}
