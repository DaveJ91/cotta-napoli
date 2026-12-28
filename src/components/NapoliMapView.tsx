import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import coordsRaw from "../data/coords.json";
import { STYLE_LABEL, type Pizza } from "../data/pizzas";
import { formatReviewCount, intelFor } from "../data/reviews";
import type { RankedRow, Tier } from "../lib/analysis";
import type { EatenMap } from "../lib/eaten";

interface LatLng {
  lat: number;
  lng: number;
}

const COORDS = coordsRaw as Record<string, LatLng>;

const NAPLES_CENTER: [number, number] = [40.8518, 14.2681];
const OSM_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

type PinKind = "gold" | "tomato" | "basil" | "muted";

interface MapPin {
  pizza: Pizza;
  lat: number;
  lng: number;
  kind: PinKind;
  tierLabel: string;
}

function pinColor(kind: PinKind): string {
  if (kind === "gold") return "#C4923B";
  if (kind === "basil") return "#2F6840";
  if (kind === "tomato") return "#A93A28";
  return "#8B7D72";
}

function pinKindFor(tier: Tier | undefined, isEaten: boolean): { kind: PinKind; label: string } {
  if (isEaten) return { kind: "basil", label: "Eaten in Napoli" };
  if (tier === "double") return { kind: "gold", label: "Double Must-Eat" };
  if (tier === "super") return { kind: "gold", label: "Super Match" };
  if (tier === "both") return { kind: "tomato", label: "Both Yes" };
  if (tier === "onesided") return { kind: "tomato", label: "Shortlist" };
  return { kind: "muted", label: "Naples Catalog" };
}

export function NapoliMapView({
  pizzas,
  shortlist,
  eaten,
  dark,
  onInspect,
}: {
  pizzas: Pizza[];
  shortlist: RankedRow[];
  eaten: EatenMap;
  dark: boolean;
  onInspect: (pizza: Pizza) => void;
}) {
  const [scope, setScope] = useState<"shortlist" | "all">(shortlist.length > 0 ? "shortlist" : "all");
  const [selected, setSelected] = useState<MapPin | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  const tierByPizzaId = useMemo(() => {
    const m = new Map<string, Tier>();
    for (const row of shortlist) m.set(row.pizza.id, row.tier);
    return m;
  }, [shortlist]);

  const pins = useMemo<MapPin[]>(() => {
    const source = scope === "shortlist" && shortlist.length > 0 ? shortlist.map((r) => r.pizza) : pizzas;
    const seen = new Set<string>();
    const out: MapPin[] = [];
    for (const pizza of source) {
      const key = pizza.pizzeria.toLowerCase();
      if (seen.has(key)) continue;
      const loc = COORDS[pizza.id];
      if (!loc) continue;
      seen.add(key);
      const isEaten = !!eaten[pizza.id]?.eaten;
      const { kind, label } = pinKindFor(tierByPizzaId.get(pizza.id), isEaten);
      out.push({ pizza, lat: loc.lat, lng: loc.lng, kind, tierLabel: label });
    }
    return out;
  }, [scope, shortlist, pizzas, eaten, tierByPizzaId]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: NAPLES_CENTER,
      zoom: 13,
      zoomControl: false,
    });
    L.control.zoom({ position: "topright" }).addTo(map);
    const layer = L.tileLayer(OSM_TILES, {
      attribution: TILE_ATTR,
      maxZoom: 19,
    }).addTo(map);
    const markers = L.layerGroup().addTo(map);
    mapRef.current = map;
    tileRef.current = layer;
    markersRef.current = markers;
    return () => {
      map.remove();
      mapRef.current = null;
      tileRef.current = null;
      markersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = markersRef.current;
    if (!map || !group) return;
    group.clearLayers();

    const bounds: [number, number][] = [];
    for (const pin of pins) {
      bounds.push([pin.lat, pin.lng]);
      const isSelected = selected?.pizza.id === pin.pizza.id;
      const color = pinColor(pin.kind);
      const marker = L.circleMarker([pin.lat, pin.lng], {
        radius: isSelected ? 10 : pin.kind === "gold" ? 8.5 : 7,
        fillColor: color,
        color: isSelected ? "#FFFFFF" : dark ? "#1D1917" : "#FCF9F4",
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: 0.94,
      });
      marker.on("click", () => {
        setSelected(pin);
        map.panTo([pin.lat, pin.lng], { animate: true, duration: 0.35 });
      });
      marker.addTo(group);
    }

    if (bounds.length > 0 && !selected) {
      if (bounds.length === 1) {
        map.setView(bounds[0], 15);
      } else {
        map.fitBounds(L.latLngBounds(bounds), { padding: [36, 36], maxZoom: 15 });
      }
    }
  }, [pins, selected, dark]);

  const activeIntel = selected ? intelFor(selected.pizza.id) : null;

  return (
    <div className="napoli-map-wrap">
      <div className="map-toolbar">
        <div className="map-scope" role="group" aria-label="Map pin filter">
          <button
            type="button"
            className={"filter-pill" + (scope === "shortlist" ? " on" : "")}
            onClick={() => {
              setSelected(null);
              setScope("shortlist");
            }}
            disabled={shortlist.length === 0}
          >
            Shortlist ({shortlist.length})
          </button>
          <button
            type="button"
            className={"filter-pill" + (scope === "all" ? " on" : "")}
            onClick={() => {
              setSelected(null);
              setScope("all");
            }}
          >
            All Naples ({pizzas.length})
          </button>
        </div>
        <div className="map-legend" aria-label="Map legend">
          <span><i className="leg-dot gold" />Must-Eat</span>
          <span><i className="leg-dot tomato" />Yes</span>
          <span><i className="leg-dot basil" />Eaten</span>
        </div>
      </div>

      <div className="map-stage">
        <div ref={containerRef} className="map-canvas" aria-label="Interactive map of Naples pizzerias" />

        <AnimatePresence>
          {selected && (
            <motion.div
              key={selected.pizza.id}
              className="map-card"
              role="region"
              aria-label={selected.pizza.pizzeria}
              initial={{ y: 28, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            >
              <img className="map-card-thumb" src={selected.pizza.photo} alt="" />
              <div className="map-card-body">
                <div className="map-card-top">
                  <span className={"map-card-badge " + selected.kind}>{selected.tierLabel}</span>
                  {activeIntel?.google && (
                    <span className="map-card-score">
                      ★ {activeIntel.google.rating.toFixed(1)} ({formatReviewCount(activeIntel.google.reviewCount)})
                    </span>
                  )}
                </div>
                <div className="map-card-name">{selected.pizza.pizzeria}</div>
                <div className="map-card-meta">
                  {selected.pizza.neighbourhood} · {STYLE_LABEL[selected.pizza.style]}
                </div>
                <div className="map-card-actions">
                  <button type="button" className="btn primary map-card-btn" onClick={() => onInspect(selected.pizza)}>
                    Bio &amp; Reviews
                  </button>
                  <button type="button" className="btn map-card-close" onClick={() => setSelected(null)}>
                    Hide
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
