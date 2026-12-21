'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import * as THREE from 'three';
import {
  localSiteMetersToWgs84,
  type PropertyDigitalTwinRecord,
  type TwinPoiItem,
} from '@/lib/project3dRecords';
import {
  buildMetricSiteScene,
  type MetricSiteSceneBundle,
} from '@/three/buildMetricSiteScene';

export interface MapLibreThreeViewProps {
  record: PropertyDigitalTwinRecord;
  timeOfDay: number;
  selectedStructureId: string | null;
  selectedFloor: number | null;
  nearbyEnabled: boolean;
  activePoiCategory: 'all' | TwinPoiItem['category'];
  activePoi?: TwinPoiItem | null;
  conceptVillaVisible: boolean;
  showCalibrationPins?: boolean;
  resetSignal: number;
  reducedMotion?: boolean;
  cameraActionRef?: React.MutableRefObject<{
    zoomIn: () => void;
    zoomOut: () => void;
    rotateBy: (deg: number) => void;
    reset: () => void;
  } | null>;
  onSelectStructure: (structureId: string | null, floorNumber: number | null) => void;
  onInspectPOI?: (poi: TwinPoiItem) => void;
  onSwitchToAerial?: () => void;
  onStatusNote?: (note: string | null) => void;
}

function computeStraightDistanceLabel(
  origin: { lat: number; lng: number },
  targetWgs84: [number, number]
): string {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(targetWgs84[1] - origin.lat);
  const dLng = toRad(targetWgs84[0] - origin.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(origin.lat)) *
      Math.cos(toRad(targetWgs84[1])) *
      Math.sin(dLng / 2) ** 2;
  const km = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

const OPENFREEMAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

function createCirclePolygonGeoJson(
  lng: number,
  lat: number,
  radiusMeters: number,
  steps = 72
): GeoJSON.Feature<GeoJSON.Polygon> {
  const coords: [number, number][] = [];
  const dLat = radiusMeters / 111111;
  const dLng = radiusMeters / (111111 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    coords.push([lng + Math.cos(theta) * dLng, lat + Math.sin(theta) * dLat]);
  }
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [coords],
    },
  };
}

function createBoundaryPolygonGeoJson(
  record: PropertyDigitalTwinRecord
): GeoJSON.Feature<GeoJSON.Polygon> {
  const ring = [...record.boundaryWgs84];
  if (
    ring.length > 0 &&
    (ring[0][0] !== ring[ring.length - 1][0] ||
      ring[0][1] !== ring[ring.length - 1][1])
  ) {
    ring.push(ring[0]);
  }
  return {
    type: 'Feature',
    properties: { slug: record.slug },
    geometry: {
      type: 'Polygon',
      coordinates: [ring],
    },
  };
}

function buildFallbackRasterStyle(
  dark: boolean,
  satelliteHybrid = true
): maplibregl.StyleSpecification {
  const tileUrl = satelliteHybrid
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    : dark
      ? 'https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png'
      : 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png';

  return {
    version: 8,
    sources: {
      'carto-base': {
        type: 'raster',
        tiles: [tileUrl],
        tileSize: 256,
        maxzoom: satelliteHybrid ? 17 : 19,
        attribution: satelliteHybrid
          ? 'Imagery © Esri World Imagery • 3D Twin Spec-Calibrated'
          : '© OpenStreetMap contributors © CARTO',
      },
    },
    layers: [
      {
        id: 'carto-base-layer',
        type: 'raster',
        source: 'carto-base',
        minzoom: 0,
        maxzoom: 20,
        paint: {
          'raster-brightness-max': dark ? 0.5 : 0.98,
        },
      },
    ],
  };
}

function isVectorPolygonCoverLayer(layer: maplibregl.LayerSpecification): boolean {
  const id = layer.id.toLowerCase();
  return (
    layer.type === 'background' ||
    id.includes('landcover') ||
    id.includes('landuse') ||
    id.includes('park') ||
    id.includes('water') ||
    id.includes('grass') ||
    id.includes('wood') ||
    (layer.type === 'fill' && !id.includes('building'))
  );
}

function adaptVectorStyleForValera(
  style: maplibregl.StyleSpecification,
  boundaryGeoJson: GeoJSON.Feature<GeoJSON.Polygon>,
  timeOfDay: number,
  satelliteHybrid = true
): maplibregl.StyleSpecification {
  const cloned = JSON.parse(JSON.stringify(style)) as maplibregl.StyleSpecification;
  const isNight = timeOfDay > 0.72;
  const isDusk = timeOfDay > 0.52 && timeOfDay <= 0.72;

  if (!Array.isArray(cloned.layers)) return cloned;

  cloned.sources = {
    ...cloned.sources,
    'esri-satellite': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 17,
      attribution: 'Satellite © Esri World Imagery • 3D Buildings © OpenFreeMap / OSM',
    },
  };

  const adaptedLayers = cloned.layers.map((layer: maplibregl.LayerSpecification) => {
    const id = layer.id.toLowerCase();
    const sourceLayer =
      'source-layer' in layer && typeof layer['source-layer'] === 'string'
        ? layer['source-layer'].toLowerCase()
        : '';

    // Exclude overlapping OSM generic buildings inside the active site boundary
    if (
      sourceLayer === 'building' ||
      id.includes('building')
    ) {
      const existingFilter =
        'filter' in layer ? layer.filter : undefined;
      const excludeExpr: maplibregl.FilterSpecification = [
        '!',
        ['within', boundaryGeoJson as unknown as maplibregl.GeoJSONFeature],
      ];
      return {
        ...layer,
        filter: existingFilter
          ? (['all', existingFilter, excludeExpr] as maplibregl.FilterSpecification)
          : excludeExpr,
        paint: {
          ...('paint' in layer && layer.paint ? layer.paint : {}),
          ...(layer.type === 'fill'
            ? {
                'fill-color': isNight ? '#1b2029' : isDusk ? '#3c3b46' : '#ddd6c7',
                'fill-opacity': satelliteHybrid ? 0.3 : 0.55,
              }
            : {}),
          ...(layer.type === 'fill-extrusion'
            ? {
                'fill-extrusion-color': isNight
                  ? '#1d2430'
                  : isDusk
                    ? '#433f4a'
                    : '#d6cfc2',
                'fill-extrusion-opacity': satelliteHybrid ? 0.72 : 0.65,
              }
            : {}),
        },
      } as maplibregl.LayerSpecification;
    }

    if (isVectorPolygonCoverLayer(layer)) {
      return {
        ...layer,
        layout: {
          ...(layer.layout || {}),
          visibility: satelliteHybrid ? 'none' : 'visible',
        },
        ...(layer.type === 'background'
          ? {
              paint: {
                ...layer.paint,
                'background-color': isNight
                  ? '#0a0f12'
                  : isDusk
                    ? '#1e2228'
                    : '#dfe5d9',
              },
            }
          : {}),
      } as maplibregl.LayerSpecification;
    }

    if (satelliteHybrid && id.includes('road') && layer.type === 'line') {
      return {
        ...layer,
        paint: {
          ...(layer.paint || {}),
          'line-opacity': 0.38,
        },
      } as maplibregl.LayerSpecification;
    }

    return layer;
  });

  cloned.layers = [
    {
      id: 'valera-esri-satellite-base',
      type: 'raster',
      source: 'esri-satellite',
      layout: {
        visibility: satelliteHybrid ? 'visible' : 'none',
      },
      paint: {
        'raster-brightness-max': isNight ? 0.45 : isDusk ? 0.72 : 1.0,
        'raster-saturation': isNight ? -0.25 : 0.05,
        'raster-contrast': 0.08,
      },
    } as maplibregl.LayerSpecification,
    ...adaptedLayers,
  ];

  return cloned;
}

export default function MapLibreThreeView({
  record,
  timeOfDay,
  selectedStructureId,
  selectedFloor,
  nearbyEnabled,
  activePoiCategory,
  activePoi = null,
  conceptVillaVisible,
  showCalibrationPins = false,
  resetSignal,
  reducedMotion = false,
  cameraActionRef,
  onSelectStructure,
  onInspectPOI,
  onSwitchToAerial,
  onStatusNote,
}: MapLibreThreeViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const bundleRef = useRef<MetricSiteSceneBundle | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const dirLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const modelMatrixRef = useRef<THREE.Matrix4>(new THREE.Matrix4());
  const mvpMatrixRef = useRef<THREE.Matrix4>(new THREE.Matrix4());
  const poiMarkersRef = useRef<maplibregl.Marker[]>([]);
  const calibMarkersRef = useRef<maplibregl.Marker[]>([]);
  const midpointMarkerRef = useRef<maplibregl.Marker | null>(null);

  const [webglFailed, setWebglFailed] = useState(false);
  const [mapReadyTick, setMapReadyTick] = useState(0);
  const [satelliteHybrid, setSatelliteHybrid] = useState(true);
  const [streetPitchActive, setStreetPitchActive] = useState(false);

  // Latest callbacks in refs so Map event listeners stay fresh without remounting
  const onSelectStructureRef = useRef(onSelectStructure);
  onSelectStructureRef.current = onSelectStructure;
  const timeOfDayRef = useRef(timeOfDay);
  timeOfDayRef.current = timeOfDay;
  const satelliteHybridRef = useRef(satelliteHybrid);
  satelliteHybridRef.current = satelliteHybrid;

  const boundaryGeoJson = useMemo(
    () => createBoundaryPolygonGeoJson(record),
    [record]
  );

  // Initialize MapLibre + Three.js CustomLayerInterface per property record
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    setWebglFailed(false);

    const abortController = new AbortController();
    const initialBearing = record.bearingDeg - 32;
    const isMobileViewport = window.innerWidth < 768;

    const loadInitialStyle = async (): Promise<{
      style: maplibregl.StyleSpecification;
      mode: 'vector' | 'raster';
    }> => {
      const timeoutId = window.setTimeout(() => abortController.abort(), 4500);
      try {
        const res = await fetch(OPENFREEMAP_STYLE_URL, {
          signal: abortController.signal,
        });
        window.clearTimeout(timeoutId);
        if (!res.ok) throw new Error(`Style HTTP ${res.status}`);
        const rawStyle = (await res.json()) as maplibregl.StyleSpecification;
        return {
          style: adaptVectorStyleForValera(
            rawStyle,
            boundaryGeoJson,
            timeOfDayRef.current,
            satelliteHybridRef.current
          ),
          mode: 'vector',
        };
      } catch {
        window.clearTimeout(timeoutId);
        return {
          style: buildFallbackRasterStyle(timeOfDayRef.current > 0.6, satelliteHybridRef.current),
          mode: 'raster',
        };
      }
    };

    const boot = async () => {
      const { style, mode } = await loadInitialStyle();
      if (disposed || !containerRef.current) return;

      if (mode === 'raster') {
        onStatusNote?.('Vector tiles unavailable — Live Satellite Imagery base active');
      } else {
        onStatusNote?.(null);
      }

      let map: maplibregl.Map;
      try {
        maplibregl.setWorkerUrl('/maplibre-gl-worker.mjs');
        map = new maplibregl.Map({
          container: containerRef.current,
          style,
          center: [record.originWgs84.lng, record.originWgs84.lat],
          zoom: isMobileViewport ? 16.05 : 16.35,
          pitch: 55,
          bearing: initialBearing,
          minZoom: 9.0,
          maxZoom: 19.6,
          maxPitch: 74,
          canvasContextAttributes: { antialias: true },
          attributionControl: false,
        });
        map.addControl(
          new maplibregl.AttributionControl({ compact: true }),
          'top-right'
        );
        map.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      } catch {
        setWebglFailed(true);
        return;
      }

      mapRef.current = map;

      // Single Three.js CustomLayer sharing MapLibre GL context & depth buffer
      const customLayer: maplibregl.CustomLayerInterface = {
        id: 'valera-three-architecture',
        type: 'custom',
        renderingMode: '3d',
        onAdd(mapInstance: maplibregl.Map, gl: WebGL2RenderingContext) {
          const camera = new THREE.PerspectiveCamera();
          const scene = new THREE.Scene();

          const hemiLight = new THREE.HemisphereLight(0xf6efe2, 0x3b4836, 0.92);
          scene.add(hemiLight);

          const dirLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
          dirLight.position.set(160, 230, 120);
          scene.add(dirLight);

          const rimLight = new THREE.DirectionalLight(0x9fb8d4, 0.55);
          rimLight.position.set(-140, 110, -130);
          scene.add(rimLight);

          const bundle = buildMetricSiteScene(record, {
            enableShadows: false,
          });
          bundle.setTimeOfDay(timeOfDayRef.current);
          bundle.setConceptVillaVisible(conceptVillaVisible);
          scene.add(bundle.siteRoot);

          const renderer = new THREE.WebGLRenderer({
            canvas: mapInstance.getCanvas(),
            context: gl,
            antialias: true,
          });
          renderer.autoClear = false;
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.04;

          cameraRef.current = camera;
          sceneRef.current = scene;
          dirLightRef.current = dirLight;
          hemiLightRef.current = hemiLight;
          bundleRef.current = bundle;
          rendererRef.current = renderer;
        },
        render(_gl: WebGL2RenderingContext, args: maplibregl.CustomRenderMethodInput) {
          const camera = cameraRef.current;
          const scene = sceneRef.current;
          const renderer = rendererRef.current;
          if (!camera || !scene || !renderer) return;

          const merc = maplibregl.MercatorCoordinate.fromLngLat(
            [record.originWgs84.lng, record.originWgs84.lat],
            record.originWgs84.altitudeMeters
          );
          const scale = merc.meterInMercatorCoordinateUnits();
          const rotX = new THREE.Matrix4().makeRotationX(Math.PI / 2);
          const modelMatrix = new THREE.Matrix4()
            .makeTranslation(merc.x, merc.y, merc.z)
            .scale(new THREE.Vector3(scale, -scale, scale))
            .multiply(rotX);

          modelMatrixRef.current.copy(modelMatrix);

          const mapMvp = new THREE.Matrix4().fromArray(
            args.defaultProjectionData.mainMatrix as unknown as number[]
          );
          mvpMatrixRef.current.copy(mapMvp).multiply(modelMatrix);

          camera.projectionMatrix.copy(mvpMatrixRef.current);
          camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
          camera.matrixWorld.identity();
          camera.matrixWorldInverse.identity();

          renderer.resetState();
          renderer.render(scene, camera);
          map.triggerRepaint();
        },
        onRemove() {
          bundleRef.current?.dispose();
          bundleRef.current = null;
          rendererRef.current?.dispose();
          rendererRef.current = null;
          sceneRef.current = null;
          cameraRef.current = null;
        },
      };

      map.on('style.load', () => {
        if (disposed) return;

        // Add subtle gold boundary outline & Nearby radius ring sources
        if (!map.getSource('valera-site-boundary')) {
          map.addSource('valera-site-boundary', {
            type: 'geojson',
            data: boundaryGeoJson,
          });
          map.addLayer({
            id: 'valera-site-boundary-line',
            type: 'line',
            source: 'valera-site-boundary',
            paint: {
              'line-color': '#d6b47c',
              'line-width': 2.2,
              'line-opacity': 0.85,
            },
          });
        }

        if (!map.getSource('valera-nearby-ring')) {
          map.addSource('valera-nearby-ring', {
            type: 'geojson',
            data: createCirclePolygonGeoJson(
              record.originWgs84.lng,
              record.originWgs84.lat,
              1500
            ),
          });
          map.addLayer({
            id: 'valera-nearby-ring-line',
            type: 'line',
            source: 'valera-nearby-ring',
            layout: {
              visibility: nearbyEnabled ? 'visible' : 'none',
            },
            paint: {
              'line-color': '#d6b47c',
              'line-width': 1.5,
              'line-dasharray': [3, 3],
              'line-opacity': 0.72,
            },
          });
        }

        if (!map.getSource('valera-distance-line')) {
          map.addSource('valera-distance-line', {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
          });
          map.addLayer({
            id: 'valera-distance-line-glow',
            type: 'line',
            source: 'valera-distance-line',
            paint: {
              'line-color': '#d6b47c',
              'line-width': 6,
              'line-opacity': 0.28,
            },
          });
          map.addLayer({
            id: 'valera-distance-line-dash',
            type: 'line',
            source: 'valera-distance-line',
            paint: {
              'line-color': '#f4e3c0',
              'line-width': 2.5,
              'line-dasharray': [2, 2],
              'line-opacity': 0.95,
            },
          });
        }

        if (!map.getLayer('valera-three-architecture')) {
          map.addLayer(customLayer);
        }
        setMapReadyTick((n) => n + 1);
      });

      // Fallback gracefully if raster/vector tiles throw repeated network errors
      let errorCount = 0;
      map.on('error', () => {
        errorCount += 1;
        if (errorCount === 4 && mode === 'vector') {
          onStatusNote?.(
            'Vector tile server rate-limited or unreachable — site model stays interactive'
          );
        }
      });

      // Raycast against Three.js siteRoot on pointer click (no drag)
      let downPt: { x: number; y: number } | null = null;
      const canvas = map.getCanvas();

      const handlePointerDown = (ev: PointerEvent) => {
        downPt = { x: ev.clientX, y: ev.clientY };
      };

      const handlePointerUp = (ev: PointerEvent) => {
        if (!downPt) return;
        const dist = Math.hypot(ev.clientX - downPt.x, ev.clientY - downPt.y);
        downPt = null;
        if (dist > 6) return;

        const bundle = bundleRef.current;
        if (!bundle) return;

        const rect = canvas.getBoundingClientRect();
        const ndcX = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        const ndcY = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

        const invMvp = new THREE.Matrix4().copy(mvpMatrixRef.current).invert();
        const nearWorld = new THREE.Vector3(ndcX, ndcY, -1).applyMatrix4(invMvp);
        const farWorld = new THREE.Vector3(ndcX, ndcY, 1).applyMatrix4(invMvp);
        const rayDir = farWorld.sub(nearWorld).normalize();

        const raycaster = new THREE.Raycaster(nearWorld, rayDir, 0.5, 8000);
        const hits = raycaster.intersectObjects(bundle.interactiveMeshes, false);
        if (hits.length > 0) {
          const ud = hits[0].object.userData as {
            structureId?: string;
            floorNumber?: number;
          };
          if (ud.structureId) {
            onSelectStructureRef.current(
              ud.structureId,
              typeof ud.floorNumber === 'number' ? ud.floorNumber : null
            );
          }
        }
      };

      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointerup', handlePointerUp);

      return () => {
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointerup', handlePointerUp);
      };
    };

    let cleanupEvents: (() => void) | undefined;
    boot().then((fn) => {
      if (typeof fn === 'function') cleanupEvents = fn;
    });

    return () => {
      disposed = true;
      abortController.abort();
      cleanupEvents?.();
      poiMarkersRef.current.forEach((m) => m.remove());
      poiMarkersRef.current = [];
      calibMarkersRef.current.forEach((m) => m.remove());
      calibMarkersRef.current = [];
      midpointMarkerRef.current?.remove();
      midpointMarkerRef.current = null;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [record, boundaryGeoJson]);

  // Sync camera action imperative helper
  useEffect(() => {
    if (!cameraActionRef) return;
    cameraActionRef.current = {
      zoomIn: () => {
        const m = mapRef.current;
        if (!m) return;
        m.zoomIn({ duration: reducedMotion ? 0 : 280 });
      },
      zoomOut: () => {
        const m = mapRef.current;
        if (!m) return;
        m.zoomOut({ duration: reducedMotion ? 0 : 280 });
      },
      rotateBy: (deg: number) => {
        const m = mapRef.current;
        if (!m) return;
        m.easeTo({
          bearing: m.getBearing() + deg,
          duration: reducedMotion ? 0 : 450,
        });
      },
      reset: () => {
        const m = mapRef.current;
        if (!m) return;
        m.flyTo({
          center: [record.originWgs84.lng, record.originWgs84.lat],
          zoom: window.innerWidth < 768 ? 16.25 : 16.7,
          pitch: 56,
          bearing: record.bearingDeg - 32,
          duration: reducedMotion ? 0 : 750,
        });
      },
    };
  }, [cameraActionRef, record, reducedMotion]);

  // Sync selection highlight & smooth focus flyTo
  useEffect(() => {
    bundleRef.current?.highlightSelection(selectedStructureId, selectedFloor ?? -1);
    const map = mapRef.current;
    if (!map) return;

    map.triggerRepaint();

    if (selectedStructureId) {
      const target = record.structures.find((s) => s.id === selectedStructureId);
      if (target) {
        const targetWgs84 = localSiteMetersToWgs84(
          record.originWgs84,
          target.localPosM[0],
          target.localPosM[1],
          record.bearingDeg
        );
        map.flyTo({
          center: targetWgs84,
          zoom: target.kind === 'plot' ? 17.6 : 17.35,
          pitch: target.kind === 'plot' ? 48 : 60,
          duration: reducedMotion ? 0 : 700,
        });
      }
    }
  }, [
    selectedStructureId,
    selectedFloor,
    record.structures,
    record.originWgs84,
    record.bearingDeg,
    reducedMotion,
  ]);

  // Sync Time of Day lighting + concept villa visibility
  useEffect(() => {
    const bundle = bundleRef.current;
    if (bundle) {
      bundle.setTimeOfDay(timeOfDay);
      bundle.setConceptVillaVisible(conceptVillaVisible);
    }

    const dir = dirLightRef.current;
    const hemi = hemiLightRef.current;
    if (dir && hemi) {
      const sunAngle = (timeOfDay - 0.1) * Math.PI;
      dir.position.set(
        Math.cos(sunAngle) * 210,
        Math.max(40, Math.sin(sunAngle) * 230),
        120
      );
      if (timeOfDay > 0.72) {
        dir.intensity = 0.65;
        dir.color.setHex(0x8bb4e8);
        hemi.intensity = 0.52;
      } else if (timeOfDay > 0.5) {
        dir.intensity = 1.45;
        dir.color.setHex(0xf3ae72);
        hemi.intensity = 0.76;
      } else {
        dir.intensity = 1.9;
        dir.color.setHex(0xfff1d6);
        hemi.intensity = 0.94;
      }
    }

    mapRef.current?.triggerRepaint();
  }, [timeOfDay, conceptVillaVisible]);

  // Reset camera when resetSignal increments
  useEffect(() => {
    if (resetSignal === 0) return;
    cameraActionRef?.current?.reset();
  }, [resetSignal, cameraActionRef]);

  // Toggle Nearby ring layer & render POI + calibration DOM markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (map.getLayer('valera-nearby-ring-line')) {
      map.setLayoutProperty(
        'valera-nearby-ring-line',
        'visibility',
        nearbyEnabled ? 'visible' : 'none'
      );
    }

    if (nearbyEnabled) {
      map.easeTo({
        center: [record.originWgs84.lng, record.originWgs84.lat],
        zoom: 14.1,
        pitch: 50,
        duration: reducedMotion ? 0 : 700,
      });
    }

    poiMarkersRef.current.forEach((m) => m.remove());
    poiMarkersRef.current = [];

    const visiblePois = nearbyEnabled
      ? record.pois.filter(
          (p) => activePoiCategory === 'all' || p.category === activePoiCategory
        )
      : record.pois.slice(0, 6);

    const catColor: Record<string, string> = {
      society: '#E2C188',
      metro: '#38BDF8',
      airport: '#34D399',
      railway: '#FBBF24',
      expressway: '#FB923C',
      transit: '#38BDF8',
      parks: '#4ADE80',
    };

    for (const poi of visiblePois) {
      const dotHex = catColor[poi.category] || '#d6b47c';
      const el = document.createElement('button');
      el.type = 'button';
      el.className =
        'group flex items-center gap-1.5 rounded-full border border-[#d6b47c]/55 bg-[#0f1713]/92 px-2.5 py-1 text-[10px] font-medium text-[#f4f1ea] shadow-lg backdrop-blur-md transition hover:border-[#d6b47c] hover:bg-[#17231d]';
      el.innerHTML = `<span style="background:${dotHex}" class="h-2 w-2 rounded-full shrink-0"></span><span class="uppercase text-[8.5px] opacity-75">${poi.category}</span><span>${poi.name}</span>${
        poi.distanceLabel
          ? `<span class="text-[#d6b47c]/90">${poi.distanceLabel}</span>`
          : ''
      }`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onInspectPOI?.(poi);
      });
      const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([poi.wgs84[0], poi.wgs84[1]])
        .addTo(map);
      poiMarkersRef.current.push(marker);
    }

    calibMarkersRef.current.forEach((m) => m.remove());
    calibMarkersRef.current = [];

    if (showCalibrationPins) {
      for (const chk of record.calibrationChecks) {
        const pin = document.createElement('div');
        pin.className =
          'rounded border border-emerald-400/70 bg-emerald-950/90 px-1.5 py-0.5 text-[9px] font-mono text-emerald-200 shadow';
        pin.textContent = `✓ ${chk.label}`;
        const marker = new maplibregl.Marker({ element: pin, anchor: 'bottom' })
          .setLngLat(chk.wgs84)
          .addTo(map);
        calibMarkersRef.current.push(marker);
      }
    }
  }, [
    mapReadyTick,
    nearbyEnabled,
    activePoiCategory,
    showCalibrationPins,
    record.pois,
    record.calibrationChecks,
    onInspectPOI,
    reducedMotion,
  ]);

  // Draw live 3D connector line & fit both Property + Selected Nearby Location on click
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const src = map.getSource('valera-distance-line') as maplibregl.GeoJSONSource | undefined;

    midpointMarkerRef.current?.remove();
    midpointMarkerRef.current = null;

    if (!activePoi) {
      if (src) {
        src.setData({ type: 'FeatureCollection', features: [] });
      }
      return;
    }

    const originCoord: [number, number] = [record.originWgs84.lng, record.originWgs84.lat];
    const destCoord: [number, number] = [activePoi.wgs84[0], activePoi.wgs84[1]];
    if (src) {
      src.setData({
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: [originCoord, destCoord],
        },
      });
    }

    const distLabel = computeStraightDistanceLabel(record.originWgs84, destCoord);
    const midLng = (originCoord[0] + destCoord[0]) / 2;
    const midLat = (originCoord[1] + destCoord[1]) / 2;
    const pill = document.createElement('div');
    pill.className =
      'rounded-full border border-[#d6b47c] bg-[#0d1511]/95 px-3 py-1 text-[11px] font-semibold text-[#f4e3c0] shadow-xl';
    pill.textContent = `${distLabel} · ${activePoi.name}`;
    midpointMarkerRef.current = new maplibregl.Marker({ element: pill, anchor: 'center' })
      .setLngLat([midLng, midLat])
      .addTo(map);

    const bounds = new maplibregl.LngLatBounds(originCoord, originCoord);
    bounds.extend(destCoord);
    try {
      map.fitBounds(bounds, {
        padding: { top: 90, bottom: 90, left: 90, right: 90 },
        maxZoom: 15.6,
        pitch: 46,
        duration: reducedMotion ? 0 : 750,
      });
    } catch {
      // ignore if container detached
    }
  }, [mapReadyTick, activePoi, record.originWgs84, reducedMotion]);

  if (webglFailed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#0b100d] px-6 text-center text-[#f4f1ea]">
        <div className="max-w-md rounded-2xl border border-[#d6b47c]/30 bg-[#121a16] p-6 shadow-2xl">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#d6b47c]">
            3D WebGL Context Unavailable
          </p>
          <h3 className="mt-2 font-serif text-xl">{record.projectTitle}</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#f4f1ea]/75">
            Your browser graphics context is currently restricted. Verified Origin:{' '}
            <span className="font-mono text-[#d6b47c]">
              {record.originWgs84.lat.toFixed(5)}° N,{' '}
              {record.originWgs84.lng.toFixed(5)}° E
            </span>
            .
          </p>
          {onSwitchToAerial && (
            <button
              type="button"
              onClick={onSwitchToAerial}
              className="mt-4 rounded-full bg-[#d6b47c] px-4 py-1.5 text-xs font-semibold text-[#0b100d]"
            >
              Return to Aerial Overview
            </button>
          )}
        </div>
      </div>
    );
  }

  // Instant toggle between Live Satellite 3D Hybrid and Vector Atlas without rebuilding Three.js
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    try {
      const style = map.getStyle();
      if (!style?.layers) return;
      if (map.getLayer('valera-esri-satellite-base')) {
        map.setLayoutProperty(
          'valera-esri-satellite-base',
          'visibility',
          satelliteHybrid ? 'visible' : 'none'
        );
      }
      style.layers.forEach((l) => {
        if (l.id === 'valera-esri-satellite-base') return;
        const spec = l as maplibregl.LayerSpecification;
        if (isVectorPolygonCoverLayer(spec) && map.getLayer(l.id)) {
          map.setLayoutProperty(l.id, 'visibility', satelliteHybrid ? 'none' : 'visible');
        }
      });
    } catch {
      // ignore if style is not ready yet
    }
  }, [satelliteHybrid, mapReadyTick]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0a0f0d] [&_.maplibregl-ctrl-top-right]:top-[62px] [&_.maplibregl-ctrl-top-right]:right-2">
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-auto absolute top-[88px] left-1/2 z-30 flex max-w-[94vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-[#d6b47c]/35 bg-[#0e1512]/94 p-1 shadow-xl backdrop-blur-md">
        <button
          type="button"
          onClick={() => setSatelliteHybrid(true)}
          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
            satelliteHybrid
              ? 'bg-[#d6b47c] text-[#0c120f]'
              : 'text-[#f4f1ea]/80 hover:text-[#f4f1ea]'
          }`}
        >
          Satellite 3D
        </button>
        <button
          type="button"
          onClick={() => setSatelliteHybrid(false)}
          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
            !satelliteHybrid
              ? 'bg-[#d6b47c] text-[#0c120f]'
              : 'text-[#f4f1ea]/80 hover:text-[#f4f1ea]'
          }`}
        >
          Atlas 3D
        </button>
        <span className="h-3.5 w-px bg-[#f4f1ea]/15" />
        <button
          type="button"
          onClick={() => {
            const m = mapRef.current;
            if (!m) return;
            const nextStreet = !streetPitchActive;
            setStreetPitchActive(nextStreet);
            m.flyTo({
              center: [record.originWgs84.lng, record.originWgs84.lat],
              zoom: nextStreet ? 17.25 : 16.45,
              pitch: nextStreet ? 68 : 56,
              bearing: record.bearingDeg - 18,
              duration: reducedMotion ? 0 : 650,
            });
          }}
          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
            streetPitchActive
              ? 'bg-emerald-500 text-[#07110d]'
              : 'text-[#f4f1ea]/85 hover:text-[#f4f1ea]'
          }`}
        >
          {streetPitchActive ? 'Street 68°' : 'Street Pitch'}
        </button>
      </div>
    </div>
  );
}
