import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { PropertyDigitalTwinRecord } from '@/lib/project3dRecords';
import {
  buildMetricSiteScene,
  type MetricSiteSceneBundle,
} from '@/three/buildMetricSiteScene';

export interface ProjectedAerialAnchor {
  id: string;
  label: string;
  subtitle?: string;
  category?: string;
  x: number;
  y: number;
  visible: boolean;
}

export type StreetViewWaypoint = 'gate' | 'boulevard' | 'central' | 'clubhouse';

export interface AerialSceneController {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  siteBundle: MetricSiteSceneBundle;
  setTimeOfDay: (t: number) => void;
  setConceptVillaVisible: (visible: boolean) => void;
  highlightSelection: (structureId: string | null, floorNumber: number | null) => void;
  focusStructure: (structureId: string | null, reducedMotion?: boolean) => void;
  setStreetViewPreset: (waypoint: StreetViewWaypoint, reducedMotion?: boolean) => void;
  resetCamera: (isMobile: boolean, reducedMotion?: boolean) => void;
  pickAtNdc: (ndcX: number, ndcY: number) => { structureId: string; floorNumber?: number } | null;
  getProjectedAnchors: (width: number, height: number) => ProjectedAerialAnchor[];
  update: (deltaSec: number) => void;
  dispose: () => void;
}

function createHorizonGroundTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.49
  );
  grad.addColorStop(0, '#496342');
  grad.addColorStop(0.28, '#3f573a');
  grad.addColorStop(0.65, '#344734');
  grad.addColorStop(1, '#26342c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle surrounding masterplan lawns & woodland zones
  for (let i = 0; i < 48; i++) {
    const px = ((i * 89) % 420) + 46;
    const py = ((i * 137) % 420) + 46;
    const w = 18 + (i % 5) * 9;
    const h = 14 + (i % 4) * 8;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(84, 126, 76, 0.22)' : 'rgba(26, 44, 30, 0.22)';
    ctx.fillRect(px, py, w, h);
  }

  // Soft outer sector road network markings
  ctx.strokeStyle = 'rgba(218, 210, 195, 0.14)';
  ctx.lineWidth = 2.2;
  [120, 256, 392].forEach((pos) => {
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  });

  // Subtle organic soil & meadow grain without harsh grid tiles
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.6 + Math.random() * 2.2;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(12,18,12,0.045)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyDomeShader(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#6a8fb3') },
      uMidColor: { value: new THREE.Color('#c8d5de') },
      uBottomColor: { value: new THREE.Color('#ebe6dc') },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uBottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
        vec3 col = mix(uBottomColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.28, 0.88, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function buildAerialOverviewScene(
  record: PropertyDigitalTwinRecord,
  renderer: THREE.WebGLRenderer,
  initialWidth: number,
  initialHeight: number
): AerialSceneController {
  const scene = new THREE.Scene();
  const hazeColor = new THREE.Color('#cfd8d6');
  scene.fog = new THREE.FogExp2(hazeColor.getHex(), 0.00082);

  const camera = new THREE.PerspectiveCamera(
    42,
    Math.max(1, initialWidth) / Math.max(1, initialHeight),
    1.5,
    4500
  );

  const isMobileInit = initialWidth < 768;
  const initPos = isMobileInit
    ? record.aerialCameraPreset.mobilePos
    : record.aerialCameraPreset.pos;
  const initTarget = isMobileInit
    ? record.aerialCameraPreset.mobileTarget
    : record.aerialCameraPreset.target;

  camera.position.set(initPos[0], initPos[1], initPos[2]);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(initTarget[0], initTarget[1], initTarget[2]);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.maxPolarAngle = Math.PI / 2 - 0.09; // Never dip below terrain
  controls.minPolarAngle = 0.18;
  controls.minDistance = 68;
  controls.maxDistance = 540;
  controls.screenSpacePanning = false;
  controls.panSpeed = 0.65;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.85;
  controls.update();

  // Sky dome + atmospheric lighting
  const skyGeo = new THREE.SphereGeometry(2400, 32, 20);
  const skyMat = createSkyDomeShader();
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  const hemiLight = new THREE.HemisphereLight(0xf7f2e8, 0x3b4938, 0.96);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.05);
  sunLight.position.set(220, 260, 140);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 900;
  const shadowExtent = 260;
  sunLight.shadow.camera.left = -shadowExtent;
  sunLight.shadow.camera.right = shadowExtent;
  sunLight.shadow.camera.top = shadowExtent;
  sunLight.shadow.camera.bottom = -shadowExtent;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xaec3d8, 0.45);
  fillLight.position.set(-200, 130, -160);
  scene.add(fillLight);

  // Soft undulating matte meadow apron fading naturally into horizon fog
  const apronTex = createHorizonGroundTexture();
  const apronGeo = new THREE.PlaneGeometry(3400, 3400, 1, 1);
  const apronMat = new THREE.MeshStandardMaterial({
    map: apronTex,
    roughness: 0.96,
    metalness: 0.0,
  });
  const apronMesh = new THREE.Mesh(apronGeo, apronMat);
  apronMesh.rotation.x = -Math.PI / 2;
  apronMesh.position.y = -0.25;
  apronMesh.receiveShadow = true;
  scene.add(apronMesh);

  // Core metric architectural site model (rotated to true bearing)
  const siteBundle = buildMetricSiteScene(record, { enableShadows: true });
  scene.add(siteBundle.siteRoot);

  // Verified local sector road extension fading gracefully along rotated road axis (not a cut-off block!)
  const extraDisposables: { dispose: () => void }[] = [skyGeo, skyMat, apronTex, apronGeo, apronMat];

  if (record.slug === 'ats-pious-orchards-sector-150-noida') {
    const roadGroup = new THREE.Group();
    roadGroup.rotation.y = (-record.bearingDeg * Math.PI) / 180;

    // Subtle matte asphalt avenue fading at edges into green landscape
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x3b3f44,
      roughness: 0.92,
      metalness: 0.02,
      transparent: true,
      opacity: 0.88,
    });
    const roadGeo = new THREE.PlaneGeometry(24, 1400);
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(70, -0.08, 0);
    roadMesh.receiveShadow = true;
    roadGroup.add(roadMesh);

    const medianGeo = new THREE.PlaneGeometry(2.2, 1300);
    const medianMat = new THREE.MeshStandardMaterial({ color: 0x4c6844, roughness: 0.9 });
    const medianMesh = new THREE.Mesh(medianGeo, medianMat);
    medianMesh.rotation.x = -Math.PI / 2;
    medianMesh.position.set(70, -0.04, 0);
    roadGroup.add(medianMesh);

    scene.add(roadGroup);
    extraDisposables.push(roadMat, roadGeo, medianGeo, medianMat);
  }

  // Render 3D Neighbouring Societies, Expressways, Metro Viaducts & Transit Beacons around parcel
  const surroundingGroup = new THREE.Group();
  const socCanvas = document.createElement('canvas');
  socCanvas.width = 128;
  socCanvas.height = 128;
  const sCtx = socCanvas.getContext('2d');
  if (sCtx) {
    sCtx.fillStyle = '#000000';
    sCtx.fillRect(0, 0, 128, 128);
    for (let y = 8; y < 120; y += 16) {
      for (let x = 8; x < 120; x += 16) {
        const seed = Math.sin(x * 13.7 + y * 29.1) * 43758.5;
        if (seed - Math.floor(seed) > 0.35) {
          sCtx.fillStyle = '#FFD788';
          sCtx.fillRect(x, y, 10, 9);
        }
      }
    }
  }
  const societyNightTex = new THREE.CanvasTexture(socCanvas);
  societyNightTex.wrapS = THREE.RepeatWrapping;
  societyNightTex.wrapT = THREE.RepeatWrapping;
  societyNightTex.colorSpace = THREE.SRGBColorSpace;

  const societyMat = new THREE.MeshStandardMaterial({
    color: 0xc2b9a7,
    emissive: new THREE.Color(0xffca75),
    emissiveMap: societyNightTex,
    emissiveIntensity: 0.02,
    roughness: 0.78,
    metalness: 0.08,
    transparent: true,
    opacity: 0.86,
  });
  const socGeo1 = new THREE.BoxGeometry(22, 34, 16);
  const socGeo2 = new THREE.BoxGeometry(18, 26, 18);
  const socBaseGeo = new THREE.BoxGeometry(64, 1.4, 52);
  const socBaseMat = new THREE.MeshStandardMaterial({ color: 0x455344, roughness: 0.92 });
  const expAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x2f3338, roughness: 0.9 });
  const expMedianMat = new THREE.MeshStandardMaterial({ color: 0xd6b47c, roughness: 0.65 });
  const metroPierMat = new THREE.MeshStandardMaterial({ color: 0x6ea8c7, roughness: 0.45, metalness: 0.2 });
  const beaconPoleGeo = new THREE.CylinderGeometry(0.9, 1.4, 24, 8);
  const airportBeaconMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x104a33, roughness: 0.35 });
  const railBeaconMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x5c3e08, roughness: 0.35 });
  const golfFairwayGeo = new THREE.CylinderGeometry(42, 46, 1.2, 24);
  const golfFairwayMat = new THREE.MeshStandardMaterial({ color: 0x2e7d47, roughness: 0.85 });
  const golfGreenGeo = new THREE.CylinderGeometry(16, 18, 1.6, 20);
  const golfGreenMat = new THREE.MeshStandardMaterial({ color: 0x45a858, roughness: 0.72 });
  const golfBunkerGeo = new THREE.CylinderGeometry(7, 8, 1.4, 14);
  const golfBunkerMat = new THREE.MeshStandardMaterial({ color: 0xe6d6b3, roughness: 0.9 });
  const golfFlagPoleGeo = new THREE.CylinderGeometry(0.35, 0.45, 16, 8);
  const golfFlagBannerGeo = new THREE.BoxGeometry(6.5, 3.6, 0.4);
  const golfFlagMat = new THREE.MeshStandardMaterial({ color: 0xdf5332, emissive: 0x4d1408, roughness: 0.4 });

  extraDisposables.push(
    societyNightTex,
    societyMat,
    socGeo1,
    socGeo2,
    socBaseGeo,
    socBaseMat,
    expAsphaltMat,
    expMedianMat,
    metroPierMat,
    beaconPoleGeo,
    airportBeaconMat,
    railBeaconMat,
    golfFairwayGeo,
    golfFairwayMat,
    golfGreenGeo,
    golfGreenMat,
    golfBunkerGeo,
    golfBunkerMat,
    golfFlagPoleGeo,
    golfFlagBannerGeo,
    golfFlagMat
  );

  let expDrawn = false;
  let metroDrawn = false;
  for (const node of record.surroundingContext || []) {
    const [hx, , hz] = node.horizonLocalM;
    if (node.kind === 'society') {
      const cluster = new THREE.Group();
      cluster.position.set(hx, 0, hz);
      cluster.rotation.y = (node.bearingDeg * Math.PI) / 180;
      const pad = new THREE.Mesh(socBaseGeo, socBaseMat);
      pad.position.y = 0.7;
      cluster.add(pad);
      const b1 = new THREE.Mesh(socGeo1, societyMat);
      b1.position.set(-14, 17, -6);
      const b2 = new THREE.Mesh(socGeo2, societyMat);
      b2.position.set(14, 13, 8);
      cluster.add(b1, b2);
      surroundingGroup.add(cluster);
    } else if (node.kind === 'expressway' && !expDrawn) {
      expDrawn = true;
      const expGroup = new THREE.Group();
      expGroup.position.set(hx * 0.75, 0.2, hz * 0.75);
      expGroup.rotation.y = ((node.bearingDeg + 90) * Math.PI) / 180;
      const roadGeo = new THREE.BoxGeometry(24, 0.6, 1100);
      const road = new THREE.Mesh(roadGeo, expAsphaltMat);
      const divGeo = new THREE.BoxGeometry(1.4, 0.9, 1100);
      const div = new THREE.Mesh(divGeo, expMedianMat);
      expGroup.add(road, div);
      surroundingGroup.add(expGroup);
      extraDisposables.push(roadGeo, divGeo);
    } else if (node.kind === 'metro' && !metroDrawn) {
      metroDrawn = true;
      const metroGroup = new THREE.Group();
      metroGroup.position.set(hx * 0.85, 0, hz * 0.85);
      metroGroup.rotation.y = ((node.bearingDeg + 90) * Math.PI) / 180;
      const beamGeo = new THREE.BoxGeometry(6.5, 2.4, 900);
      const beam = new THREE.Mesh(beamGeo, metroPierMat);
      beam.position.y = 14;
      metroGroup.add(beam);
      const pierGeo = new THREE.CylinderGeometry(1.4, 1.8, 14, 8);
      for (let z = -360; z <= 360; z += 90) {
        const pier = new THREE.Mesh(pierGeo, metroPierMat);
        pier.position.set(0, 7, z);
        metroGroup.add(pier);
      }
      surroundingGroup.add(metroGroup);
      extraDisposables.push(beamGeo, pierGeo);
    } else if (node.kind === 'airport' || node.kind === 'railway') {
      const pylon = new THREE.Mesh(
        beaconPoleGeo,
        node.kind === 'airport' ? airportBeaconMat : railBeaconMat
      );
      pylon.position.set(hx, 12, hz);
      surroundingGroup.add(pylon);
    } else if (node.kind === 'parks') {
      const golfGroup = new THREE.Group();
      golfGroup.position.set(hx, 0, hz);
      const fairway = new THREE.Mesh(golfFairwayGeo, golfFairwayMat);
      fairway.position.y = 0.6;
      const green = new THREE.Mesh(golfGreenGeo, golfGreenMat);
      green.position.set(8, 0.9, -6);
      const bunker = new THREE.Mesh(golfBunkerGeo, golfBunkerMat);
      bunker.position.set(-14, 0.75, 10);
      const pole = new THREE.Mesh(golfFlagPoleGeo, expMedianMat);
      pole.position.set(8, 8.8, -6);
      const flag = new THREE.Mesh(golfFlagBannerGeo, golfFlagMat);
      flag.position.set(11.2, 15.0, -6);
      golfGroup.add(fairway, green, bunker, pole, flag);
      surroundingGroup.add(golfGroup);
    }
  }
  scene.add(surroundingGroup);

  // Rich Surrounding Environment: External Greenbelt Trees & Lit Arterial Streetlamps (Day + Night!)
  const horizonEnvGroup = new THREE.Group();
  const extTrunkGeo = new THREE.CylinderGeometry(0.32, 0.48, 3.8, 7);
  const extTrunkMat = new THREE.MeshStandardMaterial({ color: 0x4f3a2a, roughness: 0.92 });
  const extCanopyGeo = new THREE.IcosahedronGeometry(3.2, 1);
  const extCanopyMat1 = new THREE.MeshStandardMaterial({ color: 0x2f5f35, roughness: 0.85 });
  const extCanopyMat2 = new THREE.MeshStandardMaterial({ color: 0x3b6e3f, roughness: 0.85 });
  const extLampPoleGeo = new THREE.CylinderGeometry(0.14, 0.2, 7.5, 6);
  const extLampHeadGeo = new THREE.SphereGeometry(0.45, 8, 8);
  const extLampHeadMat = new THREE.MeshStandardMaterial({
    color: 0xffe8b5,
    emissive: 0xffc363,
    emissiveIntensity: 0.25,
    roughness: 0.25,
  });

  // Scatter 42 surrounding parkland & roadside trees at 140m..380m outside campus
  for (let i = 0; i < 42; i += 1) {
    const ang = (i / 42) * Math.PI * 2 + (i % 3) * 0.08;
    const rad = 148 + ((i * 53) % 210);
    const tx = Math.cos(ang) * rad;
    const tz = Math.sin(ang) * rad;
    const trunk = new THREE.Mesh(extTrunkGeo, extTrunkMat);
    trunk.position.set(tx, 1.8, tz);
    const leaf = new THREE.Mesh(extCanopyGeo, i % 2 === 0 ? extCanopyMat1 : extCanopyMat2);
    const sc = 0.85 + (i % 4) * 0.22;
    leaf.scale.set(sc, sc * 1.1, sc);
    leaf.position.set(tx, 4.8 * sc, tz);
    horizonEnvGroup.add(trunk, leaf);
  }

  // Illuminating arterial roadside streetlights running past outer boundary
  for (let s = -280; s <= 280; s += 56) {
    [136, -136].forEach((offsetZ) => {
      const pole = new THREE.Mesh(extLampPoleGeo, expAsphaltMat);
      pole.position.set(s, 3.6, offsetZ);
      const bulb = new THREE.Mesh(extLampHeadGeo, extLampHeadMat);
      bulb.position.set(s, 7.5, offsetZ);
      horizonEnvGroup.add(pole, bulb);
    });
  }

  scene.add(horizonEnvGroup);
  extraDisposables.push(
    extTrunkGeo,
    extTrunkMat,
    extCanopyGeo,
    extCanopyMat1,
    extCanopyMat2,
    extLampPoleGeo,
    extLampHeadGeo,
    extLampHeadMat
  );

  // Smooth camera transition target when focusing or resetting
  const desiredCamPos = new THREE.Vector3().copy(camera.position);
  const desiredTarget = new THREE.Vector3().copy(controls.target);
  let transitionActive = false;

  const setTimeOfDay = (t: number) => {
    siteBundle.setTimeOfDay(t);
    const glow = THREE.MathUtils.clamp((t - 0.25) / 0.75, 0, 1);
    societyMat.emissiveIntensity = 0.02 + glow * 1.1;
    extLampHeadMat.emissiveIntensity = 0.25 + glow * 3.2;

    // Day (0.0 - 0.45) -> Dusk (0.45 - 0.72) -> Night (0.72 - 1.0)
    const isNight = t > 0.72;
    const isDusk = t > 0.46 && t <= 0.72;
    const sunElev = Math.max(0.16, Math.sin((1 - t * 0.92) * Math.PI * 0.55));
    const azimuth = -0.5 + t * 2.2;
    sunLight.position.set(
      Math.cos(azimuth) * 280,
      90 + sunElev * 240,
      Math.sin(azimuth) * 240
    );

    if (isNight) {
      skyMat.uniforms.uTopColor.value.set('#08101c');
      skyMat.uniforms.uMidColor.value.set('#111f2d');
      skyMat.uniforms.uBottomColor.value.set('#1b2a34');
      hazeColor.set('#16232b');
      sunLight.color.set('#b8d4ff');
      sunLight.intensity = 0.72;
      hemiLight.color.set('#4c6b8c');
      hemiLight.groundColor.set('#1f2c24');
      hemiLight.intensity = 0.74;
      apronMat.color.set('#647669');
    } else if (isDusk) {
      const p = (t - 0.46) / 0.26;
      skyMat.uniforms.uTopColor.value.lerpColors(
        new THREE.Color('#3b5f85'),
        new THREE.Color('#1d2742'),
        p
      );
      skyMat.uniforms.uMidColor.value.lerpColors(
        new THREE.Color('#d29a7c'),
        new THREE.Color('#9e5e57'),
        p
      );
      skyMat.uniforms.uBottomColor.value.lerpColors(
        new THREE.Color('#e8be92'),
        new THREE.Color('#c47d5a'),
        p
      );
      hazeColor.lerpColors(new THREE.Color('#d6b497'), new THREE.Color('#74595c'), p);
      sunLight.color.set('#f5ac6e');
      sunLight.intensity = 1.65;
      hemiLight.color.set('#ebd0b4');
      hemiLight.groundColor.set('#2c3029');
      hemiLight.intensity = 0.78;
      apronMat.color.set('#8f9387');
    } else {
      skyMat.uniforms.uTopColor.value.set('#5d87b2');
      skyMat.uniforms.uMidColor.value.set('#c4d4de');
      skyMat.uniforms.uBottomColor.value.set('#ece7dc');
      hazeColor.set('#d5ddd9');
      sunLight.color.set('#fff1d6');
      sunLight.intensity = 2.08;
      hemiLight.color.set('#f7f2e8');
      hemiLight.groundColor.set('#3c4a39');
      hemiLight.intensity = 0.96;
      apronMat.color.set('#ffffff');
    }

    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(hazeColor);
      scene.fog.density = isNight ? 0.00095 : 0.00078;
    }
  };

  setTimeOfDay(0.28);

  const focusStructure = (structureId: string | null, reducedMotion = false) => {
    if (!structureId) {
      resetCamera(window.innerWidth < 768, reducedMotion);
      return;
    }
    const spec = record.structures.find((s) => s.id === structureId);
    if (!spec) return;

    // Transform localPosM into rotated world space matching siteRoot.rotation.y
    const localVec = new THREE.Vector3(
      spec.localPosM[0],
      spec.kind === 'plot' ? 3 : Math.min(spec.floors * spec.floorHeightM * 0.48, 52),
      spec.localPosM[1]
    );
    localVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), siteBundle.siteRoot.rotation.y);

    const offsetDist = spec.kind === 'plot' ? 75 : spec.kind === 'clubhouse' ? 90 : 128;
    const camOffset = new THREE.Vector3(-offsetDist * 0.78, spec.kind === 'plot' ? 46 : 58, offsetDist * 0.65);
    camOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), siteBundle.siteRoot.rotation.y);

    desiredTarget.copy(localVec);
    desiredCamPos.copy(localVec).add(camOffset);
    desiredCamPos.y = Math.max(18, desiredCamPos.y);

    if (reducedMotion) {
      camera.position.copy(desiredCamPos);
      controls.target.copy(desiredTarget);
      controls.update();
      transitionActive = false;
    } else {
      transitionActive = true;
    }
  };

  const resetCamera = (isMobile: boolean, reducedMotion = false) => {
    const p = isMobile ? record.aerialCameraPreset.mobilePos : record.aerialCameraPreset.pos;
    const t = isMobile ? record.aerialCameraPreset.mobileTarget : record.aerialCameraPreset.target;
    desiredCamPos.set(p[0], p[1], p[2]);
    desiredTarget.set(t[0], t[1], t[2]);

    if (reducedMotion) {
      camera.position.copy(desiredCamPos);
      controls.target.copy(desiredTarget);
      controls.update();
      transitionActive = false;
    } else {
      transitionActive = true;
    }
  };

  // Stop automated transition if user grabs orbit/pan/zoom directly
  const handleStartInteract = () => {
    transitionActive = false;
  };
  controls.addEventListener('start', handleStartInteract);

  const raycaster = new THREE.Raycaster();
  const pickAtNdc = (
    ndcX: number,
    ndcY: number
  ): { structureId: string; floorNumber?: number } | null => {
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const hits = raycaster.intersectObjects(siteBundle.interactiveMeshes, false);
    if (hits.length === 0) return null;
    const ud = hits[0].object.userData as {
      structureId?: string;
      floorNumber?: number;
    };
    if (!ud.structureId) return null;
    return { structureId: ud.structureId, floorNumber: ud.floorNumber };
  };

  const projectLocalPoint = (
    pt: [number, number, number],
    width: number,
    height: number
  ): { x: number; y: number; visible: boolean } => {
    const v = new THREE.Vector3(pt[0], pt[1], pt[2]);
    v.applyAxisAngle(new THREE.Vector3(0, 1, 0), siteBundle.siteRoot.rotation.y);
    v.project(camera);
    const visible = v.z > -1 && v.z < 1 && Math.abs(v.x) <= 0.96 && Math.abs(v.y) <= 0.94;
    return {
      x: (v.x * 0.5 + 0.5) * width,
      y: (-v.y * 0.5 + 0.5) * height,
      visible,
    };
  };

  const getProjectedAnchors = (
    width: number,
    height: number
  ): ProjectedAerialAnchor[] => {
    const out: ProjectedAerialAnchor[] = [];
    const heroProj = projectLocalPoint(record.heroAnchorLocalM, width, height);
    out.push({
      id: 'hero',
      label: record.shortTitle,
      subtitle: record.city,
      ...heroProj,
    });

    // Prompt strict rule: project label + at most two priority points + top surrounding society/transit beacons
    for (const anchor of record.priorityAnchors.slice(0, 2)) {
      const proj = projectLocalPoint(anchor.localPosM, width, height);
      out.push({
        id: anchor.id,
        label: anchor.label,
        subtitle: anchor.subtitle,
        category: 'site',
        ...proj,
      });
    }

    // Surrounding societies, expressways, metro, parks/golf, airport & railway anchors
    for (const node of (record.surroundingContext || []).slice(0, 12)) {
      const proj = projectLocalPoint(node.horizonLocalM, width, height);
      out.push({
        id: node.id,
        label: `${node.name} (${node.distanceLabel})`,
        subtitle: node.detail,
        category: node.kind,
        ...proj,
      });
    }
    return out;
  };

  let minCameraY = 10;

  const setStreetViewPreset = (waypoint: StreetViewWaypoint, reducedMotion = false) => {
    minCameraY = 1.8;
    controls.minDistance = 6;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;

    const rotY = siteBundle.siteRoot.rotation.y;
    const gate = record.accessGatesLocalM[0] ?? [0, 62];
    const [gx, gz] = gate;
    const gateDist = Math.max(18, Math.hypot(gx, gz));
    const ux = gx / gateDist;
    const uz = gz / gateDist;
    const isHighrise = record.profile.archetype === 'highrise-residential' || record.profile.archetype === 'commercial-plaza';

    let camLocal = new THREE.Vector3(gx + ux * 20, 2.9, gz + uz * 20);
    let tgtLocal = new THREE.Vector3(gx * 0.45, isHighrise ? 12 : 4.2, gz * 0.45);

    if (waypoint === 'boulevard') {
      camLocal = new THREE.Vector3(gx * 0.72 + uz * 3.5, 3.0, gz * 0.72 - ux * 3.5);
      tgtLocal = new THREE.Vector3(0, isHighrise ? 14 : 3.8, 0);
    } else if (waypoint === 'central') {
      camLocal = new THREE.Vector3(-uz * 20, 2.8, ux * 20);
      tgtLocal = new THREE.Vector3(uz * 14, isHighrise ? 22 : 4.5, -ux * 14);
    } else if (waypoint === 'clubhouse') {
      const club =
        record.structures.find((s) => s.kind === 'clubhouse') ||
        record.structures.find((s) => s.kind !== 'plot') ||
        record.structures[0];
      if (club) {
        camLocal = new THREE.Vector3(club.localPosM[0] + ux * 24, 3.2, club.localPosM[1] + uz * 24);
        tgtLocal = new THREE.Vector3(club.localPosM[0], club.kind === 'plot' ? 3.5 : 8.5, club.localPosM[1]);
      }
    }

    camLocal.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    tgtLocal.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    desiredCamPos.copy(camLocal);
    desiredTarget.copy(tgtLocal);

    if (reducedMotion) {
      camera.position.copy(desiredCamPos);
      controls.target.copy(desiredTarget);
      transitionActive = false;
    } else {
      transitionActive = true;
    }
  };

  const wrappedResetCamera = (isMobile: boolean, reducedMotion = false) => {
    minCameraY = 10;
    controls.minDistance = 68;
    controls.maxPolarAngle = Math.PI / 2 - 0.09;
    resetCamera(isMobile, reducedMotion);
  };

  const update = (deltaSec: number) => {
    if (transitionActive) {
      const alpha = Math.min(1, deltaSec * 5.2);
      camera.position.lerp(desiredCamPos, alpha);
      controls.target.lerp(desiredTarget, alpha);
      if (
        camera.position.distanceTo(desiredCamPos) < 0.45 &&
        controls.target.distanceTo(desiredTarget) < 0.45
      ) {
        transitionActive = false;
      }
    }

    // Clamp camera height cleanly above ground at all zoom levels
    if (camera.position.y < minCameraY) camera.position.y = minCameraY;
    controls.update();
  };

  const dispose = () => {
    controls.removeEventListener('start', handleStartInteract);
    controls.dispose();
    siteBundle.dispose();
    extraDisposables.forEach((d) => d.dispose());
  };

  return {
    scene,
    camera,
    controls,
    siteBundle,
    setTimeOfDay,
    setConceptVillaVisible: siteBundle.setConceptVillaVisible,
    highlightSelection: (structureId, floorNumber) =>
      siteBundle.highlightSelection(structureId, floorNumber ?? -1),
    focusStructure,
    setStreetViewPreset,
    resetCamera: wrappedResetCamera,
    pickAtNdc,
    getProjectedAnchors,
    update,
    dispose,
  };
}
