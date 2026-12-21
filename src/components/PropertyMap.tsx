"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type LType from "leaflet";
import { Globe2, RotateCcw, Satellite, Map as MapIcon } from "lucide-react";
import { ASSET_CLASS_META, formatInrCompact } from "@/lib/format";
import type { Property } from "@/lib/types";
import { useValeraTheme } from "./ThemeProvider";

type MapStyle = "dark" | "satellite" | "street";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidLatLng(lat: unknown, lng: unknown): lat is number {
  return typeof lat === "number" && typeof lng === "number" && Number.isFinite(lat) && Number.isFinite(lng);
}

function safeFlyTo(
  map: LType.Map,
  lat: number,
  lng: number,
  zoom: number,
  options?: LType.ZoomPanOptions
): void {
  if (!isValidLatLng(lat, lng)) return;
  const size = map.getSize();
  if (!size || size.x <= 0 || size.y <= 0) {
    map.invalidateSize(false);
    const updated = map.getSize();
    if (!updated || updated.x <= 0 || updated.y <= 0) {
      map.setView([lat, lng], zoom, { animate: false });
      return;
    }
  }
  try {
    map.flyTo([lat, lng], zoom, options);
  } catch {
    try {
      map.setView([lat, lng], zoom, { animate: false });
    } catch {
      // Ignore if container is currently detached
    }
  }
}

interface PropertyMapProps {
  properties: Property[];
  selectedPropertyId?: number | null;
  onSelectProperty?: (property: Property) => void;
  heightClass?: string;
  singlePropertyMode?: boolean;
  focusRegion?: { lat: number; lng: number; zoom: number; ts: number } | null;
}

const TILE_LAYERS: Record<
  MapStyle,
  { url: string; attribution: string; label: string }
> = {
  dark: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    label: "Wealth Dark",
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri World Imagery",
    label: "Satellite",
  },
  street: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    label: "Street Atlas",
  },
};

export function PropertyMap({
  properties,
  selectedPropertyId = null,
  onSelectProperty,
  heightClass = "h-[520px]",
  singlePropertyMode = false,
  focusRegion = null,
}: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const leafletRef = useRef<typeof LType | null>(null);
  const markersLayerRef = useRef<LType.LayerGroup | null>(null);
  const tileLayerRef = useRef<LType.TileLayer | null>(null);
  const markerByIdRef = useRef<Map<number, LType.Marker>>(new Map());

  const { theme } = useValeraTheme();
  const [mapStyle, setMapStyle] = useState<MapStyle>(
    singlePropertyMode ? "satellite" : theme === "light" ? "street" : "dark"
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!singlePropertyMode) {
      setMapStyle(theme === "light" ? "street" : "dark");
    }
  }, [theme, singlePropertyMode]);

  // Initialize Leaflet map once
  useEffect(() => {
    let active = true;
    const container = containerRef.current;
    if (!container) return;

    (async () => {
      const L = await import("leaflet");
      if (!active || !containerRef.current) return;

      // Guard against StrictMode residual leaflet id
      const el = containerRef.current as HTMLDivElement & { _leaflet_id?: number };
      if (el._leaflet_id) {
        delete el._leaflet_id;
      }

      const first = properties[0];
      const initialCenter: [number, number] =
        properties.length === 1 && first && isValidLatLng(first.latitude, first.longitude)
          ? [first.latitude, first.longitude]
          : [29.05, 78.05];

      const map = L.map(containerRef.current, {
        center: initialCenter,
        zoom: singlePropertyMode ? 13 : 7,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      const cfg = TILE_LAYERS[mapStyle];
      const tileLayer = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxZoom: 19,
      }).addTo(map);

      const markersLayer = L.layerGroup().addTo(map);

      leafletRef.current = L;
      mapRef.current = map;
      tileLayerRef.current = tileLayer;
      markersLayerRef.current = markersLayer;
      setReady(true);
    })();

    let cleanupObserver: (() => void) | undefined;
    const obsContainer = containerRef.current;
    const resizeObs = new ResizeObserver(() => {
      mapRef.current?.invalidateSize(false);
    });
    if (obsContainer) {
      resizeObs.observe(obsContainer);
      cleanupObserver = () => resizeObs.disconnect();
    }

    return () => {
      active = false;
      cleanupObserver?.();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      markersLayerRef.current = null;
      tileLayerRef.current = null;
      markerByIdRef.current.clear();
      setReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch tile layer cleanly
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!ready || !map || !L) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const cfg = TILE_LAYERS[mapStyle];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
    }).addTo(map);
  }, [mapStyle, ready]);

  // Render property pins & corridor overlays
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    const layer = markersLayerRef.current;
    if (!ready || !map || !L || !layer) return;

    layer.clearLayers();
    markerByIdRef.current.clear();

    for (const prop of properties) {
      if (!isValidLatLng(prop.latitude, prop.longitude)) continue;
      const meta = ASSET_CLASS_META[prop.assetClass];
      const isSelected = prop.id === selectedPropertyId;
      const shortName = escapeHtml(prop.title.split("—")[0].trim().slice(0, 18));
      const safeTitle = escapeHtml(prop.title);
      const safeMicroMarket = escapeHtml(prop.microMarket);
      const safeCity = escapeHtml(prop.city);
      const safeCatalyst = escapeHtml(prop.catalystTag);
      const safeAssetClass = escapeHtml(prop.assetClass);
      const safeImageUrl = escapeHtml(prop.imageUrl);
      const safeSlug = encodeURIComponent(prop.slug);

      const icon = L.divIcon({
        className: "valera-custom-pin",
        html: `
          <div style="
            display:inline-flex;
            align-items:center;
            gap:5px;
            padding:4px 9px;
            border-radius:999px;
            background:${isSelected ? "#D4AF37" : "#0D1714"};
            color:${isSelected ? "#070D0B" : "#F3F7F5"};
            border:2px solid ${isSelected ? "#FFF3C4" : meta.color};
            font-size:10.5px;
            font-weight:700;
            white-space:nowrap;
            box-shadow:0 6px 20px rgba(0,0,0,0.55);
            transform:translate(-50%, -50%) scale(${isSelected ? 1.12 : 1});
            transition:transform 0.2s ease;
          ">
            <span style="width:7px;height:7px;border-radius:999px;background:${isSelected ? "#070D0B" : meta.color};display:inline-block;"></span>
            <span>${shortName} • ${prop.targetIrr}%</span>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([prop.latitude, prop.longitude], { icon });

      const popupHtml = `
        <div style="overflow:hidden;border-radius:14px;">
          <div style="position:relative;height:96px;background:#070D0B;">
            <img src="${safeImageUrl}" alt="${safeTitle}" style="width:100%;height:100%;object-fit:cover;" />
            <span style="position:absolute;top:8px;left:8px;background:rgba(7,13,11,0.82);color:${meta.badgeText};border:1px solid ${meta.borderTint};padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;">
              ${safeAssetClass}
            </span>
          </div>
          <div style="padding:12px;">
            <div style="font-size:13px;font-weight:700;color:#fff;line-height:1.3;">${safeTitle}</div>
            <div style="font-size:11px;color:#9AA8A1;margin-top:2px;">${safeMicroMarket}, ${safeCity}</div>
            <div style="font-size:10px;color:#E6CA82;margin-top:4px;">Catalyst: ${safeCatalyst}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px;padding:8px;border-radius:10px;background:#070D0B;">
              <div>
                <div style="font-size:9px;color:#7D8C85;text-transform:uppercase;">IRR</div>
                <div style="font-size:12px;font-weight:700;color:#34D399;">${prop.targetIrr}%</div>
              </div>
              <div>
                <div style="font-size:9px;color:#7D8C85;text-transform:uppercase;">Yield</div>
                <div style="font-size:12px;font-weight:700;color:#FBBF24;">${prop.rentalYieldPct}%</div>
              </div>
              <div>
                <div style="font-size:9px;color:#7D8C85;text-transform:uppercase;">Min</div>
                <div style="font-size:12px;font-weight:700;color:#fff;">${formatInrCompact(prop.minInvestmentInr)}</div>
              </div>
            </div>
            <a href="/properties/${safeSlug}" style="display:block;margin-top:10px;text-align:center;background:#10B981;color:#05130E;font-weight:700;font-size:12px;padding:7px 10px;border-radius:9px;text-decoration:none;">
              Analyze ROI &amp; Invest →
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        className: "valera-popup",
        offset: [0, -10],
      });

      marker.on("click", () => {
        onSelectProperty?.(prop);
      });

      marker.addTo(layer);
      markerByIdRef.current.set(prop.id, marker);

      if (singlePropertyMode) {
        L.circle([prop.latitude, prop.longitude], {
          radius: 1200,
          color: meta.color,
          fillColor: meta.color,
          fillOpacity: 0.12,
          weight: 1.5,
          dashArray: "6 4",
        }).addTo(layer);
      }
    }
  }, [properties, selectedPropertyId, ready, onSelectProperty, singlePropertyMode]);

  // Smoothly fly to selected property
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !selectedPropertyId) return;
    const prop = properties.find((p) => p.id === selectedPropertyId);
    if (!prop || !isValidLatLng(prop.latitude, prop.longitude)) return;

    safeFlyTo(map, prop.latitude, prop.longitude, singlePropertyMode ? 14 : 13, {
      duration: 0.85,
    });
    const marker = markerByIdRef.current.get(prop.id);
    const size = map.getSize();
    if (marker && !singlePropertyMode && size && size.x > 0 && size.y > 0) {
      marker.openPopup();
    }
  }, [selectedPropertyId, properties, ready, singlePropertyMode]);

  // Smoothly fly to corridor preset region
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !focusRegion) return;
    safeFlyTo(map, focusRegion.lat, focusRegion.lng, focusRegion.zoom, {
      duration: 0.85,
    });
  }, [focusRegion, ready]);

  function handleResetBounds() {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!map || !L) return;

    const validProps = properties.filter((p) => isValidLatLng(p.latitude, p.longitude));
    if (validProps.length === 0) {
      safeFlyTo(map, 29.05, 78.05, 7);
      return;
    }
    if (validProps.length === 1) {
      safeFlyTo(map, validProps[0].latitude, validProps[0].longitude, 13);
      return;
    }
    const bounds = L.latLngBounds(validProps.map((p) => [p.latitude, p.longitude]));
    const size = map.getSize();
    if (!size || size.x <= 0 || size.y <= 0) {
      map.invalidateSize(false);
    }
    const updated = map.getSize();
    if (!updated || updated.x <= 0 || updated.y <= 0) return;
    try {
      map.flyToBounds(bounds, { padding: [45, 45], duration: 0.8 });
    } catch {
      map.fitBounds(bounds, { padding: [45, 45] });
    }
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#091310] ${
        mapStyle === "dark" ? "valera-dark-map" : ""
      } ${heightClass}`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {/* Map Layer Switcher & Overview Reset */}
      <div className="pointer-events-auto absolute top-3 right-3 z-20 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/15 bg-[#070D0B]/90 p-1.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setMapStyle("dark")}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
            mapStyle === "dark"
              ? "bg-emerald-500 text-zinc-950"
              : "text-zinc-300 hover:bg-white/10"
          }`}
        >
          <Globe2 className="h-3 w-3" />
          Dark
        </button>
        <button
          type="button"
          onClick={() => setMapStyle("satellite")}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
            mapStyle === "satellite"
              ? "bg-emerald-500 text-zinc-950"
              : "text-zinc-300 hover:bg-white/10"
          }`}
        >
          <Satellite className="h-3 w-3" />
          Satellite
        </button>
        <button
          type="button"
          onClick={() => setMapStyle("street")}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
            mapStyle === "street"
              ? "bg-emerald-500 text-zinc-950"
              : "text-zinc-300 hover:bg-white/10"
          }`}
        >
          <MapIcon className="h-3 w-3" />
          Atlas
        </button>
        {!singlePropertyMode && (
          <button
            type="button"
            onClick={handleResetBounds}
            title="Fit all NCR & Uttarakhand assets"
            className="flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-white/10"
          >
            <RotateCcw className="h-3 w-3" />
            All Corridors
          </button>
        )}
      </div>

      {/* Asset Class Legend */}
      {!singlePropertyMode && (
        <div className="pointer-events-auto absolute bottom-3 left-3 z-20 hidden flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#070D0B]/90 px-3 py-2 text-[11px] backdrop-blur-md sm:flex">
          {Object.entries(ASSET_CLASS_META).map(([cls, meta]) => (
            <span key={cls} className="inline-flex items-center gap-1.5 text-zinc-300">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: meta.color }}
              />
              {cls}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
