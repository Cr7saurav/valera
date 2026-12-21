import * as THREE from 'three';
import {
  CANARY_TOWERS,
  CanaryTowerSpec,
  FinishPalette,
  LightMode,
  NEIGHBOURING_SOCIETIES,
  SegmentId,
  TowerId,
} from '@/lib/canary3dData';
import {
  FLOOR_HEIGHT,
  Neighbour3DCluster,
  SelectableItemMeta,
  UnifiedSceneHandles,
  addCabanaLoungerSet,
  addHighMastFloodlight,
  addModernistTowerDetails,
  addOakTree,
  addPalmTree,
  addParkedSedan,
  addRooftopHVACCluster,
  applyFinishToMaterials,
  configureCrispSunShadow,
  createAerialSatelliteGroundTexture,
  createArchitecturalCurtainGridTexture,
  createCheckeredSideFinTexture,
  createGrassTurfTexture,
  createNearbyRadiusRingController,
  createRealisticWaterMaterial,
  createSharedCutawayMaterials,
  createSkyDomeShader,
  createTravertineStoneTexture,
  createWaterRippleBumpTexture,
  createWeatheredAsphaltTexture,
  createWindowFacadeTexture,
  interpolateTimeOfDayLighting,
  populateCanaryCutaway,
} from './shared3dHelpers';

interface CanaryFloorEntry {
  towerId: TowerId;
  floorNumber: number;
  mesh: THREE.Mesh;
}

function buildSingleCanaryTower(
  spec: CanaryTowerSpec,
  mats: {
    slabFasciaMat: THREE.MeshStandardMaterial;
    darkFrameMat: THREE.MeshStandardMaterial;
    sideFinMat: THREE.MeshStandardMaterial;
    glassRailMat: THREE.MeshPhysicalMaterial;
    roofCanopyMat: THREE.MeshStandardMaterial;
  },
  floorEntries: CanaryFloorEntry[],
  allFloorMeshes: THREE.Mesh[],
): THREE.Group {
  const towerGroup = new THREE.Group();
  towerGroup.position.set(spec.pos[0], -0.5, spec.pos[1]);
  towerGroup.rotation.y = spec.rotY;

  const isHWing = spec.wingType === 'h-wing';
  const bodyW = isHWing ? 4.8 : 5.4;
  const bodyD = isHWing ? 2.4 : 1.75;
  const totalH = spec.floors * FLOOR_HEIGHT;

  const lobbyBox = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 0.3, FLOOR_HEIGHT * 1.35, bodyD + 0.3),
    new THREE.MeshStandardMaterial({
      color: '#222630',
      emissive: '#FFBE76',
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.5,
    }),
  );
  lobbyBox.position.set(0, FLOOR_HEIGHT * 0.65, 0);
  towerGroup.add(lobbyBox);

  const sideFinLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, totalH + FLOOR_HEIGHT * 1.4, bodyD + 0.16),
    mats.sideFinMat,
  );
  sideFinLeft.position.set(-bodyW / 2 - 0.1, (totalH + FLOOR_HEIGHT * 1.4) / 2, 0);
  sideFinLeft.castShadow = true;

  const sideFinRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, totalH + FLOOR_HEIGHT * 1.4, bodyD + 0.16),
    mats.sideFinMat,
  );
  sideFinRight.position.set(bodyW / 2 + 0.1, (totalH + FLOOR_HEIGHT * 1.4) / 2, 0);
  sideFinRight.castShadow = true;
  towerGroup.add(sideFinLeft, sideFinRight);

  for (let i = 0; i < spec.floors; i++) {
    const floorNum = i + 1;
    const fy = 0.55 + i * FLOOR_HEIGHT;
    const isEven = floorNum % 2 === 0;
    const isAmenity = floorNum === 1;
    const isDuplex = spec.hasDuplexCrown && floorNum >= 28;

    const coreMat = new THREE.MeshStandardMaterial({
      color: isAmenity ? '#E0794B' : '#1E2430',
      emissive: new THREE.Color(
        isAmenity
          ? '#DF5332'
          : isDuplex
            ? '#E69F58'
            : (floorNum + spec.id.charCodeAt(0)) % 3 === 0
              ? '#E79B4E'
              : '#42362B',
      ),
      emissiveIntensity: isAmenity ? 0.6 : floorNum % 2 === 0 ? 0.42 : 0.22,
      roughness: 0.25,
      metalness: 0.55,
      envMapIntensity: 1.0,
    });

    const coreMesh = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW - 0.08, FLOOR_HEIGHT * 0.74, bodyD - 0.1),
      coreMat,
    );
    coreMesh.position.set(0, fy, 0);
    coreMesh.userData = { itemId: spec.id, floorNumber: floorNum };
    coreMesh.castShadow = true;
    towerGroup.add(coreMesh);
    floorEntries.push({ towerId: spec.id, floorNumber: floorNum, mesh: coreMesh });
    allFloorMeshes.push(coreMesh);

    const fascia = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.18, FLOOR_HEIGHT * 0.22, bodyD + 0.22),
      mats.slabFasciaMat,
    );
    fascia.position.set(0, fy - FLOOR_HEIGHT * 0.39, 0);
    fascia.castShadow = true;
    towerGroup.add(fascia);

    const deckW = bodyW * 0.36;
    const leftDeckDepth = isEven ? 0.52 : 0.24;
    const rightDeckDepth = isEven ? 0.24 : 0.52;

    const leftDeck = new THREE.Mesh(new THREE.BoxGeometry(deckW, FLOOR_HEIGHT * 0.18, leftDeckDepth), mats.slabFasciaMat);
    leftDeck.position.set(-bodyW * 0.26, fy - FLOOR_HEIGHT * 0.38, bodyD / 2 + leftDeckDepth / 2);
    const rightDeck = new THREE.Mesh(new THREE.BoxGeometry(deckW, FLOOR_HEIGHT * 0.18, rightDeckDepth), mats.slabFasciaMat);
    rightDeck.position.set(bodyW * 0.26, fy - FLOOR_HEIGHT * 0.38, bodyD / 2 + rightDeckDepth / 2);
    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(deckW, FLOOR_HEIGHT * 0.42, 0.04), mats.glassRailMat);
    leftRail.position.set(-bodyW * 0.26, fy - FLOOR_HEIGHT * 0.1, bodyD / 2 + leftDeckDepth - 0.02);
    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(deckW, FLOOR_HEIGHT * 0.42, 0.04), mats.glassRailMat);
    rightRail.position.set(bodyW * 0.26, fy - FLOOR_HEIGHT * 0.1, bodyD / 2 + rightDeckDepth - 0.02);
    towerGroup.add(leftDeck, rightDeck, leftRail, rightRail);
  }

  const crownBaseY = 0.55 + spec.floors * FLOOR_HEIGHT;
  const crownH = 1.65;
  [-bodyW * 0.44, 0, bodyW * 0.44].forEach((px, idx) => {
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(idx === 1 ? 0.95 : 0.65, crownH, bodyD + 0.18),
      mats.darkFrameMat,
    );
    pier.position.set(px, crownBaseY + crownH / 2 - 0.15, 0);
    towerGroup.add(pier);
  });
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 1.05, 0.32, bodyD + 0.95), mats.roofCanopyMat);
  canopy.position.set(0, crownBaseY + crownH + 0.02, 0);
  canopy.castShadow = true;
  towerGroup.add(canopy);

  return towerGroup;
}

export function buildCanaryFlagshipScene(
  initialPalette: FinishPalette,
  initialSegment: SegmentId,
): UnifiedSceneHandles {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#141722', 0.0056);

  const skyMaterial = createSkyDomeShader();
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(320, 32, 24), skyMaterial));

  const turfTex = createGrassTurfTexture();
  const satGroundTex = createAerialSatelliteGroundTexture(28.4235, 77.4888);
  const stoneTex = createTravertineStoneTexture();
  const rippleTex = createWaterRippleBumpTexture();

  const waterMaterial = new THREE.MeshStandardMaterial({
    color: '#9CA8B5',
    map: satGroundTex,
    roughness: 0.9,
    metalness: 0.04,
  });
  const groundPlane = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), waterMaterial);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.5;
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);

  // Detailed 9-Hole Golf Course (NE of Prateek Canary Clubhouse)
  const golfRoughMat = new THREE.MeshStandardMaterial({ color: '#173723', map: turfTex, roughness: 0.88 });
  const fairwayMat = new THREE.MeshStandardMaterial({ color: '#245934', map: turfTex, roughness: 0.82 });
  const greenMat = new THREE.MeshStandardMaterial({ color: '#337B44', roughness: 0.74 });
  const bunkerMat = new THREE.MeshStandardMaterial({ color: '#C6B392', roughness: 0.92 });
  const pondMat = createRealisticWaterMaterial(rippleTex);

  const golfBase = new THREE.Mesh(new THREE.CircleGeometry(58, 48), golfRoughMat);
  golfBase.rotation.x = -Math.PI / 2;
  golfBase.position.set(22, -0.47, -38);
  golfBase.receiveShadow = true;
  scene.add(golfBase);

  [
    [16, -24, 24, 9, -0.42],
    [28, -36, 28, 10, 0.28],
    [4, -36, 22, 8.5, -0.78],
    [34, -18, 20, 8, -0.15],
  ].forEach(([fx, fz, fw, fd, rot]) => {
    const strip = new THREE.Mesh(new THREE.CircleGeometry(1, 32), fairwayMat);
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = rot;
    strip.scale.set(fw / 2, fd / 2, 1);
    strip.position.set(fx, -0.45, fz);
    scene.add(strip);
  });

  const flagPoleMat = new THREE.MeshStandardMaterial({ color: '#F4F1EA', roughness: 0.3 });
  const flagClothMat = new THREE.MeshStandardMaterial({ color: '#DF5332', emissive: '#DF5332', emissiveIntensity: 0.35 });
  [
    [12, -19],
    [28, -26],
    [22, -41],
    [2, -31],
  ].forEach(([gx, gz]) => {
    const g = new THREE.Mesh(new THREE.CircleGeometry(3.4, 24), greenMat);
    g.rotation.x = -Math.PI / 2;
    g.position.set(gx, -0.44, gz);
    const bunker = new THREE.Mesh(new THREE.CircleGeometry(1.4, 16), bunkerMat);
    bunker.rotation.x = -Math.PI / 2;
    bunker.scale.set(1.3, 0.8, 1);
    bunker.position.set(gx + 3.1, -0.43, gz + 1.0);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), flagPoleMat);
    pole.position.set(gx, 0.65, gz);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.4, 0.05), flagClothMat);
    cloth.position.set(gx + 0.32, 1.55, gz);
    scene.add(g, bunker, pole, cloth);
  });

  const pond = new THREE.Mesh(new THREE.CircleGeometry(6.8, 32), pondMat);
  pond.rotation.x = -Math.PI / 2;
  pond.scale.set(1.5, 0.9, 1);
  pond.position.set(18, -0.43, -24);
  scene.add(pond);

  // Central Park, Half Football Pitch, Palm Pool + Cabanas & Double-Decker Clubhouse
  const centralParkMat = new THREE.MeshStandardMaterial({ color: '#163120', map: turfTex, roughness: 0.85 });
  const centralPark = new THREE.Mesh(new THREE.CircleGeometry(22, 48), centralParkMat);
  centralPark.rotation.x = -Math.PI / 2;
  centralPark.position.set(3, -0.46, 0);
  centralPark.receiveShadow = true;
  scene.add(centralPark);

  const pitch = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.05, 4.4),
    new THREE.MeshStandardMaterial({ color: '#1F4B2C', map: turfTex, roughness: 0.85 }),
  );
  pitch.position.set(-7.5, -0.44, -2.5);
  pitch.rotation.y = 0.65;
  scene.add(pitch);

  const deckWoodMat = new THREE.MeshStandardMaterial({ color: '#584130', map: stoneTex, roughness: 0.65 });
  const poolDeck = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 5.8), deckWoodMat);
  poolDeck.position.set(3.2, -0.42, -1.8);
  poolDeck.rotation.y = -0.55;
  const poolWaterMat = createRealisticWaterMaterial(rippleTex);
  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.1, 2.8), poolWaterMat);
  poolWater.position.set(3.2, -0.34, -1.8);
  poolWater.rotation.y = -0.55;
  scene.add(poolDeck, poolWater);

  addCabanaLoungerSet(scene, 0.4, -0.34, -3.5, -0.55);
  addCabanaLoungerSet(scene, 5.8, -0.34, 0.1, 2.6);

  const clubhouseGroup = new THREE.Group();
  clubhouseGroup.position.set(8.6, -0.5, -7.2);
  clubhouseGroup.rotation.y = -0.55;
  const clubGlassMat = new THREE.MeshStandardMaterial({
    color: '#222A36',
    emissive: '#F5AD61',
    emissiveIntensity: 0.42,
    roughness: 0.18,
    metalness: 0.65,
    envMapIntensity: 1.2,
  });
  const clubLower = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 1.05, 4.2),
    new THREE.MeshStandardMaterial({ color: '#6E4932', map: stoneTex, roughness: 0.65 }),
  );
  clubLower.position.y = 0.52;
  clubLower.castShadow = true;
  const clubUpper = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.15, 4.6), clubGlassMat);
  clubUpper.position.y = 1.6;
  const clubGreenRoof = new THREE.Mesh(
    new THREE.BoxGeometry(15.1, 0.16, 4.5),
    new THREE.MeshStandardMaterial({ color: '#2E5934', map: turfTex, roughness: 0.88 }),
  );
  clubGreenRoof.position.y = 2.26;
  clubhouseGroup.add(clubLower, clubUpper, clubGreenRoof);
  scene.add(clubhouseGroup);

  // Authentic Royal Palms + Multi-Crown Oak Landscaping
  [
    [-1.2, -4.5],
    [0.8, -6.2],
    [6.5, 2.5],
    [9.2, 5.2],
    [-4.2, 3.0],
    [13.5, 2.0],
  ].forEach(([tx, tz]) => addPalmTree(scene, tx, -0.48, tz, 1.05));

  [
    [-11.2, -8.5],
    [11.0, -18.5],
    [25.5, -17.5],
    [32.5, -28.0],
    [4.5, -28.5],
    [18.5, -40.5],
  ].forEach(([tx, tz]) => addOakTree(scene, tx, -0.48, tz, 1.2));

  // Sector 150 Arterial Roads, Canary Perimeter, Shaheed Bhagat Singh Park & Cricket Academy
  const windowTex = createWindowFacadeTexture();
  const curtainGridTex = createArchitecturalCurtainGridTexture();
  const asphaltTex = createWeatheredAsphaltTexture();
  const roadMat = new THREE.MeshStandardMaterial({
    color: '#1F242D',
    map: asphaltTex,
    bumpMap: asphaltTex,
    bumpScale: 0.035,
    roughness: 0.86,
  });
  const roadMarkMat = new THREE.MeshStandardMaterial({ color: '#9AA2AE', emissive: '#FFB56B', emissiveIntensity: 0.14 });
  [
    [-26, 0, 3.6, 134, true],
    [35, 14, 3.4, 108, true],
    [2, 26, 148, 3.8, false],
    [2, -64, 148, 4.2, false],
  ].forEach(([rx, rz, rw, rd, isVert]) => {
    const roadMesh = new THREE.Mesh(new THREE.BoxGeometry(rw as number, 0.08, rd as number), roadMat);
    roadMesh.position.set(rx as number, -0.44, rz as number);
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);
    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(isVert ? 0.14 : (rw as number) - 6, 0.09, isVert ? (rd as number) - 6 : 0.14),
      roadMarkMat,
    );
    mark.position.set(rx as number, -0.432, rz as number);
    scene.add(mark);
  });

  const canaryBorderMat = new THREE.MeshStandardMaterial({
    color: '#DF5332',
    emissive: '#DF5332',
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });
  [
    [3, -18.5, 48, 0.3],
    [3, 21.5, 48, 0.3],
    [-21, 1.5, 0.3, 40],
    [27, 1.5, 0.3, 40],
  ].forEach(([bx, bz, bw, bd]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.12, bd), canaryBorderMat);
    bar.position.set(bx, -0.41, bz);
    scene.add(bar);
  });

  const parkLawnMat = new THREE.MeshStandardMaterial({ color: '#1B4329', map: turfTex, roughness: 0.88 });
  const sbsPark = new THREE.Mesh(new THREE.BoxGeometry(24, 0.1, 16), parkLawnMat);
  sbsPark.position.set(-4, -0.44, 46);
  const cricketTurfMat = new THREE.MeshStandardMaterial({ color: '#286439', map: turfTex, roughness: 0.82 });
  const cricketOval = new THREE.Mesh(new THREE.CircleGeometry(1, 36), cricketTurfMat);
  cricketOval.rotation.x = -Math.PI / 2;
  cricketOval.scale.set(9.2, 7.2, 1);
  cricketOval.position.set(-47, -0.43, 15);
  const pitchStrip = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 1.1), bunkerMat);
  pitchStrip.position.set(-47, -0.4, 15);
  scene.add(sbsPark, cricketOval, pitchStrip);

  // 6 Authentic Sector 150 Neighbouring Societies
  interface SocMatRef {
    windowMat: THREE.MeshStandardMaterial;
    bodyMat: THREE.MeshStandardMaterial;
    podiumMat: THREE.MeshStandardMaterial;
    dayBody: string;
    evBody: string;
    dayPod: string;
    evPod: string;
  }
  const societyMatRefs: SocMatRef[] = [];
  const neighbours: Neighbour3DCluster[] = [];

  NEIGHBOURING_SOCIETIES.forEach((soc, idx) => {
    const isResort = soc.styleType === 'resort-lowrise';
    const dayBody = soc.styleType === 'sandstone' ? '#DAC1A5' : soc.styleType === 'glass-grid' ? '#CFD8E1' : '#DDD4C6';
    const evBody = soc.styleType === 'sandstone' ? '#2A211B' : '#1B222D';
    const dayPod = '#C2B3A2';
    const evPod = '#272320';

    const windowMat = new THREE.MeshStandardMaterial({
      color: '#192938',
      map: windowTex,
      emissiveMap: windowTex,
      emissive: new THREE.Color('#FFE0B0'),
      emissiveIntensity: 0.24,
      roughness: 0.16,
      metalness: 0.45,
      envMapIntensity: 1.2,
    });
    const bodyMat = new THREE.MeshStandardMaterial({ color: evBody, roughness: 0.72 });
    const podiumMat = new THREE.MeshStandardMaterial({ color: evPod, roughness: 0.8 });
    societyMatRefs.push({ windowMat, bodyMat, podiumMat, dayBody, evBody, dayPod, evPod });

    const cluster = new THREE.Group();
    cluster.position.set(soc.pos[0], -0.5, soc.pos[1]);
    const padSize = isResort ? 18.5 : 16.8;
    const podium = new THREE.Mesh(new THREE.BoxGeometry(padSize, 0.46, padSize * 0.88), podiumMat);
    podium.position.y = 0.23;
    const court = new THREE.Mesh(
      new THREE.BoxGeometry(padSize * 0.56, 0.5, padSize * 0.48),
      isResort ? poolWaterMat : parkLawnMat,
    );
    court.position.y = 0.26;
    cluster.add(podium, court);

    for (let t = 0; t < soc.towerCount; t++) {
      const ang = (t / soc.towerCount) * Math.PI * 2 + idx * 0.45;
      const h = isResort ? 6.2 + (t % 3) * 0.8 : 10.2 + ((t * 19) % 4);
      const mass = new THREE.Mesh(new THREE.BoxGeometry(isResort ? 3.2 : 2.6, h, 2.4), [
        windowMat,
        windowMat,
        bodyMat,
        bodyMat,
        windowMat,
        windowMat,
      ]);
      mass.position.set(Math.cos(ang) * padSize * 0.36, 0.46 + h / 2, Math.sin(ang) * padSize * 0.31);
      mass.rotation.y = -ang + Math.PI / 2;
      mass.castShadow = true;
      cluster.add(mass);
    }
    scene.add(cluster);

    neighbours.push({
      id: soc.id,
      name: soc.name,
      subtitle: soc.distance,
      developer: soc.developer,
      summary: soc.summary,
      pos: soc.pos,
      labelPos: soc.labelPos,
      towerCount: soc.towerCount,
    });
  });

  // Lights + Crisp Shadow Map
  const hemiLight = new THREE.HemisphereLight('#7894BF', '#24201C', 1.48);
  const sunLight = new THREE.DirectionalLight('#FFC088', 3.0);
  sunLight.position.set(-28, 34, 24);
  configureCrispSunShadow(sunLight);
  const fillLight = new THREE.DirectionalLight('#6A8EC2', 1.35);
  fillLight.position.set(24, 18, -22);
  scene.add(hemiLight, sunLight, fillLight);

  // Build All 9 Canary Towers (A–I)
  const sharedTowerMaterials = {
    slabFasciaMat: new THREE.MeshStandardMaterial({ color: '#BEB8AD', map: stoneTex, roughness: 0.54, metalness: 0.08 }),
    darkFrameMat: new THREE.MeshStandardMaterial({ color: '#23262E', roughness: 0.48, metalness: 0.36 }),
    sideFinMat: new THREE.MeshStandardMaterial({ map: createCheckeredSideFinTexture(), roughness: 0.55, metalness: 0.12 }),
    glassRailMat: new THREE.MeshPhysicalMaterial({
      color: '#9CC0D8',
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
    }),
    roofCanopyMat: new THREE.MeshStandardMaterial({ color: '#C7C0B5', map: stoneTex, roughness: 0.48, metalness: 0.08 }),
  };

  const floorEntries: CanaryFloorEntry[] = [];
  const interactiveMeshes: THREE.Mesh[] = [];
  const itemMap: Record<string, SelectableItemMeta> = {};
  const canaryBeacons: THREE.MeshStandardMaterial[] = [];
  const canaryFans: THREE.Object3D[] = [];
  const canaryCones: THREE.MeshBasicMaterial[] = [];
  const floodBulbMat = new THREE.MeshStandardMaterial({
    color: '#FFF6E5',
    emissive: '#FFCC7A',
    emissiveIntensity: 2.0,
  });

  CANARY_TOWERS.forEach((spec) => {
    const tGrp = buildSingleCanaryTower(spec, sharedTowerMaterials, floorEntries, interactiveMeshes);
    const bodyW = spec.floors >= 28 ? 4.8 : 4.2;
    const bodyD = 2.3;
    const towerTopY = 0.55 + spec.floors * FLOOR_HEIGHT;
    addModernistTowerDetails(tGrp, {
      fw: bodyW,
      fd: bodyD,
      floors: spec.floors,
      floorHeight: FLOOR_HEIGHT,
      topY: towerTopY,
      curtainTex: curtainGridTex,
      claddingMat: sharedTowerMaterials.slabFasciaMat,
      includePenthousePortal: !spec.hasDuplexCrown,
    });
    const crownTopY = spec.hasDuplexCrown ? towerTopY + 1.85 : towerTopY + 2.1;
    addRooftopHVACCluster(
      tGrp,
      crownTopY,
      3.4,
      1.9,
      spec.floors >= 28,
      canaryBeacons,
      canaryFans,
    );
    scene.add(tGrp);
    itemMap[spec.id] = {
      id: spec.id,
      label: spec.name,
      subtitle: spec.outlook,
      pos: spec.pos,
      rotY: spec.rotY,
      floors: spec.floors,
      floorHeight: FLOOR_HEIGHT,
      baseY: -0.5,
    };
  });

  // High-mast cricket academy floodlights + Clubhouse drop-off executive sedans
  addHighMastFloodlight(scene, -55, -0.46, 9, Math.PI * 0.25, floodBulbMat, canaryCones);
  addHighMastFloodlight(scene, -39, -0.46, 21, -Math.PI * 0.75, floodBulbMat, canaryCones);
  addParkedSedan(scene, 6.2, -0.44, -9.8, -0.55, '#1E293B');
  addParkedSedan(scene, 9.8, -0.44, -12.0, -0.55, '#E2E8F0');
  addParkedSedan(scene, -25.8, -0.44, 14.5, 0, '#334155');

  // Cutaway Apartment Group
  const interiorLights: THREE.PointLight[] = [];
  const cutawayMaterials = createSharedCutawayMaterials(initialPalette);
  const apartmentGroup = new THREE.Group();
  populateCanaryCutaway(apartmentGroup, initialSegment, cutawayMaterials, interiorLights);
  apartmentGroup.position.set(-7.4, 10, 8.8);
  apartmentGroup.scale.setScalar(0.42);
  apartmentGroup.visible = false;
  scene.add(apartmentGroup);

  let currentLightMode: LightMode = 'evening';

  const setCutawayVariant = (segmentOrIdx: SegmentId | number) => {
    const segId: SegmentId =
      typeof segmentOrIdx === 'string'
        ? segmentOrIdx
        : (['3bhk-elite', '3bhk-deluxe', '3bhk-luxury', '4bhk-luxury', 'duplex-penthouse'][
            Math.min(segmentOrIdx, 4)
          ] as SegmentId);
    populateCanaryCutaway(apartmentGroup, segId, cutawayMaterials, interiorLights);
    interiorLights.forEach((l) => {
      l.intensity = currentLightMode === 'evening' ? 3.5 : 1.15;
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
    waterMaterial.color.set(isEv ? '#9CA8B5' : '#F2F4F7');
    golfRoughMat.color.set(isEv ? '#173723' : '#2E5B3A');
    fairwayMat.color.set(isEv ? '#245934' : '#3F7E4C');
    greenMat.color.set(isEv ? '#337B44' : '#55A664');
    bunkerMat.color.set(isEv ? '#C6B392' : '#E2D5B6');
    pondMat.emissiveIntensity = isEv ? 0.38 : 0.12;
    centralParkMat.color.set(isEv ? '#163120' : '#32603E');
    parkLawnMat.color.set(isEv ? '#1B4329' : '#376D45');
    cricketTurfMat.color.set(isEv ? '#286439' : '#448B54');
    clubGlassMat.emissiveIntensity = isEv ? 0.45 : 0.08;
    poolWaterMat.emissiveIntensity = isEv ? 0.38 : 0.12;
    roadMat.color.set(isEv ? '#1B1F27' : '#555B64');
    roadMarkMat.emissiveIntensity = isEv ? 0.14 : 0.02;
    canaryBorderMat.emissiveIntensity = isEv ? 0.42 : 0.18;
    hemiLight.color.set(isEv ? '#7894BF' : '#DCE9F7');
    hemiLight.groundColor.set(isEv ? '#24201C' : '#4A5144');
    hemiLight.intensity = isEv ? 1.15 : 1.38;
    sunLight.color.set(isEv ? '#FFC088' : '#FFF6E3');
    sunLight.intensity = isEv ? 2.45 : 2.65;
    fillLight.intensity = isEv ? 0.95 : 1.05;
    societyMatRefs.forEach((m) => {
      m.windowMat.map = isEv ? windowTex : null;
      m.windowMat.emissiveIntensity = isEv ? 0.24 : 0;
      m.windowMat.color.set(isEv ? '#192938' : '#798E9E');
      m.bodyMat.color.set(isEv ? m.evBody : m.dayBody);
      m.podiumMat.color.set(isEv ? m.evPod : m.dayPod);
      m.windowMat.needsUpdate = true;
    });
    cutawayMaterials.pendantBulb.emissiveIntensity = isEv ? 1.65 : 0.25;
    floodBulbMat.emissiveIntensity = isEv ? 2.0 : 0.35;
    canaryCones.forEach((c) => {
      c.opacity = isEv ? 0.085 : 0.014;
    });
    interiorLights.forEach((l) => {
      l.intensity = isEv ? 3.5 : 1.15;
    });
  };

  const setNearbyRadiusKm = createNearbyRadiusRingController(scene, 2, 0);

  const setTimeOfDay = (tRaw: number) => {
    const t = THREE.MathUtils.clamp(tRaw, 0, 1);
    const prevMode = currentLightMode;
    const isEv = t > 0.26;
    if ((isEv ? 'evening' : 'daylight') !== prevMode) {
      applyLightMode(isEv ? 'evening' : 'daylight');
    }
    interpolateTimeOfDayLighting(t, skyMaterial, scene, hemiLight, sunLight, fillLight);
    const glowFactor = THREE.MathUtils.clamp((t - 0.18) / 0.82, 0, 1);
    roadMarkMat.emissiveIntensity = 0.02 + glowFactor * 0.18;
    canaryBorderMat.emissiveIntensity = 0.16 + glowFactor * 0.42;
    floodBulbMat.emissiveIntensity = 0.35 + glowFactor * 2.1;
    canaryCones.forEach((c) => {
      c.opacity = 0.01 + glowFactor * 0.095;
    });
  };

  const highlightSelection = (itemId: string, floorNumber: number, isCutawayOpen: boolean) => {
    floorEntries.forEach(({ towerId, floorNumber: fNum, mesh }) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const isSelected = towerId === itemId && fNum === floorNumber;
      const isSameTower = towerId === itemId;
      const isAmenity = fNum === 1;
      const spec = CANARY_TOWERS.find((t) => t.id === towerId);
      const isDuplex = Boolean(spec?.hasDuplexCrown && fNum >= 28);

      if (isSelected) {
        mat.color.set('#DF5332');
        mat.emissive.set('#FF7247');
        mat.emissiveIntensity = isCutawayOpen ? 1.15 : 0.92;
      } else if (isAmenity) {
        mat.color.set('#D98757');
        mat.emissive.set('#E06E3C');
        mat.emissiveIntensity = 0.48;
      } else if (isDuplex) {
        mat.color.set(isSameTower ? '#4D3D30' : '#2C2824');
        mat.emissive.set('#E69F58');
        mat.emissiveIntensity = isSameTower ? 0.55 : 0.35;
      } else {
        mat.color.set(isSameTower ? '#262D3B' : '#1B202A');
        mat.emissive.set((fNum + towerId.charCodeAt(0)) % 3 === 0 ? '#E79B4E' : '#42362B');
        mat.emissiveIntensity = isSameTower ? (fNum % 2 === 0 ? 0.48 : 0.28) : fNum % 2 === 0 ? 0.34 : 0.16;
      }
    });
  };

  const onFrame = (elapsedSec: number) => {
    if (skyMaterial.uniforms.uTime) {
      skyMaterial.uniforms.uTime.value = elapsedSec;
    }
    rippleTex.offset.x = (elapsedSec * 0.025) % 1;
    rippleTex.offset.y = (elapsedSec * 0.018) % 1;
    canaryFans.forEach((f, idx) => {
      f.rotation.y = elapsedSec * (4.4 + (idx % 3) * 0.5);
    });
    const pulse = 0.55 + Math.max(0, Math.sin(elapsedSec * 3.8)) * 1.95;
    canaryBeacons.forEach((bm) => {
      bm.emissiveIntensity = pulse;
    });
  };

  return {
    scene,
    interactiveMeshes,
    itemMap,
    itemIds: CANARY_TOWERS.map((t) => t.id),
    neighbours,
    heroLabelPos: [10, 20.5, -1],
    apartmentGroup,
    cutawayAnchorPos: new THREE.Vector3(-7.4, 10, 8.8),
    cameraPresets: {
      skyline: { pos: [24.5, 13.8, -28.0], target: [-1.0, 7.6, 4.5] },
      twist: { pos: [9.5, 11.4, -13.5], target: [-11.5, 9.2, -1.5] },
      golf: { pos: [-6.5, 10.6, 7.5], target: [17.5, 1.2, -26.0] },
      surroundings: { pos: [-10, 68, 108], target: [-8, 1, -4] },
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
