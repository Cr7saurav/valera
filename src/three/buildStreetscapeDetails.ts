import * as THREE from 'three';
import type { PropertyDigitalTwinRecord } from '@/lib/project3dRecords';

export interface StreetscapeBundle {
  group: THREE.Group;
  setTimeOfDay: (t: number) => void;
  dispose: () => void;
}

function makeLightHaloTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 224, 150, 0.92)');
    grad.addColorStop(0.35, 'rgba(255, 196, 98, 0.48)');
    grad.addColorStop(0.7, 'rgba(242, 165, 62, 0.14)');
    grad.addColorStop(1, 'rgba(242, 165, 62, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAsphaltRoadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#2A2F36';
    ctx.fillRect(0, 0, 256, 256);
    // Subtle mineral bitumen speckle
    for (let i = 0; i < 2200; i += 1) {
      const x = (i * 73) % 256;
      const y = (i * 139) % 256;
      const v = 38 + (i % 24);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(x, y, 2, 2);
    }
    // Crisp white edge lines
    ctx.fillStyle = 'rgba(240, 238, 232, 0.72)';
    ctx.fillRect(10, 0, 5, 256);
    ctx.fillRect(241, 0, 5, 256);
    // Dashed center divider
    ctx.fillStyle = 'rgba(235, 200, 118, 0.85)';
    for (let y = 12; y < 256; y += 52) {
      ctx.fillRect(126, y, 4, 28);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeSandstonePaverTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#CFC4B2';
    ctx.fillRect(0, 0, 256, 256);
    const cols = 4;
    const rows = 8;
    const w = 256 / cols;
    const h = 256 / rows;
    for (let r = 0; r < rows; r += 1) {
      const offset = r % 2 === 0 ? 0 : w / 2;
      for (let col = -1; col <= cols; col += 1) {
        const tone = 192 + ((r * 7 + col * 11) % 20);
        ctx.fillStyle = `rgb(${tone},${tone - 10},${tone - 24})`;
        ctx.fillRect(col * w + offset + 1, r * h + 1, w - 2, h - 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFacadeEmissiveTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 512, 128);

    // Deterministic mix of warm glowing apartment rooms (~72%) and dark bedrooms (~28%)
    for (let x = 0; x < 512; x += 32) {
      const idx = x / 32;
      const hash = Math.sin((idx + 1) * 47.3) * 43758.54;
      const rnd = hash - Math.floor(hash);
      if (rnd > 0.28) {
        const grad = ctx.createLinearGradient(0, 14, 0, 112);
        grad.addColorStop(0, rnd > 0.7 ? '#FFF0C2' : '#FFE09B');
        grad.addColorStop(0.65, '#F5BC62');
        grad.addColorStop(1, '#B87A35');
        ctx.fillStyle = grad;
        ctx.fillRect(x + 4, 16, 24, 94);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createFacadeMullionTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Architectural curtain-wall glass base + dark anodized aluminum mullions
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#445968');
    grad.addColorStop(0.55, '#627989');
    grad.addColorStop(1, '#31424E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 128);

    // Subtle warm interior depth reflections across vertical panes
    for (let x = 0; x < 512; x += 32) {
      ctx.fillStyle = x % 64 === 0 ? 'rgba(255, 224, 178, 0.22)' : 'rgba(182, 214, 232, 0.14)';
      ctx.fillRect(x + 3, 14, 26, 98);
      // Dark vertical mullion frame
      ctx.fillStyle = '#1E272E';
      ctx.fillRect(x, 0, 3, 128);
    }
    // Top spandrel beam + sill transom
    ctx.fillStyle = '#252F38';
    ctx.fillRect(0, 0, 512, 12);
    ctx.fillRect(0, 114, 512, 14);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Adds realistic pedestrian-scale & aerial-scale streetscapes onto `siteRoot`:
 * - Compound perimeter wall with sandstone piers (with clean cutouts at gates)
 * - Grand gated entrance arch, security guardhouse, boom barriers & planter palms
 * - Internal asphalt boulevard spine + pedestrian footpaths + crosswalks
 * - Illuminated street lamp posts responding cleanly to day/dusk/night slider
 * - Plotted stone corner demarcation bollards & lobby drop-off canopies
 */
export function buildStreetscapeDetails(
  record: PropertyDigitalTwinRecord,
  options?: { enableShadows?: boolean }
): StreetscapeBundle {
  const enableShadows = options?.enableShadows ?? true;
  const group = new THREE.Group();
  group.name = 'ValeraStreetscapeDetails';

  const asphaltTex = makeAsphaltRoadTexture();
  const paverTex = makeSandstonePaverTexture();
  const lightHaloTex = makeLightHaloTexture();

  const asphaltMat = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    roughness: 0.88,
    metalness: 0.06,
  });
  const lightHaloMat = new THREE.MeshBasicMaterial({
    map: lightHaloTex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloPlaneGeo = new THREE.PlaneGeometry(11.5, 11.5);
  haloPlaneGeo.rotateX(-Math.PI / 2);
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: paverTex,
    roughness: 0.84,
    metalness: 0.04,
  });
  const wallPlasterMat = new THREE.MeshStandardMaterial({
    color: '#DED4C3',
    roughness: 0.82,
  });
  const darkStoneTrimMat = new THREE.MeshStandardMaterial({
    color: '#57524A',
    roughness: 0.72,
  });
  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: '#C9A45C',
    roughness: 0.34,
    metalness: 0.72,
  });
  const metalPoleMat = new THREE.MeshStandardMaterial({
    color: '#2A3038',
    roughness: 0.42,
    metalness: 0.65,
  });
  const lampHeadMat = new THREE.MeshStandardMaterial({
    color: '#FFF1D0',
    emissive: '#FFC96B',
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  const lobbyGlowMat = new THREE.MeshStandardMaterial({
    color: '#F7E2B8',
    emissive: '#FFC96B',
    emissiveIntensity: 0.18,
    roughness: 0.22,
  });
  const gatePointLights: THREE.PointLight[] = [];
  const redBarrierMat = new THREE.MeshStandardMaterial({
    color: '#C83E3B',
    roughness: 0.45,
  });
  const crosswalkMat = new THREE.MeshStandardMaterial({
    color: '#EDEBE4',
    roughness: 0.8,
  });

  // 1. Compound Perimeter Wall & Piers (skip 15m opening around access gates)
  const gates = record.accessGatesLocalM.length > 0 ? record.accessGatesLocalM : [[0, 60]];
  const isNearGate = (mx: number, mz: number) =>
    gates.some(([gx, gz]) => Math.hypot(mx - gx, mz - gz) < 10.5);

  const bPts = record.boundaryLocalM;
  if (bPts.length >= 3) {
    for (let i = 0; i < bPts.length; i += 1) {
      const [x1, z1] = bPts[i];
      const [x2, z2] = bPts[(i + 1) % bPts.length];
      const segLen = Math.hypot(x2 - x1, z2 - z1);
      if (segLen < 2) continue;
      const steps = Math.max(1, Math.ceil(segLen / 12));
      const ang = Math.atan2(x2 - x1, z2 - z1);

      for (let s = 0; s < steps; s += 1) {
        const t0 = s / steps;
        const t1 = (s + 1) / steps;
        const sx = x1 + (x2 - x1) * ((t0 + t1) * 0.5);
        const sz = z1 + (z2 - z1) * ((t0 + t1) * 0.5);
        if (isNearGate(sx, sz)) continue;

        const pieceLen = segLen / steps;
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, pieceLen - 0.15), wallPlasterMat);
        wall.position.set(sx, 1.1, sz);
        wall.rotation.y = ang;
        wall.castShadow = enableShadows;
        wall.receiveShadow = enableShadows;
        group.add(wall);

        const coping = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, pieceLen - 0.1), darkStoneTrimMat);
        coping.position.set(sx, 2.25, sz);
        coping.rotation.y = ang;
        group.add(coping);

        // Structural stone pier every segment
        const px = x1 + (x2 - x1) * t0;
        const pz = z1 + (z2 - z1) * t0;
        if (!isNearGate(px, pz)) {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.75, 0.75), darkStoneTrimMat);
          pier.position.set(px, 1.38, pz);
          pier.castShadow = enableShadows;
          group.add(pier);
        }
      }
    }
  }

  // Compute site half-extents for internal avenues
  const xs = bPts.map((p) => p[0]);
  const zs = bPts.map((p) => p[1]);
  const minX = xs.length ? Math.min(...xs) : -80;
  const maxX = xs.length ? Math.max(...xs) : 80;
  const minZ = zs.length ? Math.min(...zs) : -80;
  const maxZ = zs.length ? Math.max(...zs) : 80;
  const [primaryGateX, primaryGateZ] = gates[0];

  // 2. Monumental Security Entry Gate Arch + Guardhouse Pavilion
  const buildEntryGate = (gx: number, gz: number, isPrimary: boolean) => {
    const gateGrp = new THREE.Group();
    gateGrp.position.set(gx, 0.08, gz);
    // Orient gate inward toward (0,0)
    const inwardAngle = Math.atan2(-gx, -gz);
    gateGrp.rotation.y = inwardAngle;

    const spanW = isPrimary ? 15.5 : 11.5;
    const pylonH = isPrimary ? 6.8 : 5.2;

    // Left & Right Stone/Limestone Gate Pylons
    [-spanW / 2, spanW / 2].forEach((px) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.1, 2.8), darkStoneTrimMat);
      base.position.set(px, 0.55, 0);
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.75, pylonH, 2.1), wallPlasterMat);
      col.position.set(px, pylonH / 2 + 0.3, 0);
      col.castShadow = enableShadows;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 2.6), goldAccentMat);
      cap.position.set(px, pylonH + 0.5, 0);
      gateGrp.add(base, col, cap);
    });

    // Overhead Cantilevered Canopy Arch Beam
    const beam = new THREE.Mesh(new THREE.BoxGeometry(spanW + 3.2, 1.25, 3.2), wallPlasterMat);
    beam.position.set(0, pylonH - 0.35, 0);
    beam.castShadow = enableShadows;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(spanW + 3.4, 0.25, 3.35), goldAccentMat);
    trim.position.set(0, pylonH - 0.95, 0);
    const soffitLight = new THREE.Mesh(new THREE.BoxGeometry(spanW * 0.72, 0.14, 0.55), lampHeadMat);
    soffitLight.position.set(0, pylonH - 1.02, 0);
    gateGrp.add(beam, trim, soffitLight);

    if (isPrimary) {
      const gateGlow = new THREE.PointLight('#FFCC75', 0, 52, 1.45);
      gateGlow.position.set(0, pylonH - 1.4, 0);
      gateGrp.add(gateGlow);
      gatePointLights.push(gateGlow);
    }

    // Central Guardhouse Island + Boom Barriers
    const median = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 6.2), darkStoneTrimMat);
    median.position.set(0, 0.2, 0);
    const guardBox = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.9, 3.6), wallPlasterMat);
    guardBox.position.set(0, 1.75, 0);
    guardBox.castShadow = enableShadows;
    const guardGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.15, 2.4),
      lobbyGlowMat
    );
    guardGlass.position.set(0, 2.0, 0);
    const gateHalo = new THREE.Mesh(haloPlaneGeo, lightHaloMat);
    gateHalo.scale.set(1.6, 1, 1.4);
    gateHalo.position.set(0, 0.18, 0.6);
    const boomLeft = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 0.12), redBarrierMat);
    boomLeft.position.set(-spanW * 0.25, 1.08, 0.8);
    const boomRight = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 0.12), redBarrierMat);
    boomRight.position.set(spanW * 0.25, 1.08, 0.8);
    gateGrp.add(median, guardBox, guardGlass, gateHalo, boomLeft, boomRight);

    // Paved Asphalt Apron extending outward & inward through gate
    const gateRoad = new THREE.Mesh(new THREE.BoxGeometry(spanW - 1.8, 0.12, 24), asphaltMat);
    gateRoad.position.set(0, 0.08, 4);
    gateRoad.receiveShadow = enableShadows;
    gateGrp.add(gateRoad);

    // Crisp Pedestrian Crosswalk Bars
    for (let cx = -spanW * 0.36; cx <= spanW * 0.36; cx += 1.25) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 2.6), crosswalkMat);
      bar.position.set(cx, 0.16, 4.2);
      gateGrp.add(bar);
    }

    group.add(gateGrp);
  };

  gates.forEach(([gx, gz], idx) => buildEntryGate(gx, gz, idx === 0));

  // 3. Central Spine Asphalt Boulevard & Sidewalk Curbs (from primary gate toward core)
  const spineLen = Math.max(40, Math.min(260, Math.hypot(primaryGateX, primaryGateZ) * 1.42));
  const spineAngle = Math.atan2(-primaryGateX, -primaryGateZ);
  const roadW = record.profile.archetype === 'plotted-township' ? 12 : 10;

  const boulevardGroup = new THREE.Group();
  boulevardGroup.position.set(primaryGateX * 0.45, 0.09, primaryGateZ * 0.45);
  boulevardGroup.rotation.y = spineAngle;

  const spineTex = asphaltTex.clone();
  spineTex.needsUpdate = true;
  spineTex.repeat.set(1, Math.max(2, Math.round(spineLen / 18)));
  const spineRoadMat = new THREE.MeshStandardMaterial({
    map: spineTex,
    roughness: 0.88,
    metalness: 0.06,
  });

  const roadMesh = new THREE.Mesh(new THREE.BoxGeometry(roadW, 0.12, spineLen), spineRoadMat);
  roadMesh.receiveShadow = enableShadows;
  boulevardGroup.add(roadMesh);

  // Granite / Sandstone Sidewalks on both sides of main boulevard
  [-roadW / 2 - 1.35, roadW / 2 + 1.35].forEach((sx) => {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, spineLen), sidewalkMat);
    walk.position.set(sx, 0.08, 0);
    walk.receiveShadow = enableShadows;
    boulevardGroup.add(walk);
  });

  // 4. Boulevard Street Lamp Posts (cast golden glow at Dusk/Evening!)
  const lampCount = Math.max(3, Math.floor(spineLen / 28));
  for (let i = 0; i <= lampCount; i += 1) {
    const lz = -spineLen / 2 + 8 + i * ((spineLen - 16) / lampCount);
    [-roadW / 2 - 0.7, roadW / 2 + 0.7].forEach((lx, sideIdx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 5.4, 8), metalPoleMat);
      post.position.set(lx, 2.75, lz);
      post.castShadow = enableShadows;
      const armDir = sideIdx === 0 ? 0.65 : -0.65;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.09, 0.12), metalPoleMat);
      arm.position.set(lx + armDir, 5.4, lz);
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.28), lampHeadMat);
      bulb.position.set(lx + armDir * 1.45, 5.32, lz);
      const poolHalo = new THREE.Mesh(haloPlaneGeo, lightHaloMat);
      poolHalo.position.set(lx + armDir * 1.8, 0.19, lz);
      boulevardGroup.add(post, arm, bulb, poolHalo);
    });
  }
  group.add(boulevardGroup);

  // Peripheral Ring Road Streetlamps + Ground Warm Pools around entire property drive loop
  if (maxX - minX > 30 && maxZ - minZ > 30) {
    const pMinX = minX + 5;
    const pMaxX = maxX - 5;
    const pMinZ = minZ + 6;
    const pMaxZ = maxZ - 6;
    const addRingLamp = (rx: number, rz: number, inwardX: number, inwardZ: number) => {
      if (isNearGate(rx, rz)) return;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.6, 7), metalPoleMat);
      post.position.set(rx, 2.35, rz);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.52), lampHeadMat);
      head.position.set(rx + inwardX * 0.5, 4.65, rz + inwardZ * 0.5);
      const halo = new THREE.Mesh(haloPlaneGeo, lightHaloMat);
      halo.scale.set(0.88, 1, 0.88);
      halo.position.set(rx + inwardX * 0.8, 0.2, rz + inwardZ * 0.8);
      group.add(post, head, halo);
    };
    const stepsX = Math.max(3, Math.floor((pMaxX - pMinX) / 34));
    for (let i = 0; i <= stepsX; i += 1) {
      const px = pMinX + (i / stepsX) * (pMaxX - pMinX);
      addRingLamp(px, pMinZ, 0, 1);
      addRingLamp(px, pMaxZ, 0, -1);
    }
    const stepsZ = Math.max(2, Math.floor((pMaxZ - pMinZ) / 34));
    for (let j = 1; j < stepsZ; j += 1) {
      const pz = pMinZ + (j / stepsZ) * (pMaxZ - pMinZ);
      addRingLamp(pMinX, pz, 1, 0);
      addRingLamp(pMaxX, pz, -1, 0);
    }
  }
  const blvdGlow = new THREE.PointLight('#FFCE7A', 0, 68, 1.45);
  blvdGlow.position.set(primaryGateX * 0.35, 7.5, primaryGateZ * 0.35);
  group.add(blvdGlow);
  gatePointLights.push(blvdGlow);

  // Cross-avenue for Township grids & wide campuses
  const crossW = (maxX - minX) * 0.78;
  if (crossW > 36 && Math.abs(maxZ - minZ) > 36) {
    const crossRoad = new THREE.Mesh(new THREE.BoxGeometry(crossW, 0.1, 8.5), asphaltMat);
    crossRoad.position.set((minX + maxX) * 0.5, 0.08, 0);
    crossRoad.receiveShadow = enableShadows;
    group.add(crossRoad);
  }

  // 5. Realistic Plot Corner Bollards & High-Rise Drop-off Porticos
  record.structures.forEach((spec) => {
    if (spec.kind === 'plot') {
      const hw = spec.widthM * 0.48;
      const hd = spec.depthM * 0.48;
      const cos = Math.cos(spec.rotYRad);
      const sin = Math.sin(spec.rotYRad);
      [
        [-hw, -hd],
        [hw, -hd],
        [hw, hd],
        [-hw, hd],
      ].forEach(([lx, lz]) => {
        const wx = spec.localPosM[0] + lx * cos + lz * sin;
        const wz = spec.localPosM[1] - lx * sin + lz * cos;
        const bollard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.32), darkStoneTrimMat);
        bollard.position.set(wx, 0.5, wz);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.38), goldAccentMat);
        cap.position.set(wx, 1.0, wz);
        group.add(bollard, cap);
      });
    } else if (spec.kind === 'tower' || spec.kind === 'commercial-block') {
      // Grand Drop-Off Canopy Portico on front side of tower lobby
      const portico = new THREE.Group();
      portico.position.set(spec.localPosM[0], 0.1, spec.localPosM[1]);
      portico.rotation.y = spec.rotYRad;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(spec.widthM * 0.54, 0.35, 3.8), darkStoneTrimMat);
      slab.position.set(0, 4.15, spec.depthM * 0.5 + 1.8);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(spec.widthM * 0.55, 0.12, 3.9), goldAccentMat);
      trim.position.set(0, 4.34, spec.depthM * 0.5 + 1.8);
      const vestibule = new THREE.Mesh(new THREE.BoxGeometry(spec.widthM * 0.42, 3.4, 0.6), lobbyGlowMat);
      vestibule.position.set(0, 1.8, spec.depthM * 0.5 + 0.1);
      [-spec.widthM * 0.22, spec.widthM * 0.22].forEach((cx) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.1, 8), wallPlasterMat);
        col.position.set(cx, 2.05, spec.depthM * 0.5 + 3.1);
        portico.add(col);
      });
      portico.add(slab, trim, vestibule);
      group.add(portico);
    }
  });

  const setTimeOfDay = (tRaw: number) => {
    const t = THREE.MathUtils.clamp(tRaw, 0, 1);
    const glow = THREE.MathUtils.clamp((t - 0.18) / 0.82, 0, 1);
    lampHeadMat.emissiveIntensity = 0.28 + glow * 3.4;
    lobbyGlowMat.emissiveIntensity = 0.18 + glow * 2.1;
    lightHaloMat.opacity = glow > 0.05 ? 0.06 + glow * 0.86 : 0;
    gatePointLights.forEach((pt) => {
      pt.intensity = glow * 4.8;
    });
  };

  const dispose = () => {
    asphaltTex.dispose();
    paverTex.dispose();
    spineTex.dispose();
    lightHaloTex.dispose();
    haloPlaneGeo.dispose();
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
  };

  return { group, setTimeOfDay, dispose };
}
