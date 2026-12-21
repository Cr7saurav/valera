import * as THREE from 'three';
import type { FinishPalette, LightMode, SegmentId } from '@/lib/canary3dData';
import type { Project3DProfile, TowerArchStyle } from '@/lib/project3dCatalog';
import type { Property } from '@/lib/types';
import {
  FLOOR_HEIGHT,
  SelectableItemMeta,
  UnifiedSceneHandles,
  addArticulatedCargoTruck,
  addCabanaLoungerSet,
  addConcreteBarrier,
  addGuardGatehouse,
  addHighMastFloodlight,
  addModernistClubhousePodium,
  addModernistTowerDetails,
  addOakTree,
  addPalmTree,
  addParkedSedan,
  addRooftopHVACCluster,
  applyFinishToMaterials,
  buildDynamicNeighbours,
  buildEnvironmentContext,
  configureCrispSunShadow,
  createArchitecturalCurtainGridTexture,
  createCheckeredSideFinTexture,
  createCorrugatedSteelBumpTexture,
  createGrassTurfTexture,
  createHazardStripeTexture,
  createNearbyRadiusRingController,
  createRealisticWaterMaterial,
  createSharedCutawayMaterials,
  createSkyDomeShader,
  createTravertineStoneTexture,
  createWaterRippleBumpTexture,
  createWindowFacadeTexture,
  interpolateTimeOfDayLighting,
  populateAssetCutaway,
} from './shared3dHelpers';

interface MeshSelectionEntry {
  itemId: string;
  floorNumber: number;
  mesh: THREE.Mesh;
  baseColor: string;
  baseEmissive: string;
}

function addTowerRoofAndFacadeStyle(
  tGroup: THREE.Group,
  towerStyle: TowerArchStyle,
  fw: number,
  fd: number,
  topY: number,
  trimMat: THREE.Material,
  accentMat: THREE.Material,
  timberMat: THREE.Material,
  canopyMat: THREE.Material,
  poolMat: THREE.Material,
): void {
  if (towerStyle === 'spanish-arches') {
    // Arched ground podium arcades + terracotta hipped Spanish cornice roof
    [-fw * 0.28, 0, fw * 0.28].forEach((ax) => {
      const archRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.1, 8, 14, Math.PI),
        accentMat,
      );
      archRing.position.set(ax, 0.72, fd / 2 + 0.16);
      tGroup.add(archRing);
    });
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.65, 0.26, fd + 0.65), trimMat);
    cornice.position.set(0, topY + 0.1, 0);
    const hipRoof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(fw, fd) * 0.72, 1.35, 4), accentMat);
    hipRoof.rotation.y = Math.PI / 4;
    hipRoof.position.set(0, topY + 0.9, 0);
    tGroup.add(cornice, hipRoof);
  } else if (towerStyle === 'art-deco-stepped') {
    // 3-tier Art Deco geometric stepped crown + vertical fluted piers
    [1.05, 0.78, 0.52].forEach((scale, tier) => {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(fw * scale, 0.45, fd * scale),
        tier === 1 ? accentMat : trimMat,
      );
      step.position.set(0, topY + 0.22 + tier * 0.45, 0);
      tGroup.add(step);
    });
    [-fw * 0.34, 0, fw * 0.34].forEach((px) => {
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.16, topY + 0.6, fd + 0.36), accentMat);
      flute.position.set(px, (topY + 0.6) / 2, 0);
      tGroup.add(flute);
    });
  } else if (towerStyle === 'neo-classical') {
    // Neo-classical temple pediment & front column colonnade
    const entablature = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.7, 0.35, fd + 0.6), trimMat);
    entablature.position.set(0, topY + 0.18, 0);
    const pediment = new THREE.Mesh(new THREE.CylinderGeometry(0.1, fw * 0.48, 1.15, 3), trimMat);
    pediment.rotation.y = Math.PI / 2;
    pediment.scale.set(1, 1, 0.55);
    pediment.position.set(0, topY + 0.85, fd * 0.2);
    tGroup.add(entablature, pediment);
    [-fw * 0.36, fw * 0.36].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, topY * 0.88, 10), trimMat);
      col.position.set(cx, topY * 0.44, fd / 2 + 0.22);
      tGroup.add(col);
    });
  } else if (towerStyle === 'sky-villa-classical') {
    // Crown enclosure + rooftop Sky Villa Plunge Pool & Pergola
    const crownSlab = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.8, 0.28, fd + 0.8), trimMat);
    crownSlab.position.set(0, topY + 0.15, 0);
    const skyVillaPool = new THREE.Mesh(new THREE.BoxGeometry(fw * 0.55, 0.18, fd * 0.55), poolMat);
    skyVillaPool.position.set(-fw * 0.14, topY + 0.36, 0);
    const pergola = new THREE.Mesh(new THREE.BoxGeometry(fw * 0.35, 0.75, fd * 0.5), timberMat);
    pergola.position.set(fw * 0.25, topY + 0.6, 0);
    tGroup.add(crownSlab, skyVillaPool, pergola);
  } else if (towerStyle === 'himalayan-gable') {
    // Sloped dark-slate gable pyramid crown + timber deck soffit
    const eave = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.8, 0.18, fd + 0.8), timberMat);
    eave.position.set(0, topY + 0.09, 0);
    const roofSlate = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(fw, fd) * 0.78, 1.55, 4),
      new THREE.MeshStandardMaterial({ color: '#2B313B', roughness: 0.65 }),
    );
    roofSlate.rotation.y = Math.PI / 4;
    roofSlate.position.set(0, topY + 0.92, 0);
    tGroup.add(eave, roofSlate);
  } else {
    const crownSlab = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.55, 0.32, fd + 0.55), trimMat);
    crownSlab.position.set(0, topY + 0.18, 0);
    const greenTop = new THREE.Mesh(new THREE.BoxGeometry(fw * 0.74, 0.16, fd * 0.66), canopyMat);
    greenTop.position.set(0, topY + 0.4, 0);
    tGroup.add(crownSlab, greenTop);
  }
}

export function buildProjectScene(
  property: Property,
  profile: Project3DProfile,
  initialPalette: FinishPalette,
  initialVariantIdx: number,
): UnifiedSceneHandles {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#141722', 0.0056);

  const skyMaterial = createSkyDomeShader();
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(320, 32, 24), skyMaterial));

  const heroBounds =
    profile.archetype === 'plotted-township' || profile.archetype === 'agro-estate'
      ? { cx: 2, cz: 2, w: 48, d: 40 }
      : profile.archetype === 'logistics-warehouse'
        ? { cx: 2, cz: 2, w: 50, d: 36 }
        : { cx: 2, cz: 2, w: 46, d: 38 };

  const backdropMats = buildEnvironmentContext(
    scene,
    profile.backdrop,
    heroBounds,
    profile.accentColor,
    { lat: property.latitude, lng: property.longitude },
  );
  const windowTex = createWindowFacadeTexture();
  const curtainGridTex = createArchitecturalCurtainGridTexture();
  const sideFinTex = createCheckeredSideFinTexture();
  const turfTex = createGrassTurfTexture();
  const stoneTex = createTravertineStoneTexture();
  const rippleTex = createWaterRippleBumpTexture();

  const { clusters: neighbours, matRefs: neighbourMats } = buildDynamicNeighbours(
    scene,
    property.nearbyProjects.length > 0 ? property.nearbyProjects : ['Sector Express Hub', 'Green Corridor Park'],
    profile,
    windowTex,
    backdropMats.parkLawnMat,
  );

  // Studio Lighting + Crisp 2048px Shadows
  const hemiLight = new THREE.HemisphereLight('#7894BF', '#24201C', 1.48);
  const sunLight = new THREE.DirectionalLight('#FFC088', 3.0);
  sunLight.position.set(-28, 34, 24);
  configureCrispSunShadow(sunLight);
  const fillLight = new THREE.DirectionalLight('#6A8EC2', 1.35);
  fillLight.position.set(24, 18, -22);
  scene.add(hemiLight, sunLight, fillLight);

  const interactiveMeshes: THREE.Mesh[] = [];
  const entries: MeshSelectionEntry[] = [];
  const itemMap: Record<string, SelectableItemMeta> = {};
  const itemIds: string[] = [];
  const coneMats: THREE.MeshBasicMaterial[] = [];
  const beaconMats: THREE.MeshStandardMaterial[] = [];
  const fanMeshes: THREE.Object3D[] = [];
  const floodBulbMat = new THREE.MeshStandardMaterial({
    color: '#FFF6E5',
    emissive: '#FFCC7A',
    emissiveIntensity: 2.0,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: profile.accentColor,
    emissive: profile.accentColor,
    emissiveIntensity: 0.32,
    roughness: 0.42,
    metalness: 0.18,
  });
  const facadeMat = new THREE.MeshStandardMaterial({
    color: profile.facadeColorEvening,
    map: stoneTex,
    roughness: 0.48,
    metalness: 0.16,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#B8B0A4',
    map: stoneTex,
    roughness: 0.56,
    metalness: 0.08,
  });
  const timberMat = new THREE.MeshStandardMaterial({ color: '#6E4C34', roughness: 0.68 });
  const glassRailMat = new THREE.MeshPhysicalMaterial({
    color: '#A8CDE3',
    transparent: true,
    opacity: 0.34,
    roughness: 0.05,
    metalness: 0.15,
    clearcoat: 1.0,
  });
  const sideFinMat = new THREE.MeshStandardMaterial({ map: sideFinTex, roughness: 0.55 });
  const poolMat = createRealisticWaterMaterial(rippleTex);
  const turfMat = new THREE.MeshStandardMaterial({ color: '#1B462B', map: turfTex, roughness: 0.86 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: '#295432', roughness: 0.84 });

  // Central Podium / Travertine Promenade
  const podiumDeck = new THREE.Mesh(new THREE.BoxGeometry(30, 0.24, 23), trimMat);
  podiumDeck.position.set(2, -0.39, 2);
  podiumDeck.receiveShadow = true;
  const centralPad = new THREE.Mesh(new THREE.BoxGeometry(27, 0.28, 20), turfMat);
  centralPad.position.set(2, -0.35, 2);
  centralPad.receiveShadow = true;
  scene.add(podiumDeck, centralPad);

  const walkEW = new THREE.Mesh(new THREE.BoxGeometry(42, 0.1, 2.2), trimMat);
  walkEW.position.set(2, -0.34, 2);
  const walkNS = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 34), trimMat);
  walkNS.position.set(2, -0.34, 2);
  scene.add(walkEW, walkNS);

  // Contour Terraced Terrain if hill site (Dehradun / Rishikesh)
  if (profile.layoutPattern === 'slope-terraces') {
    [
      { y: -0.1, z: 6, d: 12 },
      { y: 1.1, z: -2, d: 10 },
      { y: 2.3, z: -10, d: 10 },
    ].forEach((step) => {
      const retainingWall = new THREE.Mesh(new THREE.BoxGeometry(42, 1.4, step.d), trimMat);
      retainingWall.position.set(2, step.y - 0.65, step.z);
      retainingWall.receiveShadow = true;
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(41, 0.12, step.d - 0.8), turfMat);
      lawn.position.set(2, step.y + 0.08, step.z);
      lawn.receiveShadow = true;
      scene.add(retainingWall, lawn);
    });
  }

  if (profile.archetype === 'plotted-township' || profile.archetype === 'agro-estate') {
    const isSlope = profile.layoutPattern === 'slope-terraces';
    // Grand Entry Gate Portal Arch (with Boom Barrier & Guard Cabin)
    [-3.4, 3.4].forEach((gx) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.6, 1.2), trimMat);
      pillar.position.set(2 + gx, 1.8, 20.2);
      pillar.castShadow = true;
      scene.add(pillar);
    });
    const gateArch = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.95, 1.6), accentMat);
    gateArch.position.set(2, 4.4, 20.2);
    const guardCabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.0, 1.8), glassRailMat);
    guardCabin.position.set(2, 0.5, 20.2);
    scene.add(gateArch, guardCabin);

    addModernistClubhousePodium(
      scene,
      2,
      isSlope ? -0.15 : -0.42,
      1.2,
      8.8,
      4.8,
      curtainGridTex,
      trimMat,
      accentMat,
    );
    const clubPool = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 2.8), poolMat);
    clubPool.position.set(2, isSlope ? 0.15 : -0.18, 6.2);
    scene.add(clubPool);

    addCabanaLoungerSet(scene, -1.8, isSlope ? 0.18 : -0.12, 6.2, Math.PI / 2);
    addCabanaLoungerSet(scene, 5.8, isSlope ? 0.18 : -0.12, 6.2, -Math.PI / 2);
    addPalmTree(scene, -2.5, -0.2, 3.8, 1.15);
    addPalmTree(scene, 6.5, -0.2, 3.8, 1.15);

    const cols = 4;
    const totalPlots = Math.min(profile.towerCount, 16);
    const planVariants = Math.max(1, property.floorPlans.length);

    for (let idx = 0; idx < totalPlots; idx++) {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const px = -14 + c * 9.5 + (c >= 2 ? 4.5 : 0);
      const pz = -10 + r * 7.8;
      const baseTerraceY = isSlope ? Math.max(0, 2 - r) * 1.15 : 0;
      const plotId = `P${idx + 1}`;
      const planIdx = idx % planVariants;
      const planSpec = property.floorPlans[planIdx];
      const scaleW = 5.4 + planIdx * 0.65;
      const scaleD = 4.6 + planIdx * 0.4;

      const parcelMat = new THREE.MeshStandardMaterial({
        color: profile.archetype === 'agro-estate' ? '#255B34' : '#214E33',
        map: turfTex,
        emissive: '#0B2415',
        emissiveIntensity: 0.18,
        roughness: 0.82,
      });
      const parcelMesh = new THREE.Mesh(new THREE.BoxGeometry(scaleW, 0.36, scaleD), parcelMat);
      parcelMesh.position.set(px, baseTerraceY - 0.28, pz);
      parcelMesh.userData = { itemId: plotId, floorNumber: 1 };
      parcelMesh.castShadow = true;
      parcelMesh.receiveShadow = true;
      scene.add(parcelMesh);

      const wallFrame = new THREE.Mesh(new THREE.BoxGeometry(scaleW + 0.18, 0.18, scaleD + 0.18), trimMat);
      wallFrame.position.set(px, baseTerraceY - 0.39, pz);
      scene.add(wallFrame);

      if (profile.archetype === 'agro-estate' || profile.towerStyle === 'himalayan-gable' || idx % 2 === 0) {
        const vw = scaleW * 0.5;
        const vd = scaleD * 0.46;
        const cottage = new THREE.Mesh(new THREE.BoxGeometry(vw, 1.65, vd), trimMat);
        cottage.position.set(px, baseTerraceY + 0.7, pz - scaleD * 0.12);
        cottage.castShadow = true;
        scene.add(cottage);

        if (profile.towerStyle === 'himalayan-gable') {
          const gable = new THREE.Mesh(
            new THREE.ConeGeometry(Math.max(vw, vd) * 0.72, 1.35, 4),
            new THREE.MeshStandardMaterial({ color: '#2B313B', roughness: 0.65 }),
          );
          gable.rotation.y = Math.PI / 4;
          gable.position.set(px, baseTerraceY + 2.1, pz - scaleD * 0.12);
          gable.castShadow = true;
          scene.add(gable);
        } else {
          const roof = new THREE.Mesh(new THREE.BoxGeometry(vw + 0.5, 0.18, vd + 0.5), timberMat);
          roof.position.set(px, baseTerraceY + 1.58, pz - scaleD * 0.12);
          scene.add(roof);
        }
      }

      if (profile.archetype === 'agro-estate') {
        addOakTree(scene, px - 1.4, baseTerraceY - 0.1, pz + 1.2, 0.72);
        addOakTree(scene, px + 1.4, baseTerraceY - 0.1, pz + 1.0, 0.65);
      } else {
        addPalmTree(scene, px + scaleW * 0.35, baseTerraceY - 0.1, pz + scaleD * 0.32, 0.62);
      }

      interactiveMeshes.push(parcelMesh);
      entries.push({
        itemId: plotId,
        floorNumber: 1,
        mesh: parcelMesh,
        baseColor: profile.archetype === 'agro-estate' ? '#255B34' : '#214E33',
        baseEmissive: '#0B2415',
      });
      itemIds.push(plotId);
      itemMap[plotId] = {
        id: plotId,
        label: `Plot ${idx + 1}`,
        subtitle: planSpec ? planSpec.label : property.areaDisplay,
        pos: [px, pz],
        rotY: 0,
        floors: 1,
        floorHeight: 1.5,
        baseY: baseTerraceY - 0.2,
      };
    }
  } else if (profile.archetype === 'logistics-warehouse') {
    const corrugatedTex = createCorrugatedSteelBumpTexture();
    const hazardTex = createHazardStripeTexture();
    const solarMat = new THREE.MeshStandardMaterial({
      color: '#173763',
      metalness: 0.85,
      roughness: 0.15,
      envMapIntensity: 1.4,
    });
    const metallicBayMat = new THREE.MeshStandardMaterial({
      color: '#2B323D',
      bumpMap: corrugatedTex,
      bumpScale: 0.045,
      roughness: 0.36,
      metalness: 0.62,
      envMapIntensity: 1.05,
    });
    const hazardApronMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.62 });
    const bayCount = Math.min(profile.towerCount, 4);

    for (let i = 0; i < bayCount; i++) {
      const bx = -13 + (i % 2) * 26;
      const bz = -6 + Math.floor(i / 2) * 16;
      const bayId = `Bay ${String.fromCharCode(65 + i)}`;
      const bayW = 17.5;
      const bayD = 10.5;
      const bayH = 5.4;

      const bayMat = metallicBayMat.clone();
      const bayMesh = new THREE.Mesh(new THREE.BoxGeometry(bayW, bayH, bayD), bayMat);
      bayMesh.position.set(bx, bayH / 2 - 0.5, bz);
      bayMesh.userData = { itemId: bayId, floorNumber: 1 };
      bayMesh.castShadow = true;
      bayMesh.receiveShadow = true;
      scene.add(bayMesh);

      const clerestory = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.08, 0.55, bayD + 0.08), glassRailMat);
      clerestory.position.set(bx, bayH - 1.3, bz);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.14, 0.32, bayD + 0.14), accentMat);
      stripe.position.set(bx, bayH - 0.72, bz);
      const dockApron = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.4, 0.08, 0.9), hazardApronMat);
      dockApron.position.set(bx, -0.42, bz + bayD / 2 + 0.45);
      scene.add(clerestory, stripe, dockApron);

      for (let sr = -1; sr <= 1; sr++) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(bayW * 0.78, 0.14, 2.2), solarMat);
        panel.position.set(bx, bayH - 0.32, bz + sr * 3.0);
        panel.rotation.x = 0.14;
        scene.add(panel);
      }

      // Rooftop HVAC chiller vents & perimeter rail mounted cleanly on roof corner
      const bayRoofGroup = new THREE.Group();
      bayRoofGroup.position.set(bx + bayW * 0.25, 0, bz);
      addRooftopHVACCluster(bayRoofGroup, bayH - 0.48, 5.2, 4.2, i === 0, beaconMats, fanMeshes);
      scene.add(bayRoofGroup);

      for (let d = -2; d <= 2; d++) {
        const dx = bx + d * 3.1;
        const door = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 0.15), trimMat);
        door.position.set(dx, 0.75, bz + bayD / 2 + 0.08);
        scene.add(door);
        if ((d + i) % 2 === 0) {
          addArticulatedCargoTruck(
            scene,
            dx,
            -0.44,
            bz + bayD / 2 + 3.25,
            0,
            d % 2 === 0 ? profile.accentColor : '#D97706',
            corrugatedTex,
            d === 0 ? '#94A3B8' : '#E2E8F0',
          );
        }
      }

      interactiveMeshes.push(bayMesh);
      entries.push({ itemId: bayId, floorNumber: 1, mesh: bayMesh, baseColor: '#2B323D', baseEmissive: '#000000' });
      itemIds.push(bayId);
      itemMap[bayId] = {
        id: bayId,
        label: bayId,
        subtitle: property.floorPlans[i % Math.max(1, property.floorPlans.length)]?.label || 'FM2 Bay',
        pos: [bx, bz],
        rotY: 0,
        floors: 1,
        floorHeight: 3.5,
        baseY: -0.5,
      };
    }

    // High-mast perimeter floodlight towers + volumetric light cones
    [
      [-24, -14, Math.PI * 0.25],
      [28, -14, -Math.PI * 0.25],
      [-24, 18, Math.PI * 0.75],
      [28, 18, -Math.PI * 0.75],
    ].forEach(([lx, lz, rot]) => addHighMastFloodlight(scene, lx, -0.46, lz, rot, floodBulbMat, coneMats));

    // Tactical guard gatehouse + concrete Jersey barriers + fleet sedans + yard highway rig
    addGuardGatehouse(scene, -1.2, -0.44, 19.2, 0, profile.accentColor, hazardTex);
    [-16, -12, -8, 10, 14, 18].forEach((cx) => addConcreteBarrier(scene, cx, -0.44, 19.0, 0, hazardTex));
    addArticulatedCargoTruck(scene, 9.5, -0.44, 21.8, -Math.PI / 2, '#E11D48', corrugatedTex, '#CBD5E1');
    addParkedSedan(scene, -10.5, -0.44, 17.2, Math.PI * 0.5, '#1E293B');
    addParkedSedan(scene, -13.2, -0.44, 17.2, Math.PI * 0.5, '#E2E8F0');
  } else {
    // Highrise Residential / Iconic Cluster / Cricket Stadium Ring / Resort & Villas / Commercial
    const isCommercial = profile.archetype === 'commercial-plaza';
    const isResort = profile.archetype === 'resort-lowrise-villas';
    const count = Math.min(profile.towerCount, 14);

    if (profile.layoutPattern === 'resort-lagoon') {
      const lagoonStoneRim = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.28, 12.2), trimMat);
      lagoonStoneRim.position.set(2, -0.34, 2);
      const lagoon = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.24, 10.6), poolMat);
      lagoon.position.set(2, -0.24, 2);
      const upperCascade = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 4.4), trimMat);
      upperCascade.position.set(2, 0.04, -1.6);
      const upperWater = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.58, 3.6), poolMat);
      upperWater.position.set(2, 0.08, -1.6);
      const timberBridge = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 11.4), timberMat);
      timberBridge.position.set(2, -0.04, 2.2);
      timberBridge.castShadow = true;
      scene.add(lagoonStoneRim, lagoon, upperCascade, upperWater, timberBridge);

      addCabanaLoungerSet(scene, -7.2, -0.12, 2.2, Math.PI / 2);
      addCabanaLoungerSet(scene, 11.2, -0.12, 2.2, -Math.PI / 2);
      [-8.5, 12.5].forEach((px) => {
        addPalmTree(scene, px, -0.2, -4.5, 1.15);
        addPalmTree(scene, px, -0.2, 8.2, 1.15);
      });
    } else if (profile.layoutPattern === 'cricket-stadium-ring') {
      // Full Centerpiece Cricket Stadium Ground + Chalk Rope + Pitch Strip + Spectator Pavilion
      const stadiumTurf = new THREE.Mesh(new THREE.CircleGeometry(10.5, 42), backdropMats.fairwayMat);
      stadiumTurf.rotation.x = -Math.PI / 2;
      stadiumTurf.scale.set(1.22, 0.94, 1);
      stadiumTurf.position.set(2, -0.18, 2);
      const boundaryRope = new THREE.Mesh(
        new THREE.RingGeometry(9.6, 9.9, 42),
        new THREE.MeshStandardMaterial({ color: '#F4F1EA' }),
      );
      boundaryRope.rotation.x = -Math.PI / 2;
      boundaryRope.scale.set(1.22, 0.94, 1);
      boundaryRope.position.set(2, -0.16, 2);
      const pitchStrip = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 1.3), backdropMats.bunkerMat);
      pitchStrip.position.set(2, -0.14, 2);
      const cricketPavilion = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.8, 3.2), trimMat);
      cricketPavilion.position.set(2, 0.7, 13.5);
      const pavilionRoof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.24, 4.0), accentMat);
      pavilionRoof.position.set(2, 1.75, 13.5);
      scene.add(stadiumTurf, boundaryRope, pitchStrip, cricketPavilion, pavilionRoof);
    } else if (!isCommercial) {
      addModernistClubhousePodium(
        scene,
        2,
        -0.42,
        -2.5,
        9.6,
        4.4,
        curtainGridTex,
        trimMat,
        accentMat,
      );
      const centralPool = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.16, 3.8), poolMat);
      centralPool.position.set(2, -0.18, 4.2);
      scene.add(centralPool);
      addCabanaLoungerSet(scene, -2.8, -0.14, 4.2, Math.PI / 2);
      addCabanaLoungerSet(scene, 6.8, -0.14, 4.2, -Math.PI / 2);
      addPalmTree(scene, -5.2, -0.2, -1.5, 1.2);
      addPalmTree(scene, 9.2, -0.2, -1.5, 1.2);
      addOakTree(scene, -7.2, -0.2, 6.8, 1.25);
      addOakTree(scene, 11.2, -0.2, 6.8, 1.25);
    } else {
      const fountainRim = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.35, 24), trimMat);
      fountainRim.position.set(2, -0.14, 4.5);
      const fountainWater = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.38, 24), poolMat);
      fountainWater.position.set(2, -0.11, 4.5);
      scene.add(fountainRim, fountainWater);
      addCabanaLoungerSet(scene, -3.5, -0.14, 5.5, 0.3);
      addCabanaLoungerSet(scene, 7.5, -0.14, 5.5, -0.3);
    }

    for (let i = 0; i < count; i++) {
      // Iconic Cluster (Godrej Nest): D1 is landmark tower, A1..C1 are outer towers
      const isIconicD1 = profile.layoutPattern === 'iconic-cluster' && i === 0;
      const isLowRiseResortWing = profile.layoutPattern === 'resort-lagoon' && i < 4;
      const isGolfVilla = profile.layoutPattern === 'towers-and-villas' && i < 4;

      const id = isCommercial
        ? `Block ${String.fromCharCode(65 + i)}`
        : isIconicD1
          ? 'D1'
          : isGolfVilla
            ? `V${i + 1}`
            : `T${i + 1}`;

      let tx = 0;
      let tz = 0;
      let rotY = 0;
      let baseElevY = -0.5;

      if (profile.layoutPattern === 'iconic-cluster') {
        if (isIconicD1) {
          tx = 2;
          tz = -10.5;
          rotY = 0;
        } else {
          const ang = -0.3 + ((i - 1) / Math.max(1, count - 2)) * (Math.PI + 0.6);
          tx = 2 + Math.cos(ang) * 16.5;
          tz = 3 + Math.sin(ang) * 12.5;
          rotY = -ang - Math.PI / 2;
        }
      } else if (profile.layoutPattern === 'resort-lagoon') {
        if (isLowRiseResortWing) {
          const spots: [number, number, number][] = [
            [-9.5, 2.0, Math.PI / 2],
            [13.5, 2.0, -Math.PI / 2],
            [2.0, -7.8, 0],
            [2.0, 11.8, Math.PI],
          ];
          [tx, tz, rotY] = spots[i];
        } else {
          const outerIdx = i - 4;
          const ang = -2.4 + (outerIdx / 3) * 2.0;
          tx = 2 + Math.cos(ang) * 18.5;
          tz = -1 + Math.sin(ang) * 15.0;
          rotY = -ang + Math.PI / 2;
        }
      } else if (profile.layoutPattern === 'towers-and-villas') {
        if (isGolfVilla) {
          tx = -11.5 + i * 9.0;
          tz = 12.0;
          rotY = Math.PI;
        } else {
          const tIdx = i - 4;
          tx = -11.5 + tIdx * 9.0;
          tz = -12.0;
          rotY = 0;
        }
      } else if (profile.layoutPattern === 'crescent') {
        const ang = -2.2 + (i / Math.max(1, count - 1)) * 1.9;
        tx = 2 + Math.cos(ang) * 18;
        tz = 2 + Math.sin(ang) * 14;
        rotY = -ang + Math.PI / 2;
      } else if (profile.layoutPattern === 'twin-rows') {
        const half = Math.ceil(count / 2);
        const col = i % half;
        const row = Math.floor(i / half);
        tx = -((half - 1) * 7.2) / 2 + 2 + col * 7.2;
        tz = row === 0 ? -10.5 : 13.5;
        rotY = row === 0 ? 0 : Math.PI;
      } else if (profile.layoutPattern === 'podium-tower') {
        tx = -11 + i * 8.6;
        tz = i % 2 === 0 ? 5 : -5;
        rotY = 0;
      } else if (profile.layoutPattern === 'slope-terraces') {
        tx = -12 + (i % 3) * 12;
        tz = i < 3 ? 6 : -8;
        baseElevY = i < 3 ? -0.3 : 1.9;
        rotY = 0;
      } else {
        const ang = (i / count) * Math.PI * 2;
        tx = 2 + Math.cos(ang) * 17.5;
        tz = 2 + Math.sin(ang) * 14.2;
        rotY = -ang - Math.PI / 2;
      }

      const towerFloors = isGolfVilla
        ? 3
        : isLowRiseResortWing
          ? 7
          : isIconicD1
            ? 31
            : isCommercial
              ? i === 1 || i === 2
                ? profile.floorsPerTower
                : 5
              : profile.towerStyle === 'neo-classical' && i >= 3
                ? profile.floorsPerTower + 3
                : Math.max(5, profile.floorsPerTower - (i % 3));

      const baseW = isCommercial ? 6.8 : isLowRiseResortWing ? 8.2 : isGolfVilla ? 5.6 : isIconicD1 ? 6.0 : 4.8;
      const baseD = isCommercial ? 5.0 : isLowRiseResortWing ? 3.4 : isGolfVilla ? 4.4 : 2.5;
      const tGroup = new THREE.Group();
      tGroup.position.set(tx, baseElevY, tz);
      tGroup.rotation.y = rotY;

      const lobbyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(baseW + 0.3, FLOOR_HEIGHT * 1.3, baseD + 0.3),
        accentMat,
      );
      lobbyMesh.position.set(0, FLOOR_HEIGHT * 0.6, 0);
      tGroup.add(lobbyMesh);

      if (profile.towerStyle === 'canary-fin') {
        const finL = new THREE.Mesh(new THREE.BoxGeometry(0.22, towerFloors * FLOOR_HEIGHT + 1, baseD + 0.2), sideFinMat);
        finL.position.set(-baseW / 2 - 0.1, (towerFloors * FLOOR_HEIGHT) / 2 + 0.5, 0);
        tGroup.add(finL);
      }

      for (let f = 0; f < towerFloors; f++) {
        const floorNum = f + 1;
        const fy = 0.55 + f * FLOOR_HEIGHT;
        const isGround = floorNum === 1;
        const setbackScale = isLowRiseResortWing && f >= towerFloors - 2 ? 0.85 : 1.0;
        const fw = baseW * setbackScale;
        const fd = baseD * setbackScale;

        const baseColor = isGround ? profile.accentColor : profile.facadeColorEvening;
        const baseEmissive = isGround ? profile.accentColor : (floorNum + i) % 3 === 0 ? '#E79B4E' : '#252B36';

        const floorMat = new THREE.MeshStandardMaterial({
          color: baseColor,
          map: isGround ? null : windowTex,
          emissiveMap: isGround ? null : windowTex,
          emissive: baseEmissive,
          emissiveIntensity: isGround ? 0.48 : 0.46,
          roughness: isCommercial ? 0.14 : 0.25,
          metalness: isCommercial ? 0.72 : 0.48,
          envMapIntensity: 1.15,
        });
        const floorMesh = new THREE.Mesh(
          new THREE.BoxGeometry(fw - 0.08, FLOOR_HEIGHT * 0.74, fd - 0.1),
          floorMat,
        );
        floorMesh.position.set(0, fy, 0);
        floorMesh.userData = { itemId: id, floorNumber: floorNum };
        floorMesh.castShadow = true;
        floorMesh.receiveShadow = true;
        tGroup.add(floorMesh);
        interactiveMeshes.push(floorMesh);
        entries.push({ itemId: id, floorNumber: floorNum, mesh: floorMesh, baseColor, baseEmissive });

        const slab = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.26, FLOOR_HEIGHT * 0.2, fd + 0.44), trimMat);
        slab.position.set(0, fy - FLOOR_HEIGHT * 0.39, 0.08);
        slab.castShadow = true;
        const frontRail = new THREE.Mesh(
          new THREE.BoxGeometry(fw + 0.18, FLOOR_HEIGHT * 0.42, 0.04),
          glassRailMat,
        );
        frontRail.position.set(0, fy - FLOOR_HEIGHT * 0.12, (fd + 0.42) / 2);
        tGroup.add(slab, frontRail);
      }

      const topY = 0.55 + towerFloors * FLOOR_HEIGHT;
      const hasArchitecturalShell =
        profile.towerStyle !== 'spanish-arches' && profile.towerStyle !== 'himalayan-gable' && !isGolfVilla;
      if (hasArchitecturalShell) {
        addModernistTowerDetails(tGroup, {
          fw: baseW,
          fd: baseD,
          floors: towerFloors,
          floorHeight: FLOOR_HEIGHT,
          topY,
          curtainTex: curtainGridTex,
          claddingMat: trimMat,
          includePenthousePortal: true,
        });
        addRooftopHVACCluster(
          tGroup,
          topY + 2.1,
          baseW * 0.54,
          baseD * 0.44,
          towerFloors >= 14,
          beaconMats,
          fanMeshes,
        );
      } else {
        addTowerRoofAndFacadeStyle(
          tGroup,
          isGolfVilla ? 'himalayan-gable' : profile.towerStyle,
          baseW,
          baseD,
          topY,
          trimMat,
          accentMat,
          timberMat,
          canopyMat,
          poolMat,
        );
      }

      scene.add(tGroup);
      itemIds.push(id);
    itemMap[id] = {
        id,
        label: isCommercial ? id : isIconicD1 ? 'Iconic Tower D1' : isGolfVilla ? `Golf Villa ${i + 1}` : `Tower ${i + 1}`,
        subtitle: profile.featureAmenity,
        pos: [tx, tz],
        rotY,
        floors: towerFloors,
        floorHeight: FLOOR_HEIGHT,
        baseY: baseElevY,
      };
    }

    // Perimeter street floodlights, gatehouse & parked vehicles
    addHighMastFloodlight(scene, -20, -0.46, 20, Math.PI * 0.75, floodBulbMat, coneMats);
    addHighMastFloodlight(scene, 24, -0.46, 20, -Math.PI * 0.75, floodBulbMat, coneMats);
    addGuardGatehouse(scene, -0.5, -0.44, 20.5, 0, profile.accentColor, createHazardStripeTexture());
    addParkedSedan(scene, -6.5, -0.44, 21.8, Math.PI * 0.5, '#1E293B');
    addParkedSedan(scene, -10.5, -0.44, 21.8, Math.PI * 0.5, '#CBD5E1');
    addParkedSedan(scene, 8.2, -0.44, 21.8, -Math.PI * 0.5, '#334155');
  }

  // Cutaway Group
  const interiorLights: THREE.PointLight[] = [];
  const cutawayMaterials = createSharedCutawayMaterials(initialPalette);
  const apartmentGroup = new THREE.Group();
  populateAssetCutaway(apartmentGroup, profile.cutawayStyle, initialVariantIdx, cutawayMaterials, interiorLights);
  apartmentGroup.position.set(2, 6, 2);
  apartmentGroup.scale.setScalar(0.45);
  apartmentGroup.visible = false;
  scene.add(apartmentGroup);

  let currentLightMode: LightMode = 'evening';

  const setCutawayVariant = (segmentOrIdx: SegmentId | number) => {
    const idx =
      typeof segmentOrIdx === 'number'
        ? segmentOrIdx
        : ['3bhk-elite', '3bhk-deluxe', '3bhk-luxury', '4bhk-luxury', 'duplex-penthouse'].indexOf(segmentOrIdx);
    populateAssetCutaway(apartmentGroup, profile.cutawayStyle, Math.max(0, idx), cutawayMaterials, interiorLights);
    interiorLights.forEach((l) => {
      l.intensity = currentLightMode === 'evening' ? 3.4 : 1.15;
    });
  };

  const applyFinish = (palette: FinishPalette) => applyFinishToMaterials(cutawayMaterials, palette);

  const applyLightMode = (mode: LightMode) => {
    currentLightMode = mode;
    const isEv = mode === 'evening';
    skyMaterial.uniforms.uTopColor.value.set(isEv ? '#0A1021' : '#5F8EBD');
    skyMaterial.uniforms.uMidColor.value.set(isEv ? '#2B2034' : '#A9C9E3');
    skyMaterial.uniforms.uHorizonColor.value.set(isEv ? '#D17444' : '#EFE8DB');
    skyMaterial.uniforms.uBottomColor.value.set(isEv ? '#0B0E14' : '#2D404F');
    scene.fog = new THREE.FogExp2(isEv ? '#151824' : '#C5D8E6', isEv ? 0.0056 : 0.0038);
    backdropMats.waterMaterial.color.set(isEv ? '#9CA8B5' : '#F2F4F7');
    backdropMats.parkLawnMat.color.set(isEv ? '#1B4329' : '#3A7449');
    backdropMats.fairwayMat.color.set(isEv ? '#245934' : '#448B54');
    backdropMats.greenMat.color.set(isEv ? '#337B44' : '#55A664');
    backdropMats.bunkerMat.color.set(isEv ? '#C6B392' : '#E2D5B6');
    backdropMats.roadMat.color.set(isEv ? '#1B1F27' : '#555B64');
    backdropMats.roadMarkMat.emissiveIntensity = isEv ? 0.14 : 0.02;
    backdropMats.pondMat.emissiveIntensity = isEv ? 0.38 : 0.12;
    backdropMats.heroBorderMat.emissiveIntensity = isEv ? 0.42 : 0.18;
    turfMat.color.set(isEv ? '#1B462B' : '#3B764A');
    poolMat.emissiveIntensity = isEv ? 0.38 : 0.12;
    facadeMat.color.set(isEv ? profile.facadeColorEvening : profile.facadeColorDaylight);
    hemiLight.color.set(isEv ? '#7894BF' : '#DCE9F7');
    hemiLight.groundColor.set(isEv ? '#24201C' : '#4A5144');
    hemiLight.intensity = isEv ? 1.15 : 1.38;
    sunLight.color.set(isEv ? '#FFC088' : '#FFF6E3');
    sunLight.intensity = isEv ? 2.45 : 2.65;
    fillLight.intensity = isEv ? 0.95 : 1.05;

    entries.forEach((e) => {
      const m = e.mesh.material as THREE.MeshStandardMaterial;
      if (m.map) {
        m.emissiveIntensity = isEv ? 0.46 : 0.06;
        m.color.set(isEv ? profile.facadeColorEvening : profile.facadeColorDaylight);
        m.needsUpdate = true;
      }
    });

    neighbourMats.forEach((m) => {
      m.windowMat.map = isEv ? windowTex : null;
      m.windowMat.emissiveIntensity = isEv ? 0.44 : 0;
      m.windowMat.color.set(isEv ? '#121824' : '#798E9E');
      m.bodyMat.color.set(isEv ? '#1E2430' : '#D5CDC0');
      m.podiumMat.color.set(isEv ? '#272421' : '#C2B4A2');
      m.windowMat.needsUpdate = true;
    });
    cutawayMaterials.pendantBulb.emissiveIntensity = isEv ? 1.65 : 0.25;
    floodBulbMat.emissiveIntensity = isEv ? 2.0 : 0.35;
    coneMats.forEach((cm) => {
      cm.opacity = isEv ? 0.085 : 0.014;
    });
    interiorLights.forEach((l) => {
      l.intensity = isEv ? 3.4 : 1.15;
    });
  };

  const setNearbyRadiusKm = createNearbyRadiusRingController(scene, 2, 2);

  const setTimeOfDay = (tRaw: number) => {
    const t = THREE.MathUtils.clamp(tRaw, 0, 1);
    const prevMode = currentLightMode;
    const isEv = t > 0.26;
    if ((isEv ? 'evening' : 'daylight') !== prevMode) {
      applyLightMode(isEv ? 'evening' : 'daylight');
    }
    interpolateTimeOfDayLighting(t, skyMaterial, scene, hemiLight, sunLight, fillLight);
    const glowFactor = THREE.MathUtils.clamp((t - 0.18) / 0.82, 0, 1);
    backdropMats.roadMarkMat.emissiveIntensity = 0.02 + glowFactor * 0.18;
    backdropMats.heroBorderMat.emissiveIntensity = 0.16 + glowFactor * 0.42;
    floodBulbMat.emissiveIntensity = 0.35 + glowFactor * 2.1;
    coneMats.forEach((cm) => {
      cm.opacity = 0.01 + glowFactor * 0.095;
    });
  };

  const highlightSelection = (itemId: string, floorNumber: number, isCutawayOpen: boolean) => {
    entries.forEach((entry) => {
      const mat = entry.mesh.material as THREE.MeshStandardMaterial;
      const isSelected = entry.itemId === itemId && entry.floorNumber === floorNumber;
      const isSameItem = entry.itemId === itemId;
      if (isSelected) {
        mat.color.set(profile.accentColor);
        mat.emissive.set(profile.accentColor);
        mat.emissiveIntensity = isCutawayOpen ? 1.05 : 0.85;
      } else {
        mat.color.set(
          currentLightMode === 'daylight'
            ? profile.facadeColorDaylight
            : isSameItem
              ? '#2B3442'
              : entry.baseColor,
        );
        mat.emissive.set(entry.baseEmissive);
        mat.emissiveIntensity = currentLightMode === 'daylight' ? 0.08 : isSameItem ? 0.42 : 0.28;
      }
    });
  };

  const onFrame = (elapsedSec: number) => {
    if (skyMaterial.uniforms.uTime) {
      skyMaterial.uniforms.uTime.value = elapsedSec;
    }
    rippleTex.offset.x = (elapsedSec * 0.03) % 1;
    rippleTex.offset.y = (elapsedSec * 0.02) % 1;
    backdropMats.rippleTex.offset.x = (elapsedSec * 0.025) % 1;
    backdropMats.rippleTex.offset.y = (elapsedSec * 0.018) % 1;
    if (backdropMats.trainMesh) {
      backdropMats.trainMesh.position.x = Math.sin(elapsedSec * 0.35) * 42;
    }
    fanMeshes.forEach((fan, idx) => {
      fan.rotation.y = elapsedSec * (4.5 + (idx % 3) * 0.6);
    });
    const pulse = 0.55 + Math.max(0, Math.sin(elapsedSec * 3.8)) * 1.95;
    beaconMats.forEach((bm) => {
      bm.emissiveIntensity = pulse;
    });
    backdropMats.strobeMats.forEach((sm, idx) => {
      sm.emissiveIntensity = 0.6 + Math.max(0, Math.sin(elapsedSec * 4.2 + idx * 0.5)) * 1.85;
    });
  };

  const isGroundOriented =
    profile.archetype === 'plotted-township' ||
    profile.archetype === 'agro-estate' ||
    profile.archetype === 'logistics-warehouse';

  return {
    scene,
    interactiveMeshes,
    itemMap,
    itemIds,
    neighbours,
    heroLabelPos: [2, isGroundOriented ? 8.5 : 18, 2],
    apartmentGroup,
    cutawayAnchorPos: new THREE.Vector3(2, isGroundOriented ? 3.5 : 9, 2),
    cameraPresets: {
      skyline: isGroundOriented
        ? { pos: [26, 22, 34], target: [2, 1, 2] }
        : { pos: [26, 15.5, -28], target: [2, 6.5, 2] },
      twist: isGroundOriented
        ? { pos: [14, 10, 18], target: [2, 1.5, 2] }
        : { pos: [12, 12.5, -14], target: [-6, 8.5, 0] },
      golf:
        profile.backdrop === 'himalayan-ganga'
          ? { pos: [-16, 12.5, -2], target: [8, 4.2, -38] }
          : { pos: [-8, 12, 10], target: [16, 1.2, -30] },
      surroundings: { pos: [-12, 66, 106], target: [-6, 1, -4] },
    },
    applyFinish,
    applyLightMode,
    setTimeOfDay,
    setNearbyRadiusKm,
    setCutawayVariant,
    highlightSelection,
    onFrame,
  };
}
